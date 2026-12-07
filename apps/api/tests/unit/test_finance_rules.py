"""Règles financières pures : exemples du MVP et propriété « aucune somme ne se perd »."""

from datetime import date
from uuid import UUID

from hypothesis import given
from hypothesis import strategies as st

from soon_ledger.modules.finance.domain import (
    EMETIS,
    Entry,
    EventKind,
    Overflow,
    Settings,
    distribute,
    is_eligible,
    lines_for,
    next_month,
)

A = UUID(int=1)
B = UUID(int=2)
NOV, DEC, JAN = date(2026, 11, 1), date(2026, 12, 1), date(2027, 1, 1)


def fine(amount: int, month: date, who: UUID = A) -> Entry:
    return Entry(who, EventKind.FINE_DUE, amount, month)


def test_exemple_du_mvp_excedent_compte_le_mois_suivant() -> None:
    entries = [fine(65_000, NOV), fine(40_000, DEC)]
    (nov,) = lines_for(entries, [A], NOV, EMETIS)
    assert (nov.booked, nov.carry_out, nov.debt_end) == (50_000, 15_000, 50_000)
    (dec,) = lines_for(entries, [A], DEC, EMETIS)
    assert (dec.carry_in, dec.new_fines, dec.booked, dec.carry_out) == (
        15_000,
        40_000,
        50_000,
        5_000,
    )
    assert dec.debt_end == 100_000
    (jan,) = lines_for(entries, [A], JAN, EMETIS)
    assert (jan.booked, jan.carry_out, jan.debt_end) == (5_000, 0, 105_000)


def test_recuperation_correction_annulation() -> None:
    entries = [
        fine(10_000, NOV),
        Entry(A, EventKind.RECOVERY, 4_000, NOV),
        Entry(A, EventKind.CORRECTION, -1_000, DEC),
        fine(5_000, DEC),
        Entry(A, EventKind.CANCELLATION, 5_000, DEC),
    ]
    (dec,) = lines_for(entries, [A, B], DEC, EMETIS)[:1]
    assert (dec.debt_start, dec.booked, dec.corrections, dec.debt_end) == (6_000, 0, -1_000, 5_000)


def test_modes_de_depassement() -> None:
    entries = [fine(70_000, NOV)]
    debt = Settings(50_000, Overflow.DEBT, 50)
    dropped = Settings(50_000, Overflow.DROPPED, 50)
    no_cap = Settings(None, Overflow.NEXT_MONTH, 50)
    assert lines_for(entries, [A], NOV, debt)[0].booked == 70_000
    line = lines_for(entries, [A], NOV, dropped)[0]
    assert (line.booked, line.dropped, line.carry_out) == (50_000, 20_000, 0)
    assert lines_for(entries, [A], NOV, no_cap)[0].booked == 70_000


def test_mois_sans_ecriture_et_personne_sans_dette() -> None:
    lines = lines_for([fine(1_000, DEC)], [A, B], NOV, EMETIS)
    assert all(x.debt_end == 0 for x in lines)
    assert is_eligible(lines_for([fine(1_000, DEC)], [A, B], DEC, EMETIS)[1])


def test_repartition_moitie_caisse_moitie_eligibles() -> None:
    d = distribute(25_000, 50, 0, [A, B])
    assert (d.fund, d.people_share, d.per_person, d.pending_out) == (12_500, 12_500, 6_250, 0)
    d = distribute(10_001, 50, 0, [A, B])  # le reste de la division attend
    assert d.fund + d.per_person * 2 + d.pending_out == 10_001
    d = distribute(10_000, 50, 3_000, [])  # aucun éligible : tout attend
    assert (d.per_person, d.pending_out) == (0, 8_000)


amounts = st.integers(min_value=1, max_value=200_000)
months = st.sampled_from([NOV, DEC, JAN])
entries_st = st.lists(
    st.one_of(
        st.builds(fine, amounts, months, st.sampled_from([A, B])),
        st.builds(Entry, st.sampled_from([A, B]), st.just(EventKind.RECOVERY), amounts, months),
    ),
    max_size=20,
)


@given(entries_st, st.sampled_from(list(Overflow)), st.one_of(st.none(), amounts))
def test_aucune_somme_ne_se_perd(entries: list[Entry], overflow: Overflow, cap: int | None) -> None:
    s = Settings(cap, overflow, 50)
    end = next_month(JAN)
    for who in (A, B):
        mine = [e for e in entries if e.person_id == who]
        fines = sum(e.amount for e in mine if e.kind is EventKind.FINE_DUE)
        recovered = sum(e.amount for e in mine if e.kind is EventKind.RECOVERY)
        booked = dropped = 0
        m = NOV
        while m <= end:
            line = next(x for x in lines_for(entries, [A, B], m, s) if x.person_id == who)
            booked += line.booked
            dropped += line.dropped
            m = next_month(m)
        assert fines == booked + dropped + line.carry_out
        assert line.debt_end == booked - recovered


@given(st.integers(0, 10_000_000), st.integers(0, 100), st.integers(0, 10_000), st.integers(0, 5))
def test_repartition_conserve_la_somme(recovered: int, pct: int, pending: int, n: int) -> None:
    d = distribute(recovered, pct, pending, [UUID(int=i) for i in range(n)])
    assert d.fund + d.per_person * n + d.pending_out == recovered + pending

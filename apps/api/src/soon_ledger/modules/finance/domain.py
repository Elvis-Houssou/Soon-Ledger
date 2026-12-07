"""Calcul financier pur : plafond, excédent reporté, dette, répartition (MVP §5, ADR 006-007).

Les soldes ne sont jamais stockés comme vérité : ils se recalculent à partir du journal.
Montants en entiers (FCFA). Aucune somme ne se perd : tout ce qui n'est pas comptabilisé
est reporté, abandonné (et affiché comme tel) ou mis en attente.
"""

import enum
from collections.abc import Iterable, Sequence
from dataclasses import dataclass, replace
from datetime import date
from uuid import UUID


class EventKind(enum.StrEnum):
    FINE_DUE = "fine_due"  # sanction due (décision d'amende ou report d'ouverture)
    RECOVERY = "recovery"  # somme récupérée (paiement, déduction sur bénéfices…)
    CORRECTION = "correction"  # ajustement signé de la dette, toujours motivé
    CANCELLATION = "cancellation"  # annule une sanction due précise


class Overflow(enum.StrEnum):
    NEXT_MONTH = "next_month"  # l'excédent compte dans le plafond du mois suivant (Émetis)
    DEBT = "debt"  # l'excédent est ajouté directement à la dette
    DROPPED = "dropped"  # l'excédent est abandonné


@dataclass(frozen=True)
class Settings:
    monthly_cap: int | None
    overflow: Overflow
    fund_share_pct: int  # part de la caisse dans les sommes récupérées (le reste aux éligibles)


EMETIS = Settings(monthly_cap=50_000, overflow=Overflow.NEXT_MONTH, fund_share_pct=50)


@dataclass(frozen=True)
class Entry:
    person_id: UUID
    kind: EventKind
    amount: int  # > 0, sauf correction (signée)
    month: date  # premier jour du mois d'imputation


@dataclass(frozen=True)
class Line:
    """Le récapitulatif d'un mois pour une personne."""

    person_id: UUID
    carry_in: int = 0  # excédent reporté du mois précédent, pas encore une dette
    new_fines: int = 0
    cancelled: int = 0
    booked: int = 0  # comptabilisé ce mois (dans la limite du plafond)
    carry_out: int = 0  # en attente d'imputation sur le mois suivant
    dropped: int = 0  # abandonné (mode « abandonné »)
    debt_start: int = 0
    recovered: int = 0
    corrections: int = 0
    debt_end: int = 0


def month_start(d: date) -> date:
    return d.replace(day=1)


def next_month(m: date) -> date:
    return date(m.year + (m.month == 12), m.month % 12 + 1, 1)


def _step(prev: Line, entries: Iterable[Entry], s: Settings) -> Line:
    fines = cancelled = recovered = corrections = 0
    for e in entries:
        if e.kind is EventKind.FINE_DUE:
            fines += e.amount
        elif e.kind is EventKind.CANCELLATION:
            cancelled += e.amount
        elif e.kind is EventKind.RECOVERY:
            recovered += e.amount
        else:
            corrections += e.amount
    carry_in = prev.carry_out
    to_book = carry_in + fines - cancelled
    booked, carry_out, dropped = to_book, 0, 0
    if s.monthly_cap is not None and s.overflow is not Overflow.DEBT and to_book > s.monthly_cap:
        booked = s.monthly_cap
        if s.overflow is Overflow.NEXT_MONTH:
            carry_out = to_book - booked
        else:
            dropped = to_book - booked
    debt_start = prev.debt_end
    return Line(
        person_id=prev.person_id,
        carry_in=carry_in,
        new_fines=fines,
        cancelled=cancelled,
        booked=booked,
        carry_out=carry_out,
        dropped=dropped,
        debt_start=debt_start,
        recovered=recovered,
        corrections=corrections,
        debt_end=debt_start + booked - recovered + corrections,
    )


def lines_for(
    entries: Sequence[Entry], persons: Iterable[UUID], month: date, s: Settings
) -> list[Line]:
    """Récapitulatif du mois pour chaque personne, en rejouant le journal depuis le début."""
    people = list(dict.fromkeys([*persons, *(e.person_id for e in entries)]))
    if not entries:
        return [Line(person_id=p) for p in people]
    m = min(e.month for e in entries)
    by_month: dict[tuple[UUID, date], list[Entry]] = {}
    for e in entries:
        by_month.setdefault((e.person_id, e.month), []).append(e)
    current = {p: Line(person_id=p) for p in people}
    result = {p: Line(person_id=p) for p in people}
    while m <= month:
        for p in people:
            line = _step(current[p], by_month.get((p, m), ()), s)
            current[p] = replace(
                Line(person_id=p), carry_out=line.carry_out, debt_end=line.debt_end
            )
            if m == month:
                result[p] = line
        m = next_month(m)
    return [result[p] for p in people]


@dataclass(frozen=True)
class Distribution:
    recovered: int
    fund: int
    people_share: int  # part des personnes, avant attente reçue
    pending_in: int  # part restée en attente des mois précédents
    eligible: tuple[UUID, ...]
    per_person: int
    pending_out: int  # non répartie (aucun éligible, ou reste de la division entière)


def distribute(
    recovered: int, fund_share_pct: int, pending_in: int, eligible: Sequence[UUID]
) -> Distribution:
    """On ne répartit que l'argent réellement récupéré ; le reste de la division attend."""
    fund = recovered * fund_share_pct // 100
    people_share = recovered - fund
    pot = people_share + pending_in
    per_person = pot // len(eligible) if eligible else 0
    return Distribution(
        recovered=recovered,
        fund=fund,
        people_share=people_share,
        pending_in=pending_in,
        eligible=tuple(eligible),
        per_person=per_person,
        pending_out=pot - per_person * len(eligible),
    )


def is_eligible(line: Line) -> bool:
    """Éligible à la répartition : aucune amende impayée ni en attente au moment de répartir."""
    return line.debt_end <= 0 and line.carry_out == 0

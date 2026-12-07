from datetime import UTC, date, datetime

from soon_ledger.core import calendar
from soon_ledger.modules.identity.domain import (
    new_recovery_codes,
    normalize_recovery_code,
    totp_at,
    totp_match,
)

# RFC 6238, annexe B : secret ASCII « 12345678901234567890 », T = 59 s → 94287082 (8 chiffres).
RFC_SECRET = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ"
AT_59 = datetime.fromtimestamp(59, UTC)


def test_vecteur_rfc_6238() -> None:
    assert totp_at(RFC_SECRET, 1) == "287082"


def test_code_accepte_une_seule_fois_et_derive_de_30_s() -> None:
    assert totp_match(RFC_SECRET, "287 082", AT_59, None) == 1
    assert totp_match(RFC_SECRET, "287082", AT_59, last_step=1) is None  # rejeu
    late = datetime.fromtimestamp(59 + 30, UTC)  # téléphone en retard d'un pas
    assert totp_match(RFC_SECRET, "287082", late, None) == 1
    too_late = datetime.fromtimestamp(59 + 90, UTC)
    assert totp_match(RFC_SECRET, "287082", too_late, None) is None
    assert totp_match(RFC_SECRET, "abcdef", AT_59, None) is None


def test_codes_de_secours() -> None:
    codes = new_recovery_codes()
    assert len(codes) == len(set(codes)) == 10
    assert all(len(c) == 11 and c[5] == "-" for c in codes)
    assert normalize_recovery_code(" ABCDE fghjk ") == "abcde-fghjk"


def test_un_jour_ferie_n_est_pas_ouvre() -> None:
    noel = date(2026, 12, 25)  # vendredi
    week = (1, 2, 3, 4, 5)
    assert calendar.is_working(noel, week)
    assert not calendar.is_working(noel, week, {noel})
    # Échéance jeudi 24 : vendredi férié, week-end → lundi 28 = 1 jour ouvré de retard.
    assert calendar.working_days_late(date(2026, 12, 24), date(2026, 12, 28), week, {noel}) == 1

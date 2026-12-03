from datetime import UTC, datetime, timedelta
from uuid import uuid4

import pytest

from soon_ledger.core.errors import DomainError
from soon_ledger.modules.audit.domain import chain_hash
from soon_ledger.modules.identity.domain import (
    RefreshOutcome,
    password_problem,
    refresh_outcome,
    refresh_ttl,
)
from soon_ledger.modules.identity.google import profile_from_claims
from soon_ledger.modules.organizations.domain import (
    InvitationStatus,
    MemberState,
    invitation_status,
    keeps_an_admin,
    normalize_roles,
    slugify,
)

NOW = datetime(2026, 12, 2, 12, 0, tzinfo=UTC)
LATER = NOW + timedelta(hours=1)


@pytest.mark.parametrize(
    ("revoked_at", "replaced", "expires_at", "expected"),
    [
        (None, False, LATER, RefreshOutcome.VALID),
        (None, False, NOW, RefreshOutcome.EXPIRED),
        (NOW, True, LATER, RefreshOutcome.REUSED),
        (NOW, False, LATER, RefreshOutcome.REVOKED),
    ],
)
def test_refresh_outcome(
    revoked_at: datetime | None, replaced: bool, expires_at: datetime, expected: RefreshOutcome
) -> None:
    assert (
        refresh_outcome(expires_at=expires_at, revoked_at=revoked_at, replaced=replaced, now=NOW)
        is expected
    )


def test_rester_connecte_dure_30_jours_sinon_12_heures() -> None:
    assert refresh_ttl(True) == timedelta(days=30)
    assert refresh_ttl(False) == timedelta(hours=12)


@pytest.mark.parametrize(
    ("password", "ok"),
    [
        ("court1", False),
        ("seulementdeslettres", False),
        ("1234567890", False),
        ("Soon-Ledger-2026", True),
        ("x" * 129 + "1", False),
    ],
)
def test_politique_de_mot_de_passe(password: str, ok: bool) -> None:
    assert (password_problem(password) is None) is ok


def test_statut_d_invitation() -> None:
    kw = {"expires_at": LATER, "accepted_at": None, "revoked_at": None}
    assert invitation_status(**kw, now=NOW) is InvitationStatus.PENDING
    assert invitation_status(**kw, now=LATER) is InvitationStatus.EXPIRED
    assert invitation_status(**{**kw, "revoked_at": NOW}, now=NOW) is InvitationStatus.REVOKED
    assert invitation_status(**{**kw, "accepted_at": NOW}, now=LATER) is InvitationStatus.ACCEPTED


def test_on_garde_toujours_un_admin_actif() -> None:
    admin, other = uuid4(), uuid4()
    members = [
        MemberState(admin, frozenset({"admin"}), True),
        MemberState(other, frozenset({"member"}), True),
    ]
    assert not keeps_an_admin(members, MemberState(admin, frozenset({"member"}), True))
    assert not keeps_an_admin(members, MemberState(admin, frozenset({"admin"}), False))
    assert keeps_an_admin(members, MemberState(other, frozenset({"admin"}), True))


def test_roles_et_slug() -> None:
    assert normalize_roles(["admin", "decider", "admin"]) == ("admin", "decider")
    with pytest.raises(ValueError, match="Rôles"):
        normalize_roles(["chef"])
    assert slugify("Émetis Groupe — Bénin") == "emetis-groupe-benin"


def test_l_empreinte_d_audit_change_si_un_detail_change() -> None:
    org, obj = uuid4(), uuid4()
    base = {
        "organization_id": org,
        "actor_user_id": None,
        "action": "x",
        "object_type": "t",
        "object_id": obj,
        "before": None,
        "after": {"roles": ["admin"]},
        "occurred_at": NOW,
    }
    h1 = chain_hash(None, **base)
    assert h1 == chain_hash(None, **base)
    assert h1 != chain_hash(None, **{**base, "after": {"roles": ["member"]}})
    assert h1 != chain_hash("autre", **base)


def test_profil_google_exige_nonce_et_email_verifie() -> None:
    claims = {"sub": "123", "email": "Ana@Emetis.com", "email_verified": True, "nonce": "n"}
    assert profile_from_claims(claims, "n").email == "ana@emetis.com"
    with pytest.raises(DomainError):
        profile_from_claims(claims, "autre")
    with pytest.raises(DomainError):
        profile_from_claims({**claims, "email_verified": False}, "n")

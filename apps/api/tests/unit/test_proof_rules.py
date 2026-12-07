"""Complétude des preuves : groupes ET / OU, facultatifs, alternatives."""

from soon_ledger.core.db import uuid7
from soon_ledger.modules.proofs.domain import (
    Group,
    GroupLogic,
    ProofKind,
    Requirement,
    RequirementStatus,
    content_problem,
    missing_groups,
)

R = RequirementStatus


def test_groupe_et_exige_tout() -> None:
    g = Group(uuid7(), GroupLogic.ALL, optional=False)
    a, b = Requirement(uuid7(), g.id, R.REQUIRED), Requirement(uuid7(), g.id, R.REQUIRED)
    assert missing_groups([g], [a, b], {a.id}) == [g.id]
    assert missing_groups([g], [a, b], {a.id, b.id}) == []


def test_groupe_ou_et_facultatif() -> None:
    ou = Group(uuid7(), GroupLogic.ANY, optional=False)
    fac = Group(uuid7(), GroupLogic.ALL, optional=True)
    a, b = Requirement(uuid7(), ou.id, R.REQUIRED), Requirement(uuid7(), ou.id, R.REQUIRED)
    c = Requirement(uuid7(), fac.id, R.REQUIRED)
    assert missing_groups([ou, fac], [a, b, c], set()) == [ou.id]
    assert missing_groups([ou, fac], [a, b, c], {b.id}) == []


def test_alternative_acceptee_remplace_seulement_si_acceptee() -> None:
    g = Group(uuid7(), GroupLogic.ALL, optional=False)
    orig = Requirement(uuid7(), g.id, R.REQUIRED)
    alt = Requirement(uuid7(), g.id, R.PROPOSED, replaces_id=orig.id)
    assert missing_groups([g], [orig, alt], {alt.id}) == [g.id]
    accepted = Requirement(alt.id, g.id, R.ACCEPTED, replaces_id=orig.id)
    assert missing_groups([g], [orig, accepted], {alt.id}) == []


def test_contenu_selon_le_type() -> None:
    kw = {"url": None, "text": None, "file_id": None, "checked": []}
    assert content_problem(ProofKind.LINK, [], **kw | {"url": "javascript:x"})
    assert content_problem(ProofKind.LINK, [], **kw | {"url": "https://a.b"}) is None
    assert content_problem(ProofKind.CHECKLIST, ["a", "b"], **kw | {"checked": ["a"]})
    assert content_problem(ProofKind.CHECKLIST, ["a", "b"], **kw | {"checked": ["b", "a"]}) is None


def test_preuve_video_exige_une_video() -> None:
    from soon_ledger.modules.proofs.domain import media_problem

    assert media_problem(ProofKind.VIDEO, "video/mp4") is None
    assert media_problem(ProofKind.VIDEO, "image/png")
    assert media_problem(ProofKind.AUDIO, "audio/webm") is None
    assert media_problem(ProofKind.AUDIO, "video/webm")
    assert media_problem(ProofKind.FILE, "video/mp4") is None

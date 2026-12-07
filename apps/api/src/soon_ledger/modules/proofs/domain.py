"""Règles pures des preuves : groupes ET / OU, alternatives, complétude (sans base ni réseau)."""

from collections.abc import Iterable
from dataclasses import dataclass
from enum import StrEnum
from uuid import UUID


class ProofKind(StrEnum):
    LINK = "link"
    FILE = "file"
    TEXT = "text"
    CHECKLIST = "checklist"
    VIDEO = "video"
    AUDIO = "audio"


# Types déposés comme fichier, avec le préfixe MIME exigé (None : tout type accepté).
FILE_KINDS = {ProofKind.FILE: None, ProofKind.VIDEO: "video/", ProofKind.AUDIO: "audio/"}


class GroupLogic(StrEnum):
    ALL = "all"  # toutes requises (ET)
    ANY = "any"  # au moins une (OU)


class RequirementStatus(StrEnum):
    REQUIRED = "required"
    PROPOSED = "proposed"  # alternative proposée par l'assigné, en attente
    ACCEPTED = "accepted"
    REFUSED = "refused"


class ReviewOutcome(StrEnum):
    VALIDATED = "validated"
    CHANGES_REQUESTED = "changes_requested"
    QUESTION = "question"


@dataclass(frozen=True)
class Group:
    id: UUID
    logic: GroupLogic
    optional: bool


@dataclass(frozen=True)
class Requirement:
    id: UUID
    group_id: UUID
    status: RequirementStatus
    replaces_id: UUID | None = None


def satisfied(requirements: Iterable[Requirement], submitted: set[UUID]) -> set[UUID]:
    """Exigences d'origine remplies : preuve soumise, ou alternative acceptée et soumise."""
    done: set[UUID] = set()
    for r in requirements:
        if r.id not in submitted:
            continue
        if r.status is RequirementStatus.REQUIRED:
            done.add(r.id)
        elif r.status is RequirementStatus.ACCEPTED and r.replaces_id is not None:
            done.add(r.replaces_id)
    return done


def group_done(group: Group, requirements: list[Requirement], done: set[UUID]) -> bool:
    base = [
        r.id
        for r in requirements
        if r.group_id == group.id and r.status is RequirementStatus.REQUIRED
    ]
    if not base:
        return True
    hits = [i in done for i in base]
    return all(hits) if group.logic is GroupLogic.ALL else any(hits)


def missing_groups(
    groups: list[Group], requirements: list[Requirement], submitted: set[UUID]
) -> list[UUID]:
    """Groupes obligatoires encore incomplets : la tâche ne peut pas être soumise."""
    done = satisfied(requirements, submitted)
    return [g.id for g in groups if not g.optional and not group_done(g, requirements, done)]


def progress(
    groups: list[Group], requirements: list[Requirement], submitted: set[UUID]
) -> tuple[int, int]:
    """« 2 sur 3 exigences remplies » : un groupe « Au moins une » compte pour une exigence."""
    done_ids = satisfied(requirements, submitted)
    done = total = 0
    for g in groups:
        base = [
            r for r in requirements if r.group_id == g.id and r.status is RequirementStatus.REQUIRED
        ]
        if g.optional or not base:
            continue
        if g.logic is GroupLogic.ANY:
            total += 1
            done += group_done(g, requirements, done_ids)
        else:
            total += len(base)
            done += sum(r.id in done_ids for r in base)
    return done, total


def content_problem(
    kind: ProofKind,
    items: list[str],
    *,
    url: str | None,
    text: str | None,
    file_id: UUID | None,
    checked: list[str],
) -> str | None:
    """Message d'erreur si le contenu ne correspond pas au type de preuve, sinon None."""
    if kind is ProofKind.LINK and not (url and url.startswith(("https://", "http://"))):
        return "Indiquez un lien commençant par https://."
    if kind is ProofKind.TEXT and not (text and text.strip()):
        return "Le texte de la preuve est vide."
    if kind in FILE_KINDS and file_id is None:
        return "Ajoutez un fichier."
    if kind is ProofKind.CHECKLIST and set(checked) != set(items):
        return "Cochez tous les éléments de la liste."
    return None


def media_problem(kind: ProofKind, content_type: str) -> str | None:
    """Une preuve vidéo exige une vidéo, une preuve audio un enregistrement audio."""
    prefix = FILE_KINDS.get(kind)
    if prefix and not content_type.startswith(prefix):
        return (
            "Ajoutez une vidéo." if kind is ProofKind.VIDEO else "Ajoutez un enregistrement audio."
        )
    return None

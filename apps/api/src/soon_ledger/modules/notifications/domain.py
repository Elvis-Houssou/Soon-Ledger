"""Types de notifications et texte des e-mails (règles pures, sans base de données)."""

from enum import StrEnum
from typing import Any, Literal


class Kind(StrEnum):
    TASK_ASSIGNED = "task_assigned"
    TASK_DUE_SOON = "task_due_soon"  # échéance demain (J-1)
    PROOF_SUBMITTED = "proof_submitted"
    CHANGES_REQUESTED = "changes_requested"
    TASK_VALIDATED = "task_validated"
    BREACH_REPORTED = "breach_reported"
    BREACH_DECIDED = "breach_decided"
    MEETING_REMINDER = "meeting_reminder"


Lang = Literal["fr", "en"]

_SUBJECTS: dict[Kind, dict[Lang, str]] = {
    Kind.TASK_ASSIGNED: {"fr": "Nouvelle tâche : {title}", "en": "New task: {title}"},
    Kind.TASK_DUE_SOON: {"fr": "Échéance demain : {title}", "en": "Due tomorrow: {title}"},
    Kind.PROOF_SUBMITTED: {"fr": "À valider : {title}", "en": "To review: {title}"},
    Kind.CHANGES_REQUESTED: {"fr": "À corriger : {title}", "en": "Changes requested: {title}"},
    Kind.TASK_VALIDATED: {"fr": "Tâche validée : {title}", "en": "Task approved: {title}"},
    Kind.BREACH_REPORTED: {
        "fr": "Un manquement vous concerne : {title}",
        "en": "A breach concerns you: {title}",
    },
    Kind.BREACH_DECIDED: {
        "fr": "Décision rendue : {title}",
        "en": "Decision made: {title}",
    },
    Kind.MEETING_REMINDER: {
        "fr": "Rappel de réunion : {title}, le {due} à {time}",
        "en": "Meeting reminder: {title}, {due} at {time}",
    },
}

_BODIES: dict[Kind, dict[Lang, str]] = {
    Kind.TASK_ASSIGNED: {
        "fr": "{actor} vous a assigné « {title} », à rendre le {due}.",
        "en": "{actor} assigned you “{title}”, due {due}.",
    },
    Kind.TASK_DUE_SOON: {
        "fr": "« {title} » arrive à échéance demain ({due}).",
        "en": "“{title}” is due tomorrow ({due}).",
    },
    Kind.PROOF_SUBMITTED: {
        "fr": "{actor} a soumis « {title} » pour validation.",
        "en": "{actor} submitted “{title}” for review.",
    },
    Kind.CHANGES_REQUESTED: {
        "fr": "{actor} demande des corrections sur « {title} » : {reason}",
        "en": "{actor} requested changes on “{title}”: {reason}",
    },
    Kind.TASK_VALIDATED: {
        "fr": "{actor} a validé « {title} ». Engagement tenu.",
        "en": "{actor} approved “{title}”. Commitment kept.",
    },
    Kind.BREACH_REPORTED: {
        "fr": "{actor} a constaté un manquement ({title}). Vous pouvez vous justifier "
        "jusqu'au {due}.",
        "en": "{actor} reported a breach ({title}). You can respond until {due}.",
    },
    Kind.BREACH_DECIDED: {
        "fr": "Le dossier « {title} » est clos.",
        "en": "The case “{title}” is closed.",
    },
    Kind.MEETING_REMINDER: {
        "fr": "La réunion « {title} » a lieu le {due} à {time}. {location}",
        "en": "The meeting “{title}” takes place on {due} at {time}. {location}",
    },
}


class _Blank(dict[str, Any]):
    def __missing__(self, key: str) -> str:
        return ""


def _day(iso: str, lang: Lang) -> str:
    """« 2026-12-05 » ou « 2026-12-05T18:00:00+00:00 » → « 05/12/2026 » (fr) ou « 2026-12-05 »."""
    y, m, d = iso[:10].split("-")
    return f"{d}/{m}/{y}" if lang == "fr" else f"{y}-{m}-{d}"


def render(kind: Kind, data: dict[str, Any], lang: Lang, org: str, link: str) -> tuple[str, str]:
    """Objet et corps de l'e-mail ; une donnée absente laisse un blanc plutôt qu'une erreur."""
    values = _Blank(data)
    if isinstance(data.get("due"), str):
        values["due"] = _day(data["due"], lang)
    subject = f"[{org}] " + _SUBJECTS[kind][lang].format_map(values)
    body = _BODIES[kind][lang].format_map(values)
    footer = "Ouvrir dans SOON LEDGER" if lang == "fr" else "Open in SOON LEDGER"
    return subject, f"{body}\n\n{footer} : {link}\n"

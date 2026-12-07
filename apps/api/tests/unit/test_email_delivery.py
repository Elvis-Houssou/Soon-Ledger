from typing import Any

import httpx
import pytest
from pydantic import SecretStr

from soon_ledger.core import email
from soon_ledger.core.config import get_settings


def test_brevo_api_used_when_key_is_set(monkeypatch: pytest.MonkeyPatch) -> None:
    sent: dict[str, Any] = {}

    def fake_post(url: str, **kwargs: Any) -> httpx.Response:
        sent.update(url=url, **kwargs)
        return httpx.Response(201, request=httpx.Request("POST", url))

    def no_smtp(*_: Any, **__: Any) -> None:
        raise AssertionError("le SMTP ne doit pas être utilisé")

    settings = get_settings()
    monkeypatch.setattr(settings, "brevo_api_key", SecretStr("xkeysib-test"))
    monkeypatch.setattr(settings, "mail_from", "SOON LEDGER <contact@example.com>")
    monkeypatch.setattr(httpx, "post", fake_post)
    monkeypatch.setattr(email.smtplib, "SMTP", no_smtp)

    email.deliver("awa@example.com", "Invitation", "Bonjour")

    assert sent["url"] == email.BREVO_URL
    assert sent["headers"] == {"api-key": "xkeysib-test"}
    assert sent["json"] == {
        "sender": {"name": "SOON LEDGER", "email": "contact@example.com"},
        "to": [{"email": "awa@example.com"}],
        "subject": "Invitation",
        "textContent": "Bonjour",
    }


def test_brevo_error_is_raised(monkeypatch: pytest.MonkeyPatch) -> None:
    def refused(url: str, **_: Any) -> httpx.Response:
        return httpx.Response(401, request=httpx.Request("POST", url))

    monkeypatch.setattr(get_settings(), "brevo_api_key", SecretStr("mauvaise-cle"))
    monkeypatch.setattr(httpx, "post", refused)
    with pytest.raises(httpx.HTTPStatusError):
        email.deliver("awa@example.com", "Invitation", "Bonjour")

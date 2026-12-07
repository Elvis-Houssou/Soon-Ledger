from typing import Annotated, Literal
from urllib.parse import quote

from fastapi import APIRouter, BackgroundTasks, Query, Request, Response, status
from fastapi.responses import JSONResponse, RedirectResponse

from soon_ledger.core.config import get_settings
from soon_ledger.core.db import DbSession
from soon_ledger.core.email import email_lang, send_email, web_link
from soon_ledger.core.errors import DomainError, Unauthorized
from soon_ledger.core.ratelimit import RateLimiter
from soon_ledger.core.security import ACCESS_TTL, new_opaque_token
from soon_ledger.core.tenancy import ACCESS_COOKIE, Claims, read_access_claims
from soon_ledger.modules.identity import google, service
from soon_ledger.modules.identity import repository as repo
from soon_ledger.modules.identity.domain import MFA_TICKET_TTL, refresh_ttl
from soon_ledger.modules.identity.schemas import (
    AcceptInvitationIn,
    CodeIn,
    ForgotPasswordIn,
    InvitationPreviewOut,
    LoginIn,
    MembershipOut,
    MeOut,
    MfaRequiredOut,
    RecoveryCodesOut,
    ResetPasswordIn,
    SignupIn,
    SwitchOrganizationIn,
    TwoFactorSetupOut,
    TwoFactorStatusOut,
)
from soon_ledger.modules.organizations import public as orgs

router = APIRouter(prefix="/api/v1/auth", tags=["auth"])

REFRESH_COOKIE = "sl_refresh"
MFA_COOKIE = "sl_mfa"
STATE_COOKIE = "sl_oauth_nonce"
REFRESH_PATH = "/api/v1/auth"

login_limiter = RateLimiter(max_hits=10, window_seconds=15 * 60)
signup_limiter = RateLimiter(max_hits=5, window_seconds=60 * 60)
sensitive_limiter = RateLimiter(max_hits=10, window_seconds=15 * 60)
# Par personne : 6 chiffres ne résistent pas à des essais illimités.
mfa_limiter = RateLimiter(max_hits=5, window_seconds=5 * 60)


def _ip(request: Request) -> str:
    return request.client.host if request.client else "unknown"


def _set_tokens(response: Response, tokens: service.IssuedTokens) -> None:
    secure = get_settings().secure_cookies
    response.set_cookie(
        ACCESS_COOKIE,
        tokens.access_token,
        max_age=int(ACCESS_TTL.total_seconds()),
        path="/api",
        httponly=True,
        secure=secure,
        samesite="lax",
    )
    response.set_cookie(
        REFRESH_COOKIE,
        tokens.refresh_token,
        # Sans « rester connecté » : cookie de session du navigateur (12 h côté serveur).
        max_age=int(refresh_ttl(True).total_seconds()) if tokens.remember_me else None,
        path=REFRESH_PATH,
        httponly=True,
        secure=secure,
        samesite="lax",
    )


def _set_mfa_ticket(response: Response, challenge: service.MfaChallenge) -> None:
    response.set_cookie(
        MFA_COOKIE,
        challenge.ticket,
        max_age=int(MFA_TICKET_TTL.total_seconds()),
        path=REFRESH_PATH,
        httponly=True,
        secure=get_settings().secure_cookies,
        samesite="lax",
    )


def _login_response(response: Response, result: service.Login) -> Response:
    """204 avec les jetons, ou 202 « code requis » avec le ticket 2FA."""
    if isinstance(result, service.MfaChallenge):
        challenge = JSONResponse(status_code=202, content=MfaRequiredOut().model_dump())
        _set_mfa_ticket(challenge, result)
        return challenge
    _set_tokens(response, result)
    response.status_code = status.HTTP_204_NO_CONTENT
    return response


def _clear_tokens(response: Response) -> None:
    response.delete_cookie(ACCESS_COOKIE, path="/api")
    response.delete_cookie(REFRESH_COOKIE, path=REFRESH_PATH)


# --- Inscription, connexion, jetons -------------------------------------------------


@router.post("/signup", status_code=status.HTTP_201_CREATED)
async def signup(body: SignupIn, request: Request, response: Response, session: DbSession) -> None:
    """Inscription d'une organisation : la personne qui l'inscrit devient son premier Admin."""
    signup_limiter.hit(_ip(request))
    tokens = await service.signup_organization(
        session,
        organization_name=body.organization_name,
        organization_slug=body.organization_slug,
        timezone=body.timezone,
        full_name=body.full_name,
        email=str(body.email),
        password=body.password,
        remember_me=body.remember_me,
        user_agent=request.headers.get("user-agent"),
    )
    _set_tokens(response, tokens)


@router.post(
    "/login",
    status_code=status.HTTP_204_NO_CONTENT,
    response_class=Response,
    responses={202: {"model": MfaRequiredOut, "description": "Code de double vérification requis"}},
)
async def login(
    body: LoginIn, request: Request, response: Response, session: DbSession
) -> Response:
    login_limiter.hit(f"{_ip(request)}:{str(body.email).lower()}")
    result = await service.login(
        session,
        email=str(body.email),
        password=body.password,
        remember_me=body.remember_me,
        user_agent=request.headers.get("user-agent"),
    )
    return _login_response(response, result)


@router.post("/2fa/verify", status_code=status.HTTP_204_NO_CONTENT)
async def verify_two_factor(
    body: CodeIn, request: Request, response: Response, session: DbSession
) -> None:
    """Deuxième étape de la connexion : code de l'application ou code de secours."""
    ticket = request.cookies.get(MFA_COOKIE)
    mfa_limiter.hit(str(service.mfa_ticket_user(ticket)))
    tokens = await service.verify_mfa(session, ticket, body.code, request.headers.get("user-agent"))
    response.delete_cookie(MFA_COOKIE, path=REFRESH_PATH)
    _set_tokens(response, tokens)


def _refresh_rejected() -> JSONResponse:
    """401 renvoyé SANS lever d'erreur : la transaction (révocations) est validée."""
    response = JSONResponse(
        status_code=401,
        media_type="application/problem+json",
        content={
            "title": "REFRESH_INVALID",
            "status": 401,
            "code": "REFRESH_INVALID",
            "detail": "Session expirée, reconnectez-vous.",
        },
    )
    _clear_tokens(response)
    return response


@router.post(
    "/refresh",
    status_code=status.HTTP_204_NO_CONTENT,
    response_class=Response,
    responses={401: {"description": "Refresh refusé"}},
)
async def refresh(request: Request, response: Response, session: DbSession) -> Response:
    raw = request.cookies.get(REFRESH_COOKIE)
    tokens = await service.refresh(session, raw, request.headers.get("user-agent")) if raw else None
    if tokens is None:
        return _refresh_rejected()
    _set_tokens(response, tokens)
    response.status_code = status.HTTP_204_NO_CONTENT
    return response


@router.post(
    "/switch-organization", status_code=status.HTTP_204_NO_CONTENT, response_class=Response
)
async def switch_organization(
    body: SwitchOrganizationIn,
    claims: Claims,
    request: Request,
    response: Response,
    session: DbSession,
) -> Response:
    tokens = await service.switch_organization(
        session, request.cookies.get(REFRESH_COOKIE), claims.user_id, body.organization_id
    )
    if tokens is None:
        return _refresh_rejected()
    _set_tokens(response, tokens)
    response.status_code = status.HTTP_204_NO_CONTENT
    return response


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
async def logout(request: Request, response: Response, session: DbSession) -> None:
    await service.logout(session, request.cookies.get(REFRESH_COOKIE))
    _clear_tokens(response)


@router.post("/logout-all", status_code=status.HTTP_204_NO_CONTENT)
async def logout_all(claims: Claims, response: Response, session: DbSession) -> None:
    await service.logout_everywhere(session, claims.user_id)
    _clear_tokens(response)


@router.get("/me")
async def me(claims: Claims, session: DbSession) -> MeOut:
    user = await repo.user_by_id(session, claims.user_id)
    if user is None or not user.is_active:
        raise Unauthorized("AUTH_REQUIRED", "Connexion requise.")
    memberships = await orgs.active_memberships(session, user.id)
    required = user.totp_enabled_at is None and await service.two_factor_required(session, user.id)
    return MeOut(
        user_id=user.id,
        email=user.email,
        full_name=user.full_name,
        has_password=user.password_hash is not None,
        two_factor_enabled=user.totp_enabled_at is not None,
        two_factor_required=required,
        active_organization_id=claims.organization_id,
        memberships=[
            MembershipOut(
                membership_id=m.membership_id,
                organization_id=m.organization_id,
                organization_name=m.organization_name,
                organization_slug=m.organization_slug,
                roles=list(m.roles),
            )
            for m in memberships
        ],
    )


# --- Double vérification : gestion depuis « Mon compte » ---------------------------------


@router.get("/2fa")
async def two_factor_status(claims: Claims, session: DbSession) -> TwoFactorStatusOut:
    user = await repo.user_by_id(session, claims.user_id)
    if user is None:
        raise Unauthorized("AUTH_REQUIRED", "Connexion requise.")
    return TwoFactorStatusOut(
        enabled=user.totp_enabled_at is not None,
        required=await service.two_factor_required(session, user.id),
        recovery_codes_left=len(user.recovery_code_hashes),
    )


@router.post("/2fa/setup")
async def start_two_factor(claims: Claims, session: DbSession) -> TwoFactorSetupOut:
    secret, uri = await service.start_two_factor(session, claims.user_id)
    return TwoFactorSetupOut(secret=secret, otpauth_uri=uri)


@router.post("/2fa/enable")
async def enable_two_factor(body: CodeIn, claims: Claims, session: DbSession) -> RecoveryCodesOut:
    mfa_limiter.hit(str(claims.user_id))
    codes = await service.enable_two_factor(session, claims.user_id, body.code)
    return RecoveryCodesOut(recovery_codes=codes)


@router.post("/2fa/disable", status_code=status.HTTP_204_NO_CONTENT)
async def disable_two_factor(body: CodeIn, claims: Claims, session: DbSession) -> None:
    mfa_limiter.hit(str(claims.user_id))
    await service.disable_two_factor(session, claims.user_id, body.code)


@router.post("/2fa/recovery-codes")
async def regenerate_recovery_codes(
    body: CodeIn, claims: Claims, session: DbSession
) -> RecoveryCodesOut:
    mfa_limiter.hit(str(claims.user_id))
    codes = await service.regenerate_recovery_codes(session, claims.user_id, body.code)
    return RecoveryCodesOut(recovery_codes=codes)


# --- Invitations ------------------------------------------------------------------------


@router.get("/invitations/{token}")
async def preview_invitation(token: str, session: DbSession) -> InvitationPreviewOut:
    preview = await orgs.preview_invitation(session, token)
    return InvitationPreviewOut(
        organization_name=preview.organization_name,
        email=preview.email,
        status=preview.status.value,
        account_exists=await repo.user_by_email(session, preview.email) is not None,
    )


@router.post("/invitations/{token}/accept", status_code=status.HTTP_204_NO_CONTENT)
async def accept_invitation(
    token: str, body: AcceptInvitationIn, request: Request, response: Response, session: DbSession
) -> None:
    sensitive_limiter.hit(_ip(request))
    claims = read_access_claims(request)
    tokens = await service.accept_invitation(
        session,
        token=token,
        current_user_id=claims.user_id if claims else None,
        full_name=body.full_name,
        password=body.password,
        remember_me=body.remember_me,
        user_agent=request.headers.get("user-agent"),
    )
    _set_tokens(response, tokens)


# --- Mot de passe oublié ----------------------------------------------------------------

RESET_EMAIL = {
    "fr": (
        "Réinitialisation de votre mot de passe SOON LEDGER",
        "Bonjour,\n\nPour choisir un nouveau mot de passe (lien valable 15 minutes) :\n"
        "{link}\n\nSi vous n'avez rien demandé, ignorez cet e-mail.\n",
    ),
    "en": (
        "Reset your SOON LEDGER password",
        "Hello,\n\nTo choose a new password (link valid for 15 minutes):\n"
        "{link}\n\nIf you didn't ask for this, you can ignore this email.\n",
    ),
}


@router.post("/password/forgot", status_code=status.HTTP_202_ACCEPTED)
async def forgot_password(
    body: ForgotPasswordIn, request: Request, session: DbSession, background: BackgroundTasks
) -> None:
    """Réponse identique que le compte existe ou non (pas d'énumération des comptes)."""
    sensitive_limiter.hit(_ip(request))
    token = await service.request_password_reset(session, str(body.email))
    if token:
        lang = email_lang(request)
        subject, text = RESET_EMAIL[lang]
        link = web_link(lang, f"/reset-password/{token}")
        background.add_task(send_email, str(body.email).lower(), subject, text.format(link=link))


@router.post("/password/reset", status_code=status.HTTP_204_NO_CONTENT)
async def reset_password(
    body: ResetPasswordIn, request: Request, response: Response, session: DbSession
) -> None:
    sensitive_limiter.hit(_ip(request))
    await service.reset_password(session, body.token, body.password)
    _clear_tokens(response)


# --- Google -------------------------------------------------------------------------------


@router.get("/google/start")
async def google_start(
    intent: Literal["login", "signup", "invite"],
    remember_me: bool = False,
    invitation: str | None = None,
    organization_name: Annotated[str | None, Query(max_length=200)] = None,
    organization_slug: Annotated[str | None, Query(max_length=60)] = None,
    timezone: Annotated[str, Query(max_length=64)] = "UTC",
) -> RedirectResponse:
    if intent == "signup" and not (organization_name and organization_slug):
        raise DomainError("ORGANIZATION_REQUIRED", "Nom et identifiant de l'organisation requis.")
    if intent == "invite" and not invitation:
        raise DomainError("INVITATION_REQUIRED", "Invitation manquante.")
    nonce = new_opaque_token()
    state = google.encode_state(
        {
            "intent": intent,
            "remember_me": remember_me,
            "invitation": invitation,
            "organization_name": organization_name,
            "organization_slug": organization_slug,
            "timezone": timezone,
        },
        nonce,
    )
    response = RedirectResponse(google.authorization_url(state, nonce), status_code=302)
    response.set_cookie(
        STATE_COOKIE,
        nonce,
        max_age=int(google.STATE_TTL.total_seconds()),
        path="/api/v1/auth/google",
        httponly=True,
        secure=get_settings().secure_cookies,
        samesite="lax",
    )
    return response


@router.get("/google/callback")
async def google_callback(
    request: Request, session: DbSession, code: str = "", state: str = ""
) -> RedirectResponse:
    web = get_settings().web_origin
    data: dict[str, object] = {}
    try:
        data = google.decode_state(state)
        nonce = request.cookies.get(STATE_COOKIE)
        if not nonce or nonce != data.get("nonce") or not code:
            raise DomainError("GOOGLE_STATE_INVALID", "Session Google expirée.")
        profile = await google.exchange_code(code, nonce)
        # Point de sauvegarde : en cas d'erreur, rien de partiel n'est enregistré.
        async with session.begin_nested():
            tokens = await _complete_google(session, data, profile)
    except DomainError as exc:
        page = {"signup": "/signup", "invite": f"/invitations/{data.get('invitation')}"}.get(
            str(data.get("intent")), "/login"
        )
        return RedirectResponse(f"{web}{page}?error={quote(exc.code)}", status_code=302)
    if isinstance(tokens, service.MfaChallenge):
        response = RedirectResponse(f"{web}/login?mfa=1", status_code=302)
        _set_mfa_ticket(response, tokens)
    else:
        response = RedirectResponse(f"{web}/", status_code=302)
        _set_tokens(response, tokens)
    response.delete_cookie(STATE_COOKIE, path="/api/v1/auth/google")
    return response


async def _complete_google(
    session: DbSession, data: dict[str, object], profile: google.GoogleProfile
) -> service.Login:
    intent, remember = data.get("intent"), bool(data.get("remember_me"))
    user = await service.user_from_google(
        session,
        subject=profile.subject,
        email=profile.email,
        full_name=profile.full_name,
        create=intent in ("signup", "invite"),
    )
    if user is None:
        raise DomainError(
            "NO_ACCOUNT",
            "Aucun compte pour cette adresse : inscrivez votre organisation ou demandez une "
            "invitation.",
        )
    if intent == "signup":
        return await service.signup_with_google(
            session,
            user=user,
            organization_name=str(data["organization_name"]),
            organization_slug=str(data["organization_slug"]),
            timezone=str(data.get("timezone") or "UTC"),
            remember_me=remember,
        )
    if intent == "invite":
        return await service.accept_invitation_as(
            session, user=user, token=str(data["invitation"]), remember_me=remember
        )
    return await service.login_existing(session, user, remember)

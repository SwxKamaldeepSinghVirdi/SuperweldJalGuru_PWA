import base64
import hashlib
import hmac
import json
import re
import secrets
import time
from collections import defaultdict
from typing import Any, Optional
import httpx
from fastapi import Header, HTTPException, Request
from .config import settings
from .db import db

_rate_buckets: dict[str, list[float]] = defaultdict(list)


def rate_limit(max_requests: int, window_ms: int):
    window_sec = window_ms / 1000.0

    async def dependency(request: Request) -> None:
        ip = request.client.host if request.client else "unknown"
        key = f"{request.url.path}:{ip}"
        now = time.time()
        hits = [t for t in _rate_buckets[key] if now - t < window_sec]
        if len(hits) >= max_requests:
            raise HTTPException(
                status_code=429,
                detail="Too many requests. Please wait a minute before trying again.",
            )
        hits.append(now)
        _rate_buckets[key] = hits

    return dependency


def normalize_phone(raw: str) -> str:
    digits = re.sub(r"\D", "", raw or "")
    if len(digits) > 10 and digits.startswith("91"):
        return digits[-10:]
    if len(digits) > 10 and digits.startswith("0"):
        return digits[-10:]
    return digits


def hash_passcode(passcode: str, salt: Optional[str] = None) -> dict[str, str]:
    s = salt or secrets.token_hex(16)
    derived = hashlib.scrypt(passcode.encode("utf-8"), salt=s.encode("utf-8"), n=16384, r=8, p=1, dklen=64)
    return {"salt": s, "hash": derived.hex()}


async def verify_passcode(passcode: str) -> bool:
    env_pass = settings.ADMIN_PASSCODE
    if env_pass:
        return hmac.compare_digest(passcode, env_pass)
    auth = await db.get_admin_auth()
    if not auth:
        return False
    candidate = hash_passcode(passcode, auth["salt"])
    return hmac.compare_digest(candidate["hash"], auth["hash"])


def _sign_payload(payload: dict[str, Any]) -> str:
    body = base64.urlsafe_b64encode(json.dumps(payload, separators=(",", ":")).encode("utf-8")).decode("ascii").rstrip("=")
    sig = hmac.new(settings.SESSION_SECRET.encode("utf-8"), body.encode("utf-8"), hashlib.sha256).hexdigest()
    return f"{body}.{sig}"


def _verify_payload(token: str) -> Optional[dict[str, Any]]:
    parts = token.split(".")
    if len(parts) != 2:
        return None
    body, sig = parts
    expected = hmac.new(settings.SESSION_SECRET.encode("utf-8"), body.encode("utf-8"), hashlib.sha256).hexdigest()
    if not hmac.compare_digest(sig, expected):
        return None
    padded = body + "=" * ((4 - len(body) % 4) % 4)
    try:
        data = json.loads(base64.urlsafe_b64decode(padded).decode("utf-8"))
        if int(data.get("exp", 0)) < int(time.time() * 1000):
            return None
        return data
    except Exception:
        return None


def sign_admin_token() -> str:
    now_ms = int(time.time() * 1000)
    return _sign_payload({"role": "admin", "iat": now_ms, "exp": now_ms + 8 * 60 * 60 * 1000})


def verify_admin_token(token: str) -> bool:
    data = _verify_payload(token)
    return bool(data and data.get("role") == "admin")


def sign_user_token(user: dict[str, Any]) -> str:
    now_ms = int(time.time() * 1000)
    return _sign_payload(
        {
            "role": "user",
            "userId": user["id"],
            "phone": user["phone"],
            "iat": now_ms,
            "exp": now_ms + 30 * 24 * 60 * 60 * 1000,
        }
    )


def verify_user_token(token: str) -> Optional[dict[str, str]]:
    data = _verify_payload(token)
    if not data or data.get("role") != "user":
        return None
    return {"userId": str(data["userId"]), "phone": str(data["phone"])}


async def require_admin(authorization: Optional[str] = Header(default=None)) -> None:
    token = authorization[7:].strip() if authorization and authorization.startswith("Bearer ") else ""
    if not token or not verify_admin_token(token):
        raise HTTPException(status_code=401, detail="Admin authentication required.")


def sign_captcha_session_token() -> str:
    now_ms = int(time.time() * 1000)
    return _sign_payload({"role": "captcha_session", "iat": now_ms, "exp": now_ms + 2 * 60 * 60 * 1000})


def verify_captcha_session_token(token: Optional[str]) -> bool:
    if not token:
        return False
    data = _verify_payload(token)
    return bool(data and data.get("role") == "captcha_session")


def sign_report_pdf_token(lead_id: str) -> str:
    now_ms = int(time.time() * 1000)
    return _sign_payload(
        {
            "role": "report_pdf",
            "leadId": lead_id,
            "iat": now_ms,
            "exp": now_ms + 7 * 24 * 60 * 60 * 1000,
        }
    )


def verify_report_pdf_token(token: Optional[str], lead_id: str) -> bool:
    if not token or not lead_id:
        return False
    data = _verify_payload(token)
    return bool(data and data.get("role") == "report_pdf" and data.get("leadId") == lead_id)


def sign_query_reply_token(lead_id: str) -> str:
    now_ms = int(time.time() * 1000)
    return _sign_payload(
        {
            "role": "query_reply",
            "leadId": lead_id,
            "iat": now_ms,
            "exp": now_ms + 24 * 60 * 60 * 1000,
        }
    )


def verify_query_reply_token(token: Optional[str], lead_id: str) -> bool:
    if not token or not lead_id:
        return False
    data = _verify_payload(token)
    return bool(data and data.get("role") == "query_reply" and data.get("leadId") == lead_id)


async def verify_captcha_token(
    token: Optional[str],
    remote_ip: Optional[str] = None,
    session_token: Optional[str] = None,
) -> Optional[str]:
    """Verify Google reCAPTCHA token when RECAPTCHA_SECRET_KEY is configured.

    Returns a signed session token when verification succeeds (or when bypassed in dev),
    which can be reused for follow-up chatbot turns in the same session.
    """
    secret = settings.RECAPTCHA_SECRET_KEY
    if not secret:
        return sign_captcha_session_token()

    if session_token and verify_captcha_session_token(session_token):
        return session_token

    clean_token = (token or "").strip()
    if not clean_token:
        raise HTTPException(status_code=400, detail="Please complete the CAPTCHA verification.")

    payload: dict[str, str] = {"secret": secret, "response": clean_token}
    if remote_ip and remote_ip != "unknown":
        payload["remoteip"] = remote_ip

    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            res = await client.post(
                "https://www.google.com/recaptcha/api/siteverify",
                data=payload,
            )
            data = res.json()
    except Exception as exc:
        print(f"[JALGURU][CAPTCHA] reCAPTCHA verification request failed: {exc}")
        raise HTTPException(status_code=503, detail="CAPTCHA verification service is temporarily unavailable.")

    if not data.get("success"):
        raise HTTPException(status_code=400, detail="CAPTCHA verification failed. Please try again.")

    return sign_captcha_session_token()

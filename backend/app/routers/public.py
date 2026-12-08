import ipaddress
import re
import time
from datetime import datetime, timezone
from typing import Any, Optional
import httpx
from fastapi import APIRouter, BackgroundTasks, Depends, Header, HTTPException, Query, Request
from fastapi.responses import FileResponse, Response
from ..ai_service import parse_data_url
from ..cloudinary_service import is_cloudinary_configured, sign_upload_params, validate_cloudinary_media
from ..config import ROOT_DIR, settings
from ..db import db
from ..pdf_report import generate_lead_pdf
from ..schemas import (
    CloudinarySignRequest,
    ExpertMessageRequest,
    LeadSubmissionRequest,
    OtpRequest,
    OtpVerifyRequest,
    PrivacyDeleteRequest,
    QueryLeadCreateRequest,
    QueryLeadExtrasRequest,
)
from ..security import (
    normalize_phone,
    rate_limit,
    sign_query_reply_token,
    sign_report_pdf_token,
    sign_user_token,
    verify_captcha_token,
    verify_query_reply_token,
    verify_report_pdf_token,
)
from ..transcription_service import (
    process_expert_message_translation,
    process_lead_transcription_and_translation,
)
from ..whatsapp_notify import send_whatsapp_team_alert
from ..zoho_mail import (
    send_query_lead_alert,
    send_query_user_confirmation,
    send_zoho_lead_alert,
    send_zoho_user_report,
)

router = APIRouter(prefix="/api", tags=["public"])


@router.get("/health")
async def health():
    return {"status": "ok", "service": "jalguru-fastapi", "timestamp": datetime.now(timezone.utc).isoformat()}


@router.get("/assets/superweld-logo.png", include_in_schema=False)
async def get_superweld_logo():
    logo_path = ROOT_DIR / "backend" / "app" / "assets" / "superweld-logo.png"
    if not logo_path.is_file():
        raise HTTPException(status_code=404, detail="Logo not found.")
    return FileResponse(logo_path, media_type="image/png")


@router.get("/kb")
async def get_kb(trackVisit: str = Query(default="0")):
    if trackVisit == "1":
        await db.increment_visits()
    return await db.get_kb(published_only=True)


@router.post("/auth/request-otp", dependencies=[Depends(rate_limit(25, 60_000))])
async def request_otp(body: OtpRequest, request: Request):
    await verify_captcha_token(body.captchaToken, request.client.host if request.client else None)
    mode = "login" if body.mode == "login" else "signup"
    phone = normalize_phone(body.phone)
    if len(phone) != 10:
        raise HTTPException(status_code=400, detail="Enter a valid 10-digit Indian mobile number.")
    if mode == "signup":
        if not body.name or len(body.name.strip()) < 2:
            raise HTTPException(status_code=400, detail="Please enter your full name.")
        if not body.company or len(body.company.strip()) < 2:
            raise HTTPException(status_code=400, detail="Please enter your plant or company name.")
        if not body.city or len(body.city.strip()) < 2:
            raise HTTPException(status_code=400, detail="Please enter your city.")
        if not body.consentGiven:
            raise HTTPException(status_code=400, detail="DPDP consent is required.")

    existing = await db.find_user_by_phone(phone)
    if mode == "login" and not existing:
        raise HTTPException(
            status_code=404,
            detail="No account found for this mobile number. Please sign up first.",
        )

    return {
        "ok": True,
        "phone": phone,
        "mode": mode,
        "demoOtp": "123456",
        "message": "Verification code sent to your mobile number (Demo OTP: 123456).",
    }


@router.post("/auth/verify-otp", dependencies=[Depends(rate_limit(25, 60_000))])
async def verify_otp(body: OtpVerifyRequest):
    mode = "login" if body.mode == "login" else "signup"
    phone = normalize_phone(body.phone)
    if len(phone) != 10:
        raise HTTPException(status_code=400, detail="Valid 10-digit mobile number is required.")
    if (body.otp or "").strip() != "123456":
        raise HTTPException(status_code=400, detail="Invalid OTP code. Use demo code 123456 to continue.")

    now = datetime.now(timezone.utc).isoformat()
    user = await db.find_user_by_phone(phone)
    if not user:
        if mode == "login":
            raise HTTPException(status_code=404, detail="No account found for this mobile number. Please sign up first.")
        user = {
            "id": f"usr-{int(time.time() * 1000):x}",
            "phone": phone,
            "name": (body.name or "").strip(),
            "company": (body.company or "").strip(),
            "city": (body.city or "").strip(),
            "email": body.email.strip().lower() if getattr(body, "email", None) else None,
            "consentGiven": True,
            "createdAt": now,
            "lastLoginAt": now,
        }
    else:
        if body.name and len(body.name.strip()) >= 2:
            user["name"] = body.name.strip()
        if body.company and len(body.company.strip()) >= 2:
            user["company"] = body.company.strip()
        if body.city and len(body.city.strip()) >= 2:
            user["city"] = body.city.strip()
        user["lastLoginAt"] = now

    await db.upsert_user(user)
    return {"token": sign_user_token(user), "user": user}


@router.post("/leads", status_code=201, dependencies=[Depends(rate_limit(20, 60_000))])
async def create_lead(body: LeadSubmissionRequest, request: Request):
    await verify_captcha_token(body.captchaToken, request.client.host if request.client else None)
    raw_phone = (body.phone or "").strip()
    raw_email = (body.email or "").strip()
    if (not raw_phone and not raw_email) or not body.consentGiven:
        raise HTTPException(status_code=400, detail="Phone number and/or email and DPDP privacy consent are required.")

    digits = re.sub(r"\D", "", raw_phone)
    if raw_phone and (len(digits) < 10 or len(digits) > 15):
        raise HTTPException(status_code=400, detail="Valid 10-digit phone number is required.")
    if raw_email and not re.match(r"^[^\s@]+@[^\s@]+\.[^\s@]+$", raw_email):
        raise HTTPException(status_code=400, detail="Valid email address is required.")
    if not body.report:
        raise HTTPException(status_code=400, detail="Diagnosis report is required with lead submission.")

    safe_thumbs: list[str] = []
    for p in (body.photos or [])[:5]:
        parsed = parse_data_url(p.dataUrl)
        if parsed and parsed[0].startswith("image/") and len(parsed[1]) < 4_200_000:
            safe_thumbs.append(p.dataUrl)

    now = datetime.now(timezone.utc).isoformat()
    record = {
        "id": f"lead-{int(time.time() * 1000):x}",
        "createdAt": now,
        "status": "new",
        "name": (body.name or "Plant Operator").strip() or "Plant Operator",
        "company": (body.company or "Not specified").strip() or "Not specified",
        "phone": raw_phone,
        "email": raw_email.lower(),
        "city": (body.city or "Not specified").strip() or "Not specified",
        "consentGiven": True,
        "plantType": body.plantType or "domestic_stp",
        "tankVolumeKL": body.tankVolumeKL or 100,
        "descriptionText": body.descriptionText or "",
        "voiceTranscript": body.voiceTranscript,
        "selectedSymptomIds": body.selectedSymptomIds,
        "readings": body.readings,
        "photoThumbnails": safe_thumbs,
        "report": body.report,
        "notifications": {
            "emailDispatched": False,
            "dispatchedAt": now,
        },
    }
    recipient_email = await db.get_setting("notify_team_email", settings.NOTIFY_TEAM_EMAIL)
    zoho_result = await send_zoho_lead_alert(record, recipient_email)
    user_zoho_result = await send_zoho_user_report(record)
    record["notifications"] = {
        **zoho_result,
        **user_zoho_result,
        "dispatchedAt": now,
    }
    await db.create_lead(record)
    if body.sessionId:
        await db.link_session_to_lead(body.sessionId, record["id"])

    pdf_token = sign_report_pdf_token(record["id"])
    pdf_download_url = f"/api/reports/lead/{record['id']}/pdf?token={pdf_token}"

    user_email_dispatched = bool(user_zoho_result.get("userEmailDispatched"))
    user_email_addr = record["email"]
    if not user_email_addr:
        user_msg = "PDF diagnosis report is ready to download."
    elif user_email_dispatched:
        user_msg = f"Your PDF diagnosis report has also been emailed to {user_email_addr}."
    else:
        user_msg = "Your PDF diagnosis report is ready to download below (email delivery could not be completed)."

    return {
        "lead": record,
        "pdfDownloadUrl": pdf_download_url,
        "salesNotification": {
            "toEmail": zoho_result.get("recipientEmail") or recipient_email,
            "emailDispatched": bool(zoho_result.get("emailDispatched")),
            "message": (
                "Lead recorded and email alert sent to Superweld technical team."
                if zoho_result.get("emailDispatched")
                else "Lead recorded in backend. Email alert could not be dispatched automatically."
            ),
        },
        "userNotification": {
            "toEmail": user_email_addr,
            "emailDispatched": user_email_dispatched,
            "message": user_msg,
        },
    }


@router.post("/privacy/delete-request", dependencies=[Depends(rate_limit(10, 60_000))])
async def privacy_delete_request(body: PrivacyDeleteRequest, request: Request):
    await verify_captcha_token(body.captchaToken, request.client.host if request.client else None)
    clean_email = (body.email or "").strip().lower()
    clean_digits = re.sub(r"\D", "", body.phone or "")
    if not clean_email or len(clean_digits) < 10:
        raise HTTPException(status_code=400, detail="Provide both matching email and phone number to delete your records.")
    removed_count = await db.delete_leads_by_contact(clean_digits[-10:], clean_email)
    return {
        "removedCount": removed_count,
        "message": (
            f"Removed {removed_count} matching lead record(s) under DPDP Act right-to-erasure."
            if removed_count > 0
            else "No matching lead records found; your request has been logged."
        ),
    }


@router.post("/reports/pdf", dependencies=[Depends(rate_limit(30, 60_000))])
async def download_report_pdf(payload: dict[str, Any]):
    if not payload.get("report"):
        raise HTTPException(status_code=400, detail="Diagnosis report is required to generate PDF.")
    record = {
        "id": payload.get("id") or f"report-{int(time.time() * 1000):x}",
        "createdAt": payload.get("createdAt") or datetime.now(timezone.utc).isoformat(),
        "name": payload.get("name") or "",
        "company": payload.get("company") or "",
        "phone": payload.get("phone") or "",
        "email": payload.get("email") or "",
        "city": payload.get("city") or "",
        "plantType": payload.get("plantType") or "domestic_stp",
        "tankVolumeKL": payload.get("tankVolumeKL") or 100,
        "descriptionText": payload.get("descriptionText") or "",
        "voiceTranscript": payload.get("voiceTranscript") or "",
        "readings": payload.get("readings") or {},
        "report": payload.get("report") or {},
    }
    pdf_bytes = generate_lead_pdf(record)
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": 'attachment; filename="JAL-GURU-Diagnosis-Report.pdf"'},
    )


@router.get("/reports/lead/{lead_id}/pdf", dependencies=[Depends(rate_limit(30, 60_000))])
async def download_signed_lead_pdf(lead_id: str, token: str = Query(default="")):
    if not verify_report_pdf_token(token, lead_id):
        raise HTTPException(status_code=403, detail="Invalid or expired PDF report link.")
    leads = await db.list_leads()
    lead = next((item for item in leads if item.get("id") == lead_id), None)
    if not lead:
        raise HTTPException(status_code=404, detail="Lead report not found.")
    pdf_bytes = generate_lead_pdf(lead)
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": 'attachment; filename="JAL-GURU-Diagnosis-Report.pdf"'},
    )


def _extract_client_ip(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for", "").split(",")[0].strip()
    if forwarded:
        return forwarded
    return request.client.host if request.client else ""


async def _resolve_ip_geo(ip: str) -> tuple[Optional[str], Optional[str]]:
    if not ip:
        return None, None
    try:
        parsed_ip = ipaddress.ip_address(ip)
        if parsed_ip.is_private or parsed_ip.is_loopback or parsed_ip.is_reserved:
            return None, None
    except ValueError:
        return None, None

    try:
        async with httpx.AsyncClient(timeout=2.5) as client:
            resp = await client.get(f"https://ipapi.co/{ip}/json/")
            if resp.status_code == 200:
                data = resp.json()
                city = str(data.get("city") or "").strip() or None
                country = str(data.get("country_name") or data.get("country") or "").strip() or None
                return country, city
    except Exception:
        pass
    return None, None


def _build_admin_lead_url(request: Request, lead_id: str) -> str:
    base = settings.APP_URL or str(request.base_url).rstrip("/")
    return f"{base}/admin?leadId={lead_id}"


def _require_reply_token(lead_id: str, authorization: Optional[str]) -> None:
    token = authorization[7:].strip() if authorization and authorization.startswith("Bearer ") else ""
    if not verify_query_reply_token(token, lead_id):
        raise HTTPException(status_code=403, detail="Invalid or expired query session token.")


@router.post("/uploads/sign", dependencies=[Depends(rate_limit(30, 60_000))])
async def sign_cloudinary_upload(body: CloudinarySignRequest):
    if not is_cloudinary_configured():
        raise HTTPException(status_code=503, detail="Cloudinary upload is not configured on the server.")
    return sign_upload_params(body.resourceType)


@router.post("/query-leads", status_code=201, dependencies=[Depends(rate_limit(20, 60_000))])
async def create_query_lead(
    body: QueryLeadCreateRequest,
    request: Request,
    background_tasks: BackgroundTasks,
):
    await verify_captcha_token(body.captchaToken, request.client.host if request.client else None)
    raw_phone = (body.phone or "").strip()
    raw_email = (body.email or "").strip().lower()
    if not raw_phone and not raw_email:
        raise HTTPException(
            status_code=400,
            detail="Please enter an email address or phone/WhatsApp number.",
        )
    if raw_phone:
        digits = re.sub(r"\D", "", raw_phone)
        if len(digits) < 7 or len(digits) > 15:
            raise HTTPException(status_code=400, detail="Please enter a valid phone or WhatsApp number.")
    if raw_email and not re.match(r"^[^\s@]+@[^\s@]+\.[^\s@]+$", raw_email):
        raise HTTPException(status_code=400, detail="Please enter a valid email address.")
    if not body.consentGiven:
        raise HTTPException(status_code=400, detail="Privacy consent is required before submitting.")

    clean_text = (body.descriptionText or "").strip()
    if not clean_text and len(body.mediaFiles) == 0:
        raise HTTPException(status_code=400, detail="Please upload a photo/video/audio note or describe what you are seeing.")

    try:
        validated_media = validate_cloudinary_media([m.model_dump() for m in body.mediaFiles])
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

    client_ip = _extract_client_ip(request)
    ip_country, ip_city = await _resolve_ip_geo(client_ip)
    now = datetime.now(timezone.utc).isoformat()
    lead_id = f"lead-{int(time.time() * 1000):x}"
    lead_url = _build_admin_lead_url(request, lead_id)

    record: dict[str, Any] = {
        "id": lead_id,
        "createdAt": now,
        "status": "new",
        "name": "Plant Operator",
        "company": "Not specified",
        "phone": raw_phone,
        "email": raw_email,
        "city": ip_city or "Not specified",
        "consentGiven": True,
        "plantType": body.plantType,
        "problemCategory": body.problemCategory,
        "tankVolumeKL": 0,
        "originalText": clean_text,
        "translatedText": None,
        "detectedLanguage": None,
        "mediaFiles": validated_media,
        "plantSize": None,
        "location": None,
        "industry": None,
        "expertRequested": False,
        "expertRequestedAt": None,
        "expertMessages": [],
        "ipCountry": ip_country,
        "ipCity": ip_city,
        "ipAddress": client_ip or None,
        "report": {"source": "troubleshooting_chart", "problemCategory": body.problemCategory or "other"},
        "notifications": {"dispatchedAt": now},
    }

    recipient_email = await db.get_setting("notify_team_email", settings.NOTIFY_TEAM_EMAIL)
    email_res = await send_query_lead_alert(record, recipient_email, lead_url, is_expert_request=False)
    wa_res = await send_whatsapp_team_alert(record, lead_url, is_expert_request=False)
    record["notifications"] = {
        **email_res,
        **wa_res,
        "dispatchedAt": now,
    }

    await db.create_query_lead(record)
    background_tasks.add_task(process_lead_transcription_and_translation, lead_id)
    if raw_email:
        background_tasks.add_task(send_query_user_confirmation, record)
    troubleshooting_reply = await db.get_troubleshooting_reply(body.problemCategory)
    reply_token = sign_query_reply_token(lead_id)

    return {
        "leadId": lead_id,
        "replyToken": reply_token,
        "confirmation": {
            "title": "Thank you. We have received your problem.",
            "message": "Our engineers have solved similar cases and will reply to you soon, usually within 24 hours.",
            "teasers": [
                {"label": "SV30 not settling? It is usually one of three causes.", "category": "settling"},
                {"label": "White or brown foam overflowing? See how we cleared it.", "category": "foam"},
                {"label": "Rotten-egg smell near the tank? Fix anaerobic pockets fast.", "category": "odour"},
            ],
        },
        "troubleshootingReply": troubleshooting_reply,
    }


@router.patch("/query-leads/{lead_id}/extras", dependencies=[Depends(rate_limit(20, 60_000))])
async def update_query_lead_extras(
    lead_id: str,
    body: QueryLeadExtrasRequest,
    authorization: Optional[str] = Header(default=None),
):
    _require_reply_token(lead_id, authorization)
    updated = await db.update_query_lead_extras(lead_id, body.model_dump())
    if not updated:
        raise HTTPException(status_code=404, detail="Lead not found.")
    return {"ok": True, "leadId": lead_id}


@router.post("/query-leads/{lead_id}/expert-call", dependencies=[Depends(rate_limit(10, 60_000))])
async def request_expert_call(
    lead_id: str,
    request: Request,
    authorization: Optional[str] = Header(default=None),
):
    _require_reply_token(lead_id, authorization)
    lead = await db.mark_query_lead_expert_requested(lead_id)
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found.")

    lead_url = _build_admin_lead_url(request, lead_id)
    recipient_email = await db.get_setting("notify_team_email", settings.NOTIFY_TEAM_EMAIL)
    email_res = await send_query_lead_alert(lead, recipient_email, lead_url, is_expert_request=True)
    wa_res = await send_whatsapp_team_alert(lead, lead_url, is_expert_request=True)
    return {
        "ok": True,
        "expertRequested": True,
        "emailDispatched": bool(email_res.get("emailDispatched")),
        "whatsappDispatched": bool(wa_res.get("whatsappDispatched")),
    }


@router.post("/query-leads/{lead_id}/expert-message", dependencies=[Depends(rate_limit(20, 60_000))])
async def post_expert_message(
    lead_id: str,
    body: ExpertMessageRequest,
    request: Request,
    background_tasks: BackgroundTasks,
    authorization: Optional[str] = Header(default=None),
):
    _require_reply_token(lead_id, authorization)
    clean_msg = (body.message or "").strip()
    if not clean_msg and len(body.mediaFiles) == 0:
        raise HTTPException(status_code=400, detail="Please enter a message or attach a voice note/photo.")

    try:
        validated_media = validate_cloudinary_media([m.model_dump() for m in body.mediaFiles])
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

    entry = {
        "id": f"msg-{int(time.time() * 1000):x}",
        "createdAt": datetime.now(timezone.utc).isoformat(),
        "message": clean_msg,
        "mediaFiles": validated_media,
    }
    lead = await db.append_query_lead_expert_message(lead_id, entry)
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found.")

    background_tasks.add_task(process_expert_message_translation, lead_id, entry["id"])

    lead_url = _build_admin_lead_url(request, lead_id)
    recipient_email = await db.get_setting("notify_team_email", settings.NOTIFY_TEAM_EMAIL)
    await send_query_lead_alert(lead, recipient_email, lead_url, is_expert_request=True)
    await send_whatsapp_team_alert(lead, lead_url, is_expert_request=True)
    return {"ok": True, "entry": entry}

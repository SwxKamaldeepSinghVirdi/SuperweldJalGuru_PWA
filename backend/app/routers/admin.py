import re
from typing import Any, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import Response
from ..config import settings
from ..db import db
from ..pdf_report import generate_lead_pdf
from ..schemas import (
    AdminPasscodeRequest,
    AdminSettingsUpdateRequest,
    LeadAudioTranscribeRequest,
    LeadStatusUpdateRequest,
    LeadTagUpdateRequest,
    TroubleshootingChartUpsertRequest,
)
from ..security import hash_passcode, rate_limit, require_admin, sign_admin_token, verify_passcode
from ..transcription_service import (
    process_lead_transcription_and_translation,
    transcribe_lead_audio_item,
)

router = APIRouter(prefix="/api/admin", tags=["admin"])


@router.get("/status")
async def admin_status():
    using_env = bool(settings.ADMIN_PASSCODE)
    existing = await db.get_admin_auth()
    return {"configured": using_env or bool(existing), "usingEnvPasscode": using_env}


@router.post("/claim", dependencies=[Depends(rate_limit(10, 60_000))])
async def admin_claim(body: AdminPasscodeRequest):
    if settings.ADMIN_PASSCODE or await db.get_admin_auth():
        raise HTTPException(status_code=409, detail="Admin passcode is already configured.")
    passcode = (body.passcode or "").strip()
    if len(passcode) < 6:
        raise HTTPException(status_code=400, detail="Passcode must be at least 6 characters.")
    creds = hash_passcode(passcode)
    await db.save_admin_auth(creds["salt"], creds["hash"])
    return {"token": sign_admin_token()}


@router.post("/login", dependencies=[Depends(rate_limit(15, 60_000))])
async def admin_login(body: AdminPasscodeRequest):
    passcode = (body.passcode or "").strip()
    if not passcode or not await verify_passcode(passcode):
        raise HTTPException(status_code=401, detail="Invalid admin passcode.")
    return {"token": sign_admin_token()}


@router.get("/leads", dependencies=[Depends(require_admin)])
async def get_leads(
    page: int = Query(default=1, ge=1),
    pageSize: int = Query(default=25, ge=1, le=100),
    search: Optional[str] = Query(default=None),
    status: Optional[str] = Query(default=None),
    product: Optional[str] = Query(default=None),
    dateRange: Optional[str] = Query(default=None),
):
    return await db.list_leads_paginated(
        page=page,
        page_size=pageSize,
        search=search,
        status=status,
        product_id=product,
        date_range=dateRange,
    )


@router.get("/leads/{lead_id}", dependencies=[Depends(require_admin)])
async def get_lead_detail(lead_id: str):
    lead = await db.get_lead(lead_id)
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found.")
    return {"lead": lead}


@router.get("/leads/{lead_id}/pdf", dependencies=[Depends(require_admin)])
async def download_lead_pdf(lead_id: str):
    lead = await db.get_lead(lead_id)
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found.")
    pdf_bytes = generate_lead_pdf(lead)
    slug = re.sub(r"[^a-zA-Z0-9_-]", "", lead_id) or "report"
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="JAL-GURU-Report-{slug}.pdf"'},
    )


@router.patch("/leads/{lead_id}", dependencies=[Depends(require_admin)])
async def patch_lead(lead_id: str, body: LeadStatusUpdateRequest):
    lead = await db.update_lead_status(lead_id, body.status)
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found.")
    return {"lead": lead}


@router.patch("/leads/{lead_id}/tag", dependencies=[Depends(require_admin)])
async def tag_lead(lead_id: str, body: LeadTagUpdateRequest):
    lead = await db.update_lead_tag(lead_id, body.problemCategory)
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found.")
    return {"lead": lead}


@router.post("/leads/{lead_id}/retranslate", dependencies=[Depends(require_admin)])
async def retranslate_lead(lead_id: str):
    lead = await db.get_query_lead(lead_id)
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found.")
    await process_lead_transcription_and_translation(lead_id)
    updated = await db.get_lead(lead_id)
    return {"lead": updated}


@router.post("/leads/{lead_id}/transcribe-audio", dependencies=[Depends(require_admin)])
async def transcribe_lead_audio(lead_id: str, body: LeadAudioTranscribeRequest):
    lead = await db.get_query_lead(lead_id)
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found.")

    all_media = list(lead.get("mediaFiles") or [])
    for entry in lead.get("expertMessages") or []:
        all_media.extend(entry.get("mediaFiles") or [])

    target = next((m for m in all_media if m.get("publicId") == body.publicId), None)
    if not target:
        raise HTTPException(status_code=404, detail="Audio attachment not found.")
    if target.get("mediaKind") != "audio":
        raise HTTPException(status_code=400, detail="Only audio attachments can be transcribed.")

    result = await transcribe_lead_audio_item(lead_id, body.publicId)
    if not result:
        raise HTTPException(status_code=502, detail="Audio transcription failed.")

    updated = await db.get_lead(lead_id)
    return {"lead": updated}


@router.get("/troubleshooting-chart", dependencies=[Depends(require_admin)])
async def get_troubleshooting_chart():
    return {"items": await db.list_troubleshooting_chart()}


@router.put("/troubleshooting-chart/{chart_id}", dependencies=[Depends(require_admin)])
async def put_troubleshooting_chart(chart_id: str, body: TroubleshootingChartUpsertRequest):
    item = await db.upsert_troubleshooting_chart(chart_id, body.model_dump())
    return {"item": item}


@router.delete("/leads/{lead_id}", dependencies=[Depends(require_admin)])
async def delete_lead(lead_id: str):
    deleted = await db.delete_lead(lead_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Lead not found.")
    return {"ok": True}


@router.get("/kb", dependencies=[Depends(require_admin)])
async def get_admin_kb():
    return {
        "kb": await db.get_kb(published_only=False),
        "versionHistory": await db.get_version_history(),
    }


@router.put("/kb/problem", dependencies=[Depends(require_admin)])
async def put_problem(item: dict[str, Any]):
    if not item.get("id") or not item.get("name", {}).get("en") or not item.get("name", {}).get("hi"):
        raise HTTPException(status_code=400, detail="Problem ID, English name, and Hindi name are required.")
    updated, history = await db.upsert_problem(item)
    return {"problem": updated, "versionHistory": history}


@router.put("/kb/product", dependencies=[Depends(require_admin)])
async def put_product(item: dict[str, Any]):
    if not item.get("id") or not item.get("name"):
        raise HTTPException(status_code=400, detail="Product ID and name are required.")
    updated, history = await db.upsert_product(item)
    return {"product": updated, "versionHistory": history}


@router.put("/kb/comic", dependencies=[Depends(require_admin)])
async def put_comic(item: dict[str, Any]):
    if not item.get("id") or not item.get("title", {}).get("en"):
        raise HTTPException(status_code=400, detail="Comic ID and English title are required.")
    updated, history = await db.upsert_comic(item)
    return {"comic": updated, "versionHistory": history}


@router.put("/kb/question", dependencies=[Depends(require_admin)])
async def put_question(item: dict[str, Any]):
    if not item.get("id") or not item.get("question", {}).get("en"):
        raise HTTPException(status_code=400, detail="Question ID and English question text are required.")
    updated, history = await db.upsert_question(item)
    return {"question": updated, "versionHistory": history}


@router.delete("/kb/question/{question_id}", dependencies=[Depends(require_admin)])
async def delete_question(question_id: str):
    deleted, history = await db.delete_question(question_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Question not found.")
    return {"ok": True, "versionHistory": history}


@router.get("/analytics", dependencies=[Depends(require_admin)])
async def get_analytics():
    state = await db.get_analytics()
    kb_names = await db.get_kb_names()
    total_leads = await db.count_leads()

    total_diagnoses = max(state["completedDiagnoses"], 1)

    top_problems = sorted(
        [
            {
                "id": pid,
                "name": kb_names["problems"].get(pid, pid),
                "count": cnt,
            }
            for pid, cnt in state["problemHits"].items()
        ],
        key=lambda x: x["count"],
        reverse=True,
    )[:6]

    top_products = sorted(
        [
            {
                "id": pid,
                "name": kb_names["products"].get(pid, pid),
                "count": cnt,
            }
            for pid, cnt in state["productHits"].items()
        ],
        key=lambda x: x["count"],
        reverse=True,
    )[:6]

    return {
        "analytics": {
            "totalVisits": state["totalVisits"],
            "completedDiagnoses": state["completedDiagnoses"],
            "totalLeads": total_leads,
            "topProblems": top_problems,
            "topProducts": top_products,
            "conversionRatePct": min(100.0, round((total_leads / total_diagnoses) * 1000) / 10),
        },
        "aiCallsCount": state["aiCallsCount"],
    }


@router.get("/sessions", dependencies=[Depends(require_admin)])
async def get_sessions(
    contactFilter: Optional[str] = Query(default=None),
    limit: int = Query(default=200, ge=1, le=500),
):
    sessions = await db.list_diagnosis_sessions(limit=limit, contact_filter=contactFilter)
    return {"sessions": sessions}


@router.get("/settings", dependencies=[Depends(require_admin)])
async def get_admin_settings():
    notify_email = await db.get_setting("notify_team_email", settings.NOTIFY_TEAM_EMAIL)
    return {"notifyTeamEmail": notify_email}


@router.put("/settings", dependencies=[Depends(require_admin)])
async def update_admin_settings(body: AdminSettingsUpdateRequest):
    email = (body.notifyTeamEmail or "").strip().lower()
    if not email or not re.match(r"^[^\s@]+@[^\s@]+\.[^\s@]+$", email):
        raise HTTPException(status_code=400, detail="Valid notification recipient email is required.")
    await db.set_setting("notify_team_email", email)
    return {"notifyTeamEmail": email}

import json
import re
import time
from datetime import datetime, timezone
from typing import Any, Optional
from fastapi import APIRouter, Depends, HTTPException, Request
from google.genai import types
from ..ai_service import generate_with_fallback, get_ai_client, parse_data_url
from ..db import db
from ..diagnostics import (
    MANDATORY_DISCLAIMER,
    evaluate_safety_warnings,
    run_rule_based_diagnosis,
)
from ..schemas import ChatbotMessageRequest, ChatbotPlantContext, DiagnosisInput, GuidedAnswerValue
from ..security import rate_limit, verify_captcha_token

router = APIRouter(prefix="/api/chatbot", tags=["chatbot"])


def _extract_context_from_message(message: str, ctx: ChatbotPlantContext) -> ChatbotPlantContext:
    """Extract plant type, tank volume (KL), readings, and guided signals from free text."""
    text = (message or "").strip()
    lower = text.lower()
    updated = ctx.model_copy(deep=True)

    # Plant type inference if not yet set
    if not updated.plantType:
        if any(k in lower for k in ("industrial", "etp", "dairy", "pharma", "textile", "sugar", "distillery", "paper", "pulp", "auto")):
            updated.plantType = "industrial_etp"
        elif any(k in lower for k in ("hotel", "resort", "hospital", "mall", "office", "campus", "school", "commercial")):
            updated.plantType = "commercial_stp"
        elif any(k in lower for k in ("grey water", "greywater", "gray water")):
            updated.plantType = "grey_water"
        elif any(k in lower for k in ("domestic", "apartment", "society", "township", "villa", "residential")):
            updated.plantType = "domestic_stp"

    # Tank volume in KL (e.g., "100 kl", "50kl")
    if updated.tankVolumeKL is None:
        m_vol = re.search(r"\b(\d+(?:\.\d+)?)\s*kl\b", lower)
        if m_vol:
            vol = float(m_vol.group(1))
            if 1 <= vol <= 100_000:
                updated.tankVolumeKL = vol

    # Readings extraction (only fill missing fields)
    readings = updated.readings
    if readings.doMgL is None:
        m_do = re.search(r"\b(?:do|dissolved oxygen)\s*(?:is|=|:|<|>)?\s*(\d+(?:\.\d+)?)\b", lower)
        if m_do:
            readings.doMgL = float(m_do.group(1))
    if readings.ph is None:
        m_ph = re.search(r"\bph\s*(?:is|=|:)?\s*(\d+(?:\.\d+)?)\b", lower)
        if m_ph:
            val = float(m_ph.group(1))
            if 0 <= val <= 14:
                readings.ph = val
    if readings.ammoniaMgL is None:
        m_nh3 = re.search(r"\b(?:nh3|nh3-n|ammonia)\s*(?:is|=|:|>)?\s*(\d+(?:\.\d+)?)\b", lower)
        if m_nh3:
            readings.ammoniaMgL = float(m_nh3.group(1))
    if readings.sv30MlL is None:
        m_sv = re.search(r"\bsv30\s*(?:is|=|:|>)?\s*(\d+(?:\.\d+)?)\b", lower)
        if m_sv:
            readings.sv30MlL = float(m_sv.group(1))
    if readings.mlssMgL is None:
        m_mlss = re.search(r"\bmlss\s*(?:is|=|:|<|>)?\s*(\d+(?:\.\d+)?)\b", lower)
        if m_mlss:
            readings.mlssMgL = float(m_mlss.group(1))
    if readings.codMgL is None:
        m_cod = re.search(r"\bcod\s*(?:is|=|:|>)?\s*(\d+(?:\.\d+)?)\b", lower)
        if m_cod:
            readings.codMgL = float(m_cod.group(1))
    if readings.bodMgL is None:
        m_bod = re.search(r"\bbod\s*(?:is|=|:|>)?\s*(\d+(?:\.\d+)?)\b", lower)
        if m_bod:
            readings.bodMgL = float(m_bod.group(1))

    # Map explicit symptom keywords (including Hinglish) into guidedAnswers when matched
    if ("white" in lower or "safed" in lower or "सफेद" in lower) and ("foam" in lower or "jhaag" in lower or "झाग" in lower):
        updated.guidedAnswers["foam_appearance"] = GuidedAnswerValue(optionId="white_frothy")
    elif any(k in lower for k in ("brown foam", "greasy foam", "bhura jhaag", "भूरा झाग", "chipchipa")):
        updated.guidedAnswers["foam_appearance"] = GuidedAnswerValue(optionId="brown_greasy")
    elif any(k in lower for k in ("power outage", "blower trip", "blower off", "blower stopped", "blower band", "bijli")):
        updated.guidedAnswers["aeration_status"] = GuidedAnswerValue(optionId="power_outage_trip")

    if any(k in lower for k in ("badbu", "gandh", "smell", "odor", "odour", "बदबू")):
        if "prob-rotten-egg-smell" not in updated.selectedSymptomIds:
            updated.selectedSymptomIds.append("prob-rotten-egg-smell")
    if any(k in lower for k in ("kala pani", "kaala", "black water", "काला")):
        if "prob-black-tank-water" not in updated.selectedSymptomIds:
            updated.selectedSymptomIds.append("prob-black-tank-water")
    if any(k in lower for k in ("sludge upar", "floating", "tair", "तैर")):
        if "prob-sludge-rising-clarifier" not in updated.selectedSymptomIds:
            updated.selectedSymptomIds.append("prob-sludge-rising-clarifier")

    return updated


def _build_quick_replies(
    ctx: ChatbotPlantContext,
    has_match: bool,
    primary_diag: str,
    lang: str,
) -> list[dict[str, str]]:
    """Return contextual quick-reply chips for the operator."""
    if not ctx.plantType and not has_match:
        return [
            {"label": "Domestic STP" if lang == "en" else "घरेलू STP", "value": "My plant is a Domestic STP"},
            {"label": "Commercial STP" if lang == "en" else "कमर्शियल STP", "value": "My plant is a Commercial STP"},
            {"label": "Industrial ETP" if lang == "en" else "इंडस्ट्रियल ETP", "value": "My plant is an Industrial ETP"},
            {"label": "Grey Water" if lang == "en" else "ग्रे वाटर", "value": "My plant is a Grey Water Reuse system"},
        ]

    if not has_match:
        return [
            {"label": "Foul Odor / H2S" if lang == "en" else "बदबू / सड़े अंडे जैसी गंध", "value": "We have foul rotten-egg H2S odor"},
            {"label": "Excessive Foam" if lang == "en" else "अत्यधिक झाग", "value": "There is excessive foam in the aeration tank"},
            {"label": "Poor Settling / Rising Sludge" if lang == "en" else "स्लज नहीं बैठ रहा", "value": "Sludge is not settling properly in the clarifier"},
            {"label": "High BOD / COD" if lang == "en" else "उच्च BOD / COD", "value": "Outlet BOD and COD are high"},
            {"label": "High Ammonia" if lang == "en" else "उच्च अमोनिया", "value": "Outlet Ammonia (NH3-N) is high"},
            {"label": "New Plant Startup" if lang == "en" else "नया प्लांट स्टार्टअप", "value": "We are commissioning a new plant startup"},
        ]

    replies: list[dict[str, str]] = []
    lower_diag = primary_diag.lower()
    if "foam" in lower_diag or "झाग" in lower_diag:
        if "foam_appearance" not in ctx.guidedAnswers:
            replies.extend([
                {"label": "White & frothy foam" if lang == "en" else "सफेद झाग", "value": "The foam is white and frothy"},
                {"label": "Thick brown greasy foam" if lang == "en" else "भूरा चिपचिपा झाग", "value": "The foam is thick brown and greasy"},
            ])
    if ctx.tankVolumeKL is None:
        replies.append({
            "label": "Calculate dose for 100 KL" if lang == "en" else "100 KL टैंक के लिए डोज़ निकालें",
            "value": "My aeration tank volume is 100 KL, calculate dosing",
        })
    if ctx.readings.doMgL is None or ctx.readings.ph is None:
        replies.append({
            "label": "Share DO & pH readings" if lang == "en" else "DO और pH रीडिंग बताएं",
            "value": "__OPEN_READINGS__",
        })
    replies.append({
        "label": "Connect with Superweld Team" if lang == "en" else "सुपरवेल्ड टीम से जुड़ें",
        "value": "Please connect me with the Superweld technical team",
    })
    return replies[:4]


def _format_rule_reply(rule_report: dict[str, Any], ctx: ChatbotPlantContext, lang: str) -> str:
    """Build a clear, conversational response directly from the deterministic rule engine."""
    lines: list[str] = []
    warnings = rule_report.get("safetyWarnings") or []
    if warnings:
        lines.append("⚠️ **Critical Parameter Alert**" if lang == "en" else "⚠️ **महत्वपूर्ण पैरामीटर चेतावनी**")
        for w in warnings[:2]:
            lines.append(f"- **{w['title'][lang]}**: {w['message'][lang]}")
        lines.append("")

    has_products = len(rule_report.get("recommendedProducts") or []) > 0
    if not has_products:
        if lang == "hi":
            lines.append(
                "नमस्ते! मैं **जलगुरुजी** हूँ। आपकी समस्या को सटीक रूप से समझने के लिए कृपया बताएं:\n"
                "1. आपका प्लांट किस प्रकार का है (Domestic STP, Commercial STP, Industrial ETP, या Grey Water)?\n"
                "2. मुख्य समस्या क्या है (बदबू, झाग, स्लज सेटलिंग, उच्च BOD/COD, अमोनिया, या नया स्टार्टअप)?\n"
                "3. यदि उपलब्ध हो तो टैंक की क्षमता (KL) और DO / pH रीडिंग साझा करें।"
            )
        else:
            lines.append(
                "Namaste! I'm **JalGuruji**, your Superweld wastewater advisor. To give you an accurate troubleshooting plan and product dosing, please share:\n"
                "1. **Plant type** (Domestic STP, Commercial STP, Industrial ETP, or Grey Water)\n"
                "2. **Main issue** (foul odor, foam, poor settling, high BOD/COD, high ammonia, or startup)\n"
                "3. **Tank volume (KL)** and **DO / pH** readings if available."
            )
        return "\n".join(lines)

    lines.append(f"**{rule_report['primaryDiagnosis']}**")
    lines.append(rule_report["whyItHappens"])

    checks = (rule_report.get("checksToday") or [])[:3]
    if checks:
        lines.append("")
        lines.append("**Immediate Checks Today:**" if lang == "en" else "**आज की तुरंत जांच:**")
        for idx, chk in enumerate(checks, 1):
            lines.append(f"{idx}. {chk}")

    products = (rule_report.get("recommendedProducts") or [])[:2]
    if products:
        lines.append("")
        vol_note = (
            f" ({ctx.tankVolumeKL:g} KL)"
            if ctx.tankVolumeKL
            else (" (default 50 KL — share your KL for exact dosing)" if lang == "en" else " (डिफ़ॉल्ट 50 KL — सटीक डोज़ के लिए टैंक क्षमता बताएं)")
        )
        lines.append(
            f"**Recommended Superweld Solutions{vol_note}:**"
            if lang == "en"
            else f"**अनुशंसित सुपरवेल्ड समाधान{vol_note}:**"
        )
        for p in products:
            lines.append(f"- **{p['productName']}** ({p['calculatedDoseRange']}): {p['reason']}")

    return "\n".join(lines)


@router.post("/message", dependencies=[Depends(rate_limit(35, 60_000))])
async def chatbot_message(body: ChatbotMessageRequest, request: Request):
    if not body.message.strip() and not (body.photos or []):
        raise HTTPException(status_code=400, detail="Please enter a message or attach a plant photo.")
    captcha_session_token = await verify_captcha_token(
        body.captchaToken,
        request.client.host if request.client else None,
        session_token=body.captchaSessionToken,
    )

    photos = (body.photos or [])[:5]
    photo_parts: list[Any] = []
    for p in photos:
        parsed = parse_data_url(p.dataUrl)
        if not parsed or not parsed[0].startswith("image/"):
            raise HTTPException(status_code=400, detail="Only JPEG, PNG, or WebP images are supported (max 5 photos).")
        if len(parsed[1]) > 4_200_000:
            raise HTTPException(status_code=400, detail="Each uploaded photo must be under 4 MB.")
        photo_parts.append(types.Part.from_bytes(data=parsed[1], mime_type=parsed[0]))

    kb = await db.get_kb(published_only=True)
    lang = "hi" if body.language == "hi" else "en"
    updated_ctx = _extract_context_from_message(body.message, body.context)

    combined_history_text = " ".join(
        m.get("content", "") for m in (body.history or [])[-6:] if m.get("role") == "user"
    )
    diag_input = DiagnosisInput(
        language=lang,
        preferredLanguage=body.preferredLanguage,
        plantType=updated_ctx.plantType or "commercial_stp",
        industrySector=updated_ctx.industrySector,
        tankVolumeKL=updated_ctx.tankVolumeKL or 50,
        descriptionText=f"{combined_history_text} {body.message}".strip(),
        selectedSymptomIds=updated_ctx.selectedSymptomIds,
        guidedAnswers=updated_ctx.guidedAnswers,
        readings=updated_ctx.readings,
        photos=photos,
    )

    rule_report = run_rule_based_diagnosis(diag_input, kb)
    safety_warnings = evaluate_safety_warnings(updated_ctx.readings)
    has_confident_match = len(rule_report.get("recommendedProducts") or []) > 0
    has_photos = len(photo_parts) > 0
    has_custom_guided_text = any(
        (ans.customText or "").strip() for ans in updated_ctx.guidedAnswers.values()
    )
    needs_translation = bool(body.preferredLanguage and body.preferredLanguage not in ("en", "hi"))

    client = get_ai_client()
    routing_mode = "predefined"
    reply_text = ""

    # Strictly use predefined Rule Engine when user selected default/predefined options
    # (no custom "Other" text, no photos, no translation, and either predefined flow or short confident match)
    use_predefined = (
        not has_photos
        and not has_custom_guided_text
        and not needs_translation
        and (
            body.generateDiagnosis
            or (body.isPredefinedFlow and has_confident_match)
            or (len(body.message.strip().split()) <= 10 and has_confident_match)
        )
    )

    if use_predefined or not client:
        routing_mode = "predefined" if use_predefined else "predefined_fallback"
        reply_text = _format_rule_reply(rule_report, updated_ctx, lang)
    else:
        routing_mode = "ai"
        allowed_products = [
            {
                "name": p["name"],
                "category": p["category"],
                "whatItDoes": p["whatItDoes"][lang],
                "dosing": f"{p['dosingRule']['minPerKL']}-{p['dosingRule']['maxPerKL']} {p['dosingRule']['unit']}/KL",
                "precautions": p["precautions"][lang],
                "url": p.get("datasheetUrl"),
            }
            for p in kb.get("products", [])
            if p.get("published")
        ]
        target_lang = (
            body.preferredLanguage
            if body.preferredLanguage and body.preferredLanguage not in ("en", "hi")
            else ("Hindi (Devanagari)" if lang == "hi" else "English")
        )
        prompt = f"""You are Ask JalGuruji, Superweld Eco Solutions' friendly, expert wastewater plant doctor (STP / ETP / Grey Water).
Respond concisely, practically, and conversationally in {target_lang}.

STRICT RULES:
1. DOMAIN SCOPE: Only help with wastewater treatment (STP, ETP, Grey Water) and Superweld products. If the user asks for off-topic things (like writing Python code, math, or general chat), politely decline and redirect them back to their plant diagnosis—do NOT write code or answer off-topic queries.
2. PHOTO UPLOADS: This chat DOES support photo uploads! If the user asks to upload photos, tell them to tap the image/photo icon on the bottom-left of the chat input box (up to 5 JPEG/PNG/WebP photos).
3. NO FAKE LEAD LOGGING: You cannot save or log contact details yourself. Never claim "we have logged your request" or "received your contact details" when they type a phone number in chat—instead tell them to click "Request Technical Team Callback" below to submit their details with DPDP consent.
4. ONLY recommend Superweld products from the ALLOWED PRODUCTS list below. Never invent products or prescribe unverified chemicals.
5. If any CRITICAL safety warning exists (DO < 1.5 mg/L or pH < 6.5 or > 8.5), warn the operator to fix DO/pH BEFORE dosing bio-cultures.
6. Ask at most 1-2 short clarifying questions if plant type, tank volume (KL), or DO/pH readings are still missing.
7. Keep the reply structured and easy to read on mobile (short bullets, bold product names).

CURRENT PLANT CONTEXT:
{json.dumps(updated_ctx.model_dump())}

SAFETY WARNINGS:
{json.dumps(safety_warnings)}

RULE ENGINE MATCH SUMMARY:
{json.dumps({"primaryDiagnosis": rule_report.get("primaryDiagnosis"), "checksToday": rule_report.get("checksToday"), "recommendedProducts": [{"name": p["productName"], "dose": p["calculatedDoseRange"]} for p in (rule_report.get("recommendedProducts") or [])]})}

ALLOWED PRODUCTS:
{json.dumps(allowed_products)}

RECENT CHAT HISTORY:
{json.dumps((body.history or [])[-8:])}

USER MESSAGE:
{body.message or "Please inspect the attached plant photo(s)."}"""

        try:
            await db.increment_ai_calls()
            model_order = (
                ["gemini-3.8-flash", "gemini-3.5-flash-lite"]
                if photo_parts
                else ["gemini-3.5-flash-lite", "gemini-3.8-flash"]
            )
            resp = await generate_with_fallback(
                client,
                model_order,
                contents=[*photo_parts, prompt] if photo_parts else prompt,
            )
            reply_text = (resp.text or "").strip() or _format_rule_reply(rule_report, updated_ctx, lang)
        except Exception as err:
            print(f"[JALGURU][Chatbot] Gemini fallback to rules due to: {err}")
            routing_mode = "predefined_fallback"
            reply_text = _format_rule_reply(rule_report, updated_ctx, lang)

    session_id = body.sessionId or f"chat-{int(time.time() * 1000):x}"
    report_logged = False
    if has_confident_match or body.generateDiagnosis:
        try:
            already_logged = await db.session_exists(session_id)
            if not already_logged:
                await db.record_diagnosis_analytics(rule_report, updated_ctx.selectedSymptomIds)
            logged_report = dict(rule_report)
            if routing_mode == "ai" and reply_text:
                logged_report["aiReplyText"] = reply_text
            await db.create_diagnosis_session(
                {
                    "id": session_id,
                    "createdAt": datetime.now(timezone.utc).isoformat(),
                    "plantType": updated_ctx.plantType or "commercial_stp",
                    "industrySector": updated_ctx.industrySector,
                    "tankVolumeKL": updated_ctx.tankVolumeKL or 50,
                    "language": lang,
                    "preferredLanguage": body.preferredLanguage,
                    "descriptionText": body.message or "",
                    "voiceTranscript": None,
                    "guidedAnswers": {k: v.model_dump() for k, v in updated_ctx.guidedAnswers.items()},
                    "selectedSymptomIds": updated_ctx.selectedSymptomIds,
                    "readings": updated_ctx.readings.model_dump(),
                    "photoCount": len(photos),
                    "routingMode": f"chatbot_{routing_mode}",
                    "report": logged_report,
                    "hasContactDetails": False,
                    "leadId": None,
                }
            )
            report_logged = True
        except Exception as exc:
            print(f"[JALGURU][Chatbot] Analytics/session log skipped: {exc}")

    quick_replies = _build_quick_replies(
        updated_ctx,
        has_confident_match,
        rule_report.get("primaryDiagnosis", ""),
        lang,
    )

    return {
        "sessionId": session_id,
        "reportLogged": report_logged,
        "routingMode": routing_mode,
        "reply": reply_text,
        "quickReplies": quick_replies,
        "safetyWarnings": safety_warnings,
        "recommendedProducts": (rule_report.get("recommendedProducts") or [])[:3],
        "checksToday": (rule_report.get("checksToday") or [])[:4],
        "fullReport": rule_report if (has_confident_match or body.generateDiagnosis) else None,
        "updatedContext": updated_ctx.model_dump(),
        "shouldEscalateToTeam": bool(rule_report.get("routeToTechnicalTeam"))
        or "connect" in body.message.lower()
        or "team" in body.message.lower(),
        "disclaimer": MANDATORY_DISCLAIMER[lang],
        "captchaSessionToken": captcha_session_token,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@router.post("/feedback", dependencies=[Depends(rate_limit(60, 60_000))])
async def chatbot_feedback(payload: dict[str, Any]):
    session_id = str(payload.get("sessionId") or "")
    message_id = str(payload.get("messageId") or "")
    rating = str(payload.get("rating") or "")
    if rating not in ("up", "down"):
        raise HTTPException(status_code=400, detail="Rating must be 'up' or 'down'.")
    print(f"[JALGURU][ChatbotFeedback] session={session_id} msg={message_id} rating={rating}")
    return {"ok": True}

import base64
import json
import time
from datetime import datetime, timezone
from typing import Any
from fastapi import APIRouter, Depends, HTTPException, Request
from google.genai import types
from ..ai_service import generate_with_fallback, get_ai_client, parse_data_url
from ..db import db
from ..diagnostics import (
    MANDATORY_DISCLAIMER,
    calculate_product_dose,
    evaluate_safety_warnings,
    match_question_bank_solutions,
    run_rule_based_diagnosis,
)
from ..schemas import ChatRequest, DiagnosisInput, TranscribeRequest, TranslateRequest, TtsRequest
from ..security import rate_limit, verify_captcha_token

router = APIRouter(prefix="/api", tags=["diagnose"])


async def _log_diagnosis_session(body: DiagnosisInput, report: dict[str, Any], routing_mode: str) -> str:
    session_id = f"sess-{int(time.time() * 1000):x}"
    try:
        guided_dump = {
            k: v.model_dump() for k, v in (body.guidedAnswers or {}).items()
        }
        await db.create_diagnosis_session(
            {
                "id": session_id,
                "createdAt": datetime.now(timezone.utc).isoformat(),
                "plantType": body.plantType,
                "industrySector": body.industrySector,
                "tankVolumeKL": body.tankVolumeKL,
                "language": body.language,
                "preferredLanguage": body.preferredLanguage,
                "descriptionText": body.descriptionText or "",
                "voiceTranscript": body.voiceTranscript,
                "guidedAnswers": guided_dump,
                "selectedSymptomIds": body.selectedSymptomIds,
                "readings": body.readings.model_dump(),
                "photoCount": len(body.photos or []),
                "routingMode": routing_mode,
                "report": report,
                "hasContactDetails": False,
                "leadId": None,
            }
        )
    except Exception as exc:
        print(f"[JALGURU][SessionLog] Failed to save diagnosis session: {exc}")
    return session_id


@router.post("/diagnose/rules", dependencies=[Depends(rate_limit(40, 60_000))])
async def diagnose_rules(body: DiagnosisInput):
    kb = await db.get_kb(published_only=True)
    report = run_rule_based_diagnosis(body, kb)
    await db.record_diagnosis_analytics(report, body.selectedSymptomIds)
    session_id = await _log_diagnosis_session(body, report, "rules")
    return {"report": report, "sessionId": session_id}


@router.post("/diagnose", dependencies=[Depends(rate_limit(25, 60_000))])
async def diagnose_ai(body: DiagnosisInput, request: Request):
    await verify_captcha_token(body.captchaToken, request.client.host if request.client else None)
    photos = (body.photos or [])[:5]
    parts: list[Any] = []
    for p in photos:
        parsed = parse_data_url(p.dataUrl)
        if not parsed or not parsed[0].startswith("image/"):
            raise HTTPException(status_code=400, detail="Only JPEG, PNG, or WebP images are supported (max 5 photos).")
        if len(parsed[1]) > 4_200_000:
            raise HTTPException(status_code=400, detail="Each uploaded photo must be under 4 MB.")
        parts.append(types.Part.from_bytes(data=parsed[1], mime_type=parsed[0]))

    kb = await db.get_kb(published_only=True)
    rule_report = run_rule_based_diagnosis(body, kb)

    has_photos = len(photos) > 0
    has_custom_text = bool(
        (body.descriptionText or "").strip()
        or (body.voiceTranscript or "").strip()
        or any((ans.customText or "").strip() for ans in (body.guidedAnswers or {}).values())
    )
    needs_translation = bool(body.preferredLanguage and body.preferredLanguage not in ("en", "hi"))
    has_confident_predefined_match = bool(rule_report.get("matchedSolutions")) or (
        not rule_report.get("routeToTechnicalTeam") and len(rule_report.get("recommendedProducts") or []) > 0
    )

    if not has_photos and not has_custom_text and not needs_translation and has_confident_predefined_match:
        print("[JALGURU][Router] Using predefined Question Bank + Rule Engine (no Gemini call needed)")
        await db.record_diagnosis_analytics(rule_report, body.selectedSymptomIds)
        session_id = await _log_diagnosis_session(body, rule_report, "predefined")
        return {"report": rule_report, "routingMode": "predefined", "sessionId": session_id}

    client = get_ai_client()
    if not client:
        print("[JALGURU][Router] GEMINI_API_KEY not configured, returning predefined Rule Engine report")
        await db.record_diagnosis_analytics(rule_report, body.selectedSymptomIds)
        session_id = await _log_diagnosis_session(body, rule_report, "predefined_fallback")
        return {"report": rule_report, "routingMode": "predefined_fallback", "sessionId": session_id}

    reasons = [
        name
        for flag, name in [
            (has_photos, "photos"),
            (has_custom_text, "custom_text"),
            (needs_translation, "translation"),
            (not has_confident_predefined_match, "no_predefined_match"),
        ]
        if flag
    ]
    print(f"[JALGURU][Router] Calling Gemini AI (reasons: {', '.join(reasons)})")

    published_products = kb["products"]
    published_problems = kb["problems"]
    safety_warnings = evaluate_safety_warnings(body.readings)
    lang = "hi" if body.language == "hi" else "en"

    kb_context = {
        "products": [
            {
                "id": p["id"],
                "name": p["name"],
                "category": p["category"],
                "whatItDoes": p["whatItDoes"][lang],
                "applicationAreas": p["applicationAreas"],
            }
            for p in published_products
        ],
        "problems": [
            {
                "id": pr["id"],
                "name": pr["name"][lang],
                "description": pr["description"][lang],
                "recommendedProductIds": [m["productId"] for m in pr.get("mappedProducts", [])],
            }
            for pr in published_problems
        ],
    }

    selected_names = [pr["name"][lang] for pr in published_problems if pr["id"] in body.selectedSymptomIds]
    matched_solutions = match_question_bank_solutions(body, kb.get("questionBank") or [])
    photo_cat_summary = ", ".join(
        f"Photo {i + 1}: {p.category or 'general plant condition'}" for i, p in enumerate(photos)
    )

    if body.preferredLanguage and body.preferredLanguage not in ("en", "hi"):
        lang_instruction = f"{body.preferredLanguage} (keeping technical terms like DO, pH, MLSS, BOD/COD clear)"
    elif lang == "hi":
        lang_instruction = "clear, practical Hindi (Devanagari script with standard engineering terms like DO, pH, MLSS, BOD/COD)"
    else:
        lang_instruction = "clear, practical English accessible to plant operators"

    prompt_text = f"""You are JALGURU, Superweld's senior wastewater biological treatment advisor (STP/ETP Plant Doctor).
Respond strictly in {lang_instruction}.

CRITICAL GROUNDING & HALLUCINATION RULES:
1. You MUST recommend ONLY product IDs from the provided Superweld Knowledge Base below. NEVER invent product names or numerical doses (the server calculates doses from the KB).
2. If the user's issue is unrelated to biological wastewater treatment or information is too sparse to diagnose safely, set "routeToTechnicalTeam" to true, explain why clearly, and leave "recommendedProducts" empty.
3. Interpret English, Hindi, or Hinglish text accurately, and inspect any attached photos (foam texture/color, sludge color, clarifier clarity, effluent appearance).
4. Ask up to 3 concise clarifying questions if key readings (DO, pH, NH3-N, SV30, MLSS) are missing.

SUPERWELD KNOWLEDGE BASE:
{json.dumps(kb_context)}

PLANT & OPERATOR INPUTS:
- Plant Type: {body.plantType}
- Industry Sector: {body.industrySector or 'Not specified'}
- Aeration Tank Volume: {body.tankVolumeKL} KL
- Selected Symptoms: {', '.join(selected_names) or 'None selected'}
- Operator Description / Text: {body.descriptionText or 'None'}
- Voice Transcript: {body.voiceTranscript or 'None'}
- Attached Photo Categories: {photo_cat_summary or 'None'}
- Field Readings: {body.readings.model_dump_json()}
- Matched Technical Q&A Solutions: {json.dumps([{
    'question': m['question'][lang],
    'answer': m['matchedOptionLabel'][lang],
    'solutionSummary': m['solutionSummary'][lang],
    'troubleshootingSteps': m['troubleshootingSteps'][lang],
    'mappedProductIds': m['mappedProductIds'],
} for m in matched_solutions])}
- Mandatory Safety Warnings Detected: {json.dumps([w['title'][lang] for w in safety_warnings])}"""

    parts.append(prompt_text)

    schema = types.Schema(
        type=types.Type.OBJECT,
        properties={
            "primaryDiagnosis": types.Schema(type=types.Type.STRING),
            "likelyCauses": types.Schema(type=types.Type.ARRAY, items=types.Schema(type=types.Type.STRING)),
            "whyItHappens": types.Schema(type=types.Type.STRING),
            "photoObservations": types.Schema(type=types.Type.STRING),
            "recommendedProducts": types.Schema(
                type=types.Type.ARRAY,
                items=types.Schema(
                    type=types.Type.OBJECT,
                    properties={
                        "productId": types.Schema(type=types.Type.STRING),
                        "reason": types.Schema(type=types.Type.STRING),
                    },
                    required=["productId", "reason"],
                ),
            ),
            "checksToday": types.Schema(type=types.Type.ARRAY, items=types.Schema(type=types.Type.STRING)),
            "clarifyingQuestions": types.Schema(type=types.Type.ARRAY, items=types.Schema(type=types.Type.STRING)),
            "routeToTechnicalTeam": types.Schema(type=types.Type.BOOLEAN),
            "routingReason": types.Schema(type=types.Type.STRING),
        },
        required=[
            "primaryDiagnosis",
            "likelyCauses",
            "whyItHappens",
            "recommendedProducts",
            "checksToday",
            "clarifyingQuestions",
            "routeToTechnicalTeam",
        ],
    )

    try:
        await db.increment_ai_calls()
        response = await generate_with_fallback(
            client,
            ["gemini-3.8-flash", "gemini-3.5-flash-lite"],
            contents=parts,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=schema,
                temperature=0.2,
            ),
        )
        parsed = json.loads(response.text or "{}")
    except Exception as err:
        print(f"[JALGURU] Gemini AI diagnosis failed, falling back to rule engine: {err}")
        fallback_report = run_rule_based_diagnosis(body, kb)
        await db.record_diagnosis_analytics(fallback_report, body.selectedSymptomIds)
        session_id = await _log_diagnosis_session(body, fallback_report, "predefined_fallback")
        return {"report": fallback_report, "fallbackReason": str(err), "sessionId": session_id}

    valid_products = []
    seen_ids: set[str] = set()
    for item in parsed.get("recommendedProducts", []):
        pid = item.get("productId")
        kb_prod = next((p for p in published_products if p["id"] == pid), None)
        if kb_prod and pid not in seen_ids:
            seen_ids.add(pid)
            valid_products.append(
                {
                    "productId": kb_prod["id"],
                    "productName": kb_prod["name"],
                    "priority": len(valid_products) + 1,
                    "category": kb_prod["category"],
                    "reason": str(item.get("reason") or kb_prod["whatItDoes"][lang]),
                    "calculatedDoseRange": calculate_product_dose(kb_prod, body.tankVolumeKL),
                    "dosingSchedule": kb_prod["dosingRule"]["scheduleHi" if lang == "hi" else "scheduleEn"],
                    "usageSteps": kb_prod["usageSteps"][lang],
                    "precautions": kb_prod["precautions"][lang],
                    "composition": kb_prod["composition"][lang],
                    "whatItDoes": kb_prod["whatItDoes"][lang],
                    "datasheetUrl": kb_prod.get("datasheetUrl"),
                    "imageUrl": kb_prod.get("imageUrl"),
                }
            )

    report = {
        "id": f"diag-{int(time.time() * 1000)}",
        "createdAt": datetime.now(timezone.utc).isoformat(),
        "source": "ai_grounded",
        "language": lang,
        "primaryDiagnosis": str(parsed.get("primaryDiagnosis") or "Biological Assessment"),
        "likelyCauses": [str(x) for x in parsed.get("likelyCauses", [])],
        "whyItHappens": str(parsed.get("whyItHappens") or ""),
        "photoObservations": str(parsed["photoObservations"]) if parsed.get("photoObservations") else None,
        "safetyWarnings": safety_warnings,
        "recommendedProducts": valid_products[:3],
        "checksToday": [str(x) for x in parsed.get("checksToday", [])],
        "clarifyingQuestions": [str(x) for x in parsed.get("clarifyingQuestions", [])][:3],
        "matchedSolutions": matched_solutions or None,
        "routeToTechnicalTeam": bool(parsed.get("routeToTechnicalTeam"))
        or any(w["severity"] == "critical" for w in safety_warnings)
        or len(valid_products) == 0,
        "routingReason": str(parsed["routingReason"]) if parsed.get("routingReason") else None,
        "disclaimer": MANDATORY_DISCLAIMER[lang],
    }

    await db.record_diagnosis_analytics(report, body.selectedSymptomIds)
    session_id = await _log_diagnosis_session(body, report, "ai")
    return {"report": report, "routingMode": "ai", "sessionId": session_id}


@router.post("/chat", dependencies=[Depends(rate_limit(30, 60_000))])
async def chat_followup(body: ChatRequest):
    if not body.message.strip() or not body.report:
        raise HTTPException(status_code=400, detail="Message and diagnosis report context are required.")
    client = get_ai_client()
    if not client:
        raise HTTPException(status_code=503, detail="GEMINI_API_KEY is not configured in server secrets.")

    kb = await db.get_kb(published_only=True)
    lang = "hi" if body.language == "hi" else "en"
    allowed_names = ", ".join(p["name"] for p in kb["products"])
    prompt = f"""You are JALGURU, Superweld's wastewater plant doctor. Answer the operator's follow-up question concisely and practically in {"Hindi (Devanagari)" if lang == "hi" else "English"}.
STRICT RULE: Only reference Superweld products from this list ({allowed_names}). Do not invent products or prescribe unverified chemicals. Remind the operator to confirm final dosing with the Superweld technical team.

CURRENT DIAGNOSIS REPORT:
{json.dumps(body.report)}

CHAT HISTORY:
{json.dumps(body.history[-6:])}

OPERATOR QUESTION:
{body.message}"""

    try:
        await db.increment_ai_calls()
        resp = await generate_with_fallback(
            client,
            ["gemini-3.8-flash", "gemini-3.5-flash-lite"],
            contents=prompt,
        )
        return {"reply": (resp.text or "").strip()}
    except Exception as err:
        raise HTTPException(status_code=502, detail=str(err))


@router.post("/transcribe", dependencies=[Depends(rate_limit(20, 60_000))])
async def transcribe_audio(body: TranscribeRequest):
    if not body.audioDataUrl:
        raise HTTPException(status_code=400, detail="Audio recording data is required.")
    client = get_ai_client()
    if not client:
        raise HTTPException(status_code=503, detail="GEMINI_API_KEY is required for server-side voice transcription.")

    parsed = parse_data_url(body.audioDataUrl)
    if not parsed or not parsed[0].startswith("audio/"):
        raise HTTPException(status_code=400, detail="Invalid audio format.")

    hint = body.preferredLanguage or ("Hindi / Hinglish" if body.language == "hi" else "English / Hinglish")
    try:
        await db.increment_ai_calls()
        resp = await generate_with_fallback(
            client,
            ["gemini-3.8-flash", "gemini-3.5-flash-lite"],
            contents=[
                types.Part.from_bytes(data=parsed[1], mime_type=parsed[0]),
                f"Transcribe this wastewater treatment plant operator's voice note accurately. Language hint: {hint}. Return only the clean transcript text.",
            ],
        )
        return {"transcript": (resp.text or "").strip()}
    except Exception as err:
        raise HTTPException(status_code=502, detail=str(err))


@router.post("/translate", dependencies=[Depends(rate_limit(30, 60_000))])
async def translate_text(body: TranslateRequest):
    if not body.text.strip() or not body.targetLanguage.strip():
        raise HTTPException(status_code=400, detail="Text and targetLanguage are required.")
    client = get_ai_client()
    if not client:
        raise HTTPException(status_code=503, detail="GEMINI_API_KEY is required for live translation.")

    clipped = body.text.strip()[:4000]
    try:
        await db.increment_ai_calls()
        resp = await generate_with_fallback(
            client,
            ["gemini-3.8-flash", "gemini-3.5-flash-lite"],
            contents=(
                f"Translate the following wastewater treatment plant text into {body.targetLanguage}. "
                "Preserve technical terms (DO, pH, MLSS, BOD, COD, KL, STP, ETP) and Superweld product names accurately. "
                f"Return only the translated text without commentary.\n\n{clipped}"
            ),
        )
        return {"translatedText": (resp.text or "").strip()}
    except Exception as err:
        raise HTTPException(status_code=502, detail=str(err))


@router.post("/tts", dependencies=[Depends(rate_limit(20, 60_000))])
async def text_to_speech(body: TtsRequest):
    if not body.text.strip():
        raise HTTPException(status_code=400, detail="Text is required for audio synthesis.")
    client = get_ai_client()
    if not client:
        raise HTTPException(status_code=503, detail="GEMINI_API_KEY is not configured for Gemini TTS.")

    clipped = body.text.strip()[:1400]
    try:
        await db.increment_ai_calls()
        resp = await client.aio.models.generate_content(
            model="gemini-2.5-flash-preview-tts",
            contents=clipped,
            config=types.GenerateContentConfig(
                response_modalities=["AUDIO"],
                speech_config=types.SpeechConfig(
                    voice_config=types.VoiceConfig(
                        prebuilt_voice_config=types.PrebuiltVoiceConfig(voice_name="Kore")
                    )
                ),
            ),
        )
        candidates = resp.candidates or []
        parts = candidates[0].content.parts if candidates and candidates[0].content else []
        inline = next((p.inline_data for p in parts if getattr(p, "inline_data", None)), None)
        if not inline or not inline.data:
            raise HTTPException(status_code=502, detail="No audio returned by TTS model.")
        b64 = inline.data if isinstance(inline.data, str) else base64.b64encode(inline.data).decode("ascii")
        return {"audioBase64": b64, "mimeType": inline.mime_type or "audio/wav"}
    except HTTPException:
        raise
    except Exception as err:
        raise HTTPException(status_code=502, detail=str(err))

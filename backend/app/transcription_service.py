import json
import re
from typing import Any, Optional
import httpx
from google.genai import types
from .ai_service import generate_with_fallback, get_ai_client
from .db import db

MAX_AUDIO_DOWNLOAD_BYTES = 20 * 1024 * 1024  # 20 MB cap for audio stream download


def cloudinary_audio_url(media: dict[str, Any]) -> str:
    """Return a lightweight audio URL for Cloudinary video/audio assets."""
    url = str(media.get("secureUrl") or "").strip()
    if not url:
        return ""
    if media.get("mediaKind") == "video" and "/video/upload/" in url:
        mp3_url = url.replace("/video/upload/", "/video/upload/f_mp3,q_auto/", 1)
        return re.sub(r"\.[a-zA-Z0-9]+(\?.*)?$", ".mp3\\1", mp3_url)
    return url


async def translate_text_to_english(text: str) -> Optional[dict[str, str]]:
    """Detect language and translate operator text to English while preserving technical terms."""
    clean = (text or "").strip()
    if not clean:
        return None
    client = get_ai_client()
    if not client:
        return None

    schema = types.Schema(
        type=types.Type.OBJECT,
        properties={
            "detectedLanguage": types.Schema(type=types.Type.STRING),
            "englishTranslation": types.Schema(type=types.Type.STRING),
        },
        required=["detectedLanguage", "englishTranslation"],
    )
    prompt = (
        "Detect the language of this wastewater treatment plant operator message and translate it to clear English. "
        "Preserve technical terms (SV30, MLSS, DO, pH, BOD, COD, TSS, STP, ETP, KLD). "
        "If it is already in English, set detectedLanguage to 'English' and return the cleaned English text.\n\n"
        f"{clean[:4000]}"
    )
    try:
        await db.increment_ai_calls()
        resp = await generate_with_fallback(
            client,
            ["gemini-3.5-flash-lite", "gemini-3.8-flash"],
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=schema,
                temperature=0.1,
            ),
        )
        parsed = json.loads(resp.text or "{}")
        return {
            "detectedLanguage": str(parsed.get("detectedLanguage") or "Unknown"),
            "englishTranslation": str(parsed.get("englishTranslation") or clean),
        }
    except Exception as exc:
        print(f"[JALGURU][Translate] Text translation failed: {exc}")
        return None


async def transcribe_and_translate_media(media: dict[str, Any]) -> Optional[dict[str, str]]:
    """Download audio (or audio track of video) and transcribe + translate to English."""
    if media.get("mediaKind") not in ("audio", "video"):
        return None
    client = get_ai_client()
    if not client:
        return None

    audio_url = cloudinary_audio_url(media)
    if not audio_url:
        return None

    try:
        async with httpx.AsyncClient(timeout=25.0) as http_client:
            resp = await http_client.get(audio_url)
            resp.raise_for_status()
            audio_bytes = resp.content
            mime_type = resp.headers.get("content-type", "audio/mp3").split(";")[0].strip()
            if not mime_type.startswith(("audio/", "video/")):
                mime_type = "audio/mp3"
    except Exception as exc:
        print(f"[JALGURU][Transcribe] Failed to download media {audio_url}: {exc}")
        return None

    if not audio_bytes or len(audio_bytes) > MAX_AUDIO_DOWNLOAD_BYTES:
        print("[JALGURU][Transcribe] Audio stream empty or exceeds 20 MB limit")
        return None

    schema = types.Schema(
        type=types.Type.OBJECT,
        properties={
            "detectedLanguage": types.Schema(type=types.Type.STRING),
            "originalTranscript": types.Schema(type=types.Type.STRING),
            "englishTranslation": types.Schema(type=types.Type.STRING),
        },
        required=["detectedLanguage", "originalTranscript", "englishTranslation"],
    )
    prompt = (
        "Listen to this wastewater treatment plant operator's audio/video clip. "
        "1. Detect the spoken language (e.g., Hindi, English, Arabic, Tamil, Swahili, Hinglish). "
        "2. Transcribe accurately in the original spoken language/script. "
        "3. Translate the transcript into clear English, preserving wastewater terms (SV30, MLSS, DO, pH, BOD, COD, STP, ETP). "
        "If there is only background noise and no speech, return empty strings for originalTranscript and englishTranslation."
    )
    try:
        await db.increment_ai_calls()
        ai_resp = await generate_with_fallback(
            client,
            ["gemini-3.8-flash", "gemini-3.5-flash-lite"],
            contents=[
                types.Part.from_bytes(data=audio_bytes, mime_type=mime_type),
                prompt,
            ],
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=schema,
                temperature=0.1,
            ),
        )
        parsed = json.loads(ai_resp.text or "{}")
        return {
            "detectedLanguage": str(parsed.get("detectedLanguage") or "Unknown"),
            "originalTranscript": str(parsed.get("originalTranscript") or "").strip(),
            "englishTranslation": str(parsed.get("englishTranslation") or "").strip(),
        }
    except Exception as exc:
        print(f"[JALGURU][Transcribe] Gemini transcription failed: {exc}")
        return None


async def process_lead_transcription_and_translation(lead_id: str) -> None:
    """Background job: transcribe audio/video and translate text for a Query Tool lead."""
    lead = await db.get_query_lead(lead_id)
    if not lead:
        return

    detected_langs: list[str] = []
    english_parts: list[str] = []

    original_text = str(lead.get("originalText") or "").strip()
    if original_text:
        text_res = await translate_text_to_english(original_text)
        if text_res:
            detected_langs.append(text_res["detectedLanguage"])
            english_parts.append(text_res["englishTranslation"])

    updated_media: list[dict[str, Any]] = []
    for item in lead.get("mediaFiles") or []:
        next_item = dict(item)
        if item.get("mediaKind") in ("audio", "video"):
            media_res = await transcribe_and_translate_media(item)
            if media_res:
                next_item["detectedLanguage"] = media_res["detectedLanguage"]
                next_item["originalTranscript"] = media_res["originalTranscript"]
                next_item["englishTranslation"] = media_res["englishTranslation"]
                if media_res["detectedLanguage"] and media_res["detectedLanguage"] != "Unknown":
                    detected_langs.append(media_res["detectedLanguage"])
                if media_res["englishTranslation"]:
                    label = "Audio" if item.get("mediaKind") == "audio" else "Video"
                    english_parts.append(f"[{label}]: {media_res['englishTranslation']}")
        updated_media.append(next_item)

    detected_language = ", ".join(dict.fromkeys(l for l in detected_langs if l)) or None
    translated_text = "\n".join(p for p in english_parts if p).strip() or None
    await db.update_query_lead_translation(lead_id, detected_language, translated_text, updated_media)


async def process_expert_message_translation(lead_id: str, entry_id: str) -> None:
    """Background job: transcribe/translate an 'Ask an expert' follow-up message."""
    lead = await db.get_query_lead(lead_id)
    if not lead:
        return
    entry = next((m for m in (lead.get("expertMessages") or []) if m.get("id") == entry_id), None)
    if not entry:
        return

    detected_langs: list[str] = []
    english_parts: list[str] = []
    msg_text = str(entry.get("message") or "").strip()
    if msg_text:
        text_res = await translate_text_to_english(msg_text)
        if text_res:
            detected_langs.append(text_res["detectedLanguage"])
            english_parts.append(text_res["englishTranslation"])

    updated_media: list[dict[str, Any]] = []
    for item in entry.get("mediaFiles") or []:
        next_item = dict(item)
        if item.get("mediaKind") in ("audio", "video"):
            media_res = await transcribe_and_translate_media(item)
            if media_res:
                next_item["detectedLanguage"] = media_res["detectedLanguage"]
                next_item["originalTranscript"] = media_res["originalTranscript"]
                next_item["englishTranslation"] = media_res["englishTranslation"]
                if media_res["detectedLanguage"] and media_res["detectedLanguage"] != "Unknown":
                    detected_langs.append(media_res["detectedLanguage"])
                if media_res["englishTranslation"]:
                    english_parts.append(media_res["englishTranslation"])
        updated_media.append(next_item)

    detected_language = ", ".join(dict.fromkeys(l for l in detected_langs if l)) or None
    translated_text = "\n".join(p for p in english_parts if p).strip() or None
    await db.update_expert_message_translation(lead_id, entry_id, detected_language, translated_text, updated_media)

import json
from typing import Any, Optional
import httpx
from google.genai import types
from .ai_service import generate_with_fallback, get_ai_client
from .db import db

MAX_AUDIO_DOWNLOAD_BYTES = 20 * 1024 * 1024  # 20 MB cap for audio stream download


def cloudinary_audio_url(media: dict[str, Any]) -> str:
    """Return the audio URL for Cloudinary audio assets."""
    return str(media.get("secureUrl") or "").strip()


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
    """Download audio and transcribe + translate to English."""
    if media.get("mediaKind") != "audio":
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
    """Background job: translate written text for a Query Tool lead (media is transcribed on demand)."""
    lead = await db.get_query_lead(lead_id)
    if not lead:
        return

    original_text = str(lead.get("originalText") or "").strip()
    if not original_text:
        return

    text_res = await translate_text_to_english(original_text)
    if not text_res:
        return

    detected_language = text_res["detectedLanguage"] or None
    translated_text = text_res["englishTranslation"].strip() or None
    await db.update_query_lead_translation(
        lead_id,
        detected_language,
        translated_text,
        list(lead.get("mediaFiles") or []),
    )


async def transcribe_lead_audio_item(lead_id: str, public_id: str) -> Optional[dict[str, Any]]:
    """On-demand job: transcribe and translate a single audio attachment on a lead or follow-up message."""
    lead = await db.get_query_lead(lead_id)
    if not lead:
        return None

    media_files = list(lead.get("mediaFiles") or [])
    for idx, item in enumerate(media_files):
        if item.get("publicId") == public_id:
            if item.get("mediaKind") != "audio":
                return None
            media_res = await transcribe_and_translate_media(item)
            if not media_res:
                return None
            next_item = {
                **item,
                "detectedLanguage": media_res["detectedLanguage"],
                "originalTranscript": media_res["originalTranscript"],
                "englishTranslation": media_res["englishTranslation"],
            }
            media_files[idx] = next_item
            await db.update_query_lead_translation(lead_id, None, None, media_files)
            return next_item

    for entry in lead.get("expertMessages") or []:
        entry_media = list(entry.get("mediaFiles") or [])
        for idx, item in enumerate(entry_media):
            if item.get("publicId") == public_id:
                if item.get("mediaKind") != "audio":
                    return None
                media_res = await transcribe_and_translate_media(item)
                if not media_res:
                    return None
                next_item = {
                    **item,
                    "detectedLanguage": media_res["detectedLanguage"],
                    "originalTranscript": media_res["originalTranscript"],
                    "englishTranslation": media_res["englishTranslation"],
                }
                entry_media[idx] = next_item
                await db.update_expert_message_translation(
                    lead_id,
                    str(entry.get("id") or ""),
                    entry.get("detectedLanguage"),
                    entry.get("translatedText"),
                    entry_media,
                )
                return next_item

    return None


async def process_expert_message_translation(lead_id: str, entry_id: str) -> None:
    """Background job: translate written text for an 'Ask an expert' follow-up message."""
    lead = await db.get_query_lead(lead_id)
    if not lead:
        return
    entry = next((m for m in (lead.get("expertMessages") or []) if m.get("id") == entry_id), None)
    if not entry:
        return

    msg_text = str(entry.get("message") or "").strip()
    if not msg_text:
        return

    text_res = await translate_text_to_english(msg_text)
    if not text_res:
        return

    detected_language = text_res["detectedLanguage"] or None
    translated_text = text_res["englishTranslation"].strip() or None
    await db.update_expert_message_translation(
        lead_id,
        entry_id,
        detected_language,
        translated_text,
        list(entry.get("mediaFiles") or []),
    )

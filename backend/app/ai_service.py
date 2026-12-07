import base64
import re
from typing import Any, Optional
from google import genai
from google.genai import types
from .config import settings


def get_ai_client() -> Optional[genai.Client]:
    api_key = settings.GEMINI_API_KEY
    if not api_key or api_key == "MY_GEMINI_API_KEY":
        return None
    return genai.Client(api_key=api_key)


def parse_data_url(data_url: str) -> Optional[tuple[str, bytes]]:
    m = re.match(r"^data:([^;,]+)(?:;[^,]+)*;base64,(.+)$", data_url or "")
    if not m:
        return None
    mime_type, b64_data = m.group(1), m.group(2)
    try:
        return mime_type, base64.b64decode(b64_data)
    except Exception:
        return None


async def generate_with_fallback(
    client: genai.Client,
    models: list[str],
    contents: Any,
    config: Optional[types.GenerateContentConfig] = None,
):
    last_err: Optional[Exception] = None
    for model in models:
        try:
            print(f"[JALGURU][Gemini] Calling model: {model}")
            res = await client.aio.models.generate_content(
                model=model,
                contents=contents,
                config=config,
            )
            print(f"[JALGURU][Gemini] Success with model: {model}")
            return res
        except Exception as err:
            last_err = err
            msg = str(err)
            print(f"[JALGURU][Gemini] Model {model} failed: {msg}")
            retryable = any(
                code in msg
                for code in ('"code":503', '"code":429', '"code":404', "UNAVAILABLE", "RESOURCE_EXHAUSTED", "NOT_FOUND")
            )
            if not retryable:
                raise
    if last_err:
        raise last_err
    raise RuntimeError("No Gemini models succeeded.")

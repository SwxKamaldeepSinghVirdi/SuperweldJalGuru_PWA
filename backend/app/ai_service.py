import asyncio
import base64
import re
from typing import Any, Optional
from google import genai
from google.genai import types
from .config import settings

_REQUEST_TIMEOUT_MS = 15_000
_REQUEST_TIMEOUT_S = 16.0


def get_ai_client() -> Optional[genai.Client]:
    api_key = settings.GEMINI_API_KEY
    if not api_key or api_key == "MY_GEMINI_API_KEY":
        return None
    return genai.Client(
        api_key=api_key,
        http_options=types.HttpOptions(timeout=_REQUEST_TIMEOUT_MS),
    )


def parse_data_url(data_url: str) -> Optional[tuple[str, bytes]]:
    m = re.match(r"^data:([^;,]+)(?:;[^,]+)*;base64,(.+)$", data_url or "")
    if not m:
        return None
    mime_type, b64_data = m.group(1), m.group(2)
    try:
        return mime_type, base64.b64decode(b64_data)
    except Exception:
        return None


def _with_minimal_thinking(config: Optional[types.GenerateContentConfig]) -> types.GenerateContentConfig:
    minimal = types.ThinkingConfig(thinking_level=types.ThinkingLevel.MINIMAL)
    if config is None:
        return types.GenerateContentConfig(thinking_config=minimal)
    if config.thinking_config is None:
        return config.model_copy(update={"thinking_config": minimal})
    return config


async def generate_with_fallback(
    client: genai.Client,
    models: list[str],
    contents: Any,
    config: Optional[types.GenerateContentConfig] = None,
):
    last_err: Optional[Exception] = None
    effective_config = _with_minimal_thinking(config)
    for model in models:
        try:
            print(f"[JALGURU][Gemini] Calling model: {model}")
            res = await asyncio.wait_for(
                client.aio.models.generate_content(
                    model=model,
                    contents=contents,
                    config=effective_config,
                ),
                timeout=_REQUEST_TIMEOUT_S,
            )
            print(f"[JALGURU][Gemini] Success with model: {model}")
            return res
        except Exception as err:
            msg = str(err)
            # Some models may reject thinking_config; retry once without it.
            if effective_config is not config and "thinking" in msg.lower() and (
                "INVALID_ARGUMENT" in msg or '"code":400' in msg or "400" in msg
            ):
                try:
                    res = await asyncio.wait_for(
                        client.aio.models.generate_content(
                            model=model,
                            contents=contents,
                            config=config,
                        ),
                        timeout=_REQUEST_TIMEOUT_S,
                    )
                    print(f"[JALGURU][Gemini] Success with model: {model}")
                    return res
                except Exception as retry_err:
                    err = retry_err
                    msg = str(retry_err)

            last_err = err
            print(f"[JALGURU][Gemini] Model {model} failed: {msg}")
            retryable = isinstance(err, (TimeoutError, asyncio.TimeoutError)) or any(
                code in msg
                for code in (
                    '"code":503',
                    '"code":429',
                    '"code":404',
                    "UNAVAILABLE",
                    "RESOURCE_EXHAUSTED",
                    "NOT_FOUND",
                    "DEADLINE_EXCEEDED",
                )
            ) or "timed out" in msg.lower() or "timeout" in msg.lower()
            if not retryable:
                raise
    if last_err:
        raise last_err
    raise RuntimeError("No Gemini models succeeded.")

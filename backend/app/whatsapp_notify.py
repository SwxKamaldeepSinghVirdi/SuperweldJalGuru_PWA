from typing import Any
import httpx
from .config import settings


def is_whatsapp_configured() -> bool:
    return bool(settings.WHATSAPP_WEBHOOK_URL and settings.NOTIFY_TEAM_WHATSAPP)


async def send_whatsapp_team_alert(
    lead: dict[str, Any],
    lead_url: str,
    is_expert_request: bool = False,
) -> dict[str, Any]:
    """Send an instant WhatsApp alert via configured webhook/API. Never blocks lead creation."""
    if not is_whatsapp_configured():
        return {
            "whatsappDispatched": False,
            "whatsappError": "WhatsApp webhook is not configured.",
            "whatsappRecipient": settings.NOTIFY_TEAM_WHATSAPP or "",
        }

    prefix = "PRIORITY EXPERT CALL REQUESTED" if is_expert_request else "New Wastewater Query Lead"
    plant_type = str(lead.get("plantType") or "not_sure").upper().replace("_", " ")
    problem = str(lead.get("problemCategory") or "Not specified")
    phone = str(lead.get("phone") or "N/A")
    loc_parts = [p for p in (lead.get("ipCity"), lead.get("ipCountry")) if p]
    geo = ", ".join(loc_parts) if loc_parts else "Unknown location"
    text_preview = str(lead.get("originalText") or "").strip()[:240] or "(Media only)"
    media_count = len(lead.get("mediaFiles") or [])

    message_text = (
        f"*{prefix}*\n"
        f"Lead ID: {lead.get('id')}\n"
        f"Phone/WhatsApp: {phone}\n"
        f"Plant: {plant_type} | Problem: {problem}\n"
        f"Location (IP): {geo}\n"
        f"Media files: {media_count}\n"
        f"Note: {text_preview}\n"
        f"Open Lead: {lead_url}"
    )

    headers = {"Content-Type": "application/json"}
    if settings.WHATSAPP_API_TOKEN:
        headers["Authorization"] = f"Bearer {settings.WHATSAPP_API_TOKEN}"

    payload = {
        "to": settings.NOTIFY_TEAM_WHATSAPP,
        "leadId": lead.get("id"),
        "priority": is_expert_request,
        "message": message_text,
        "leadUrl": lead_url,
    }

    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.post(settings.WHATSAPP_WEBHOOK_URL, json=payload, headers=headers)
            resp.raise_for_status()
        return {
            "whatsappDispatched": True,
            "whatsappError": None,
            "whatsappRecipient": settings.NOTIFY_TEAM_WHATSAPP,
        }
    except Exception as exc:
        print(f"[JALGURU][WhatsApp] Failed to send alert: {exc}")
        return {
            "whatsappDispatched": False,
            "whatsappError": str(exc),
            "whatsappRecipient": settings.NOTIFY_TEAM_WHATSAPP,
        }

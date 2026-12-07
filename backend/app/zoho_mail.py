import base64
import html
import re
import time
from typing import Any, Optional
import httpx
from .config import ROOT_DIR, settings
from .pdf_report import generate_lead_pdf

_token_cache: dict[str, Any] = {"access_token": "", "expires_at": 0.0}


def is_zoho_configured() -> bool:
    return all(
        [
            settings.ZOHO_CLIENT_ID,
            settings.ZOHO_CLIENT_SECRET,
            settings.ZOHO_REFRESH_TOKEN,
            settings.ZOHO_ACCOUNT_ID,
            settings.ZOHO_FROM_ADDRESS,
        ]
    )


def _zoho_region() -> str:
    region = (settings.ZOHO_DOMAIN_REGION or "in").strip().lstrip(".")
    return region or "in"


async def _get_access_token(client: httpx.AsyncClient) -> str:
    now = time.time()
    if _token_cache["access_token"] and _token_cache["expires_at"] > now + 60:
        return str(_token_cache["access_token"])

    region = _zoho_region()
    token_url = f"https://accounts.zoho.{region}/oauth/v2/token"
    resp = await client.post(
        token_url,
        data={
            "refresh_token": settings.ZOHO_REFRESH_TOKEN,
            "client_id": settings.ZOHO_CLIENT_ID,
            "client_secret": settings.ZOHO_CLIENT_SECRET,
            "grant_type": "refresh_token",
        },
        timeout=15.0,
    )
    resp.raise_for_status()
    payload = resp.json()
    access_token = payload.get("access_token")
    if not access_token:
        raise RuntimeError(f"Zoho OAuth token response missing access_token: {payload}")

    expires_in = float(payload.get("expires_in", 3600))
    _token_cache["access_token"] = access_token
    _token_cache["expires_at"] = now + expires_in
    return str(access_token)


_PLANT_LABELS = {
    "domestic_stp": "Domestic STP",
    "commercial_stp": "Commercial STP",
    "industrial_etp": "Industrial ETP",
    "biogas_digester": "Biogas Digester",
}

_READING_LABELS = {
    "ph": "pH",
    "doMgL": "DO (mg/L)",
    "mlssMgL": "MLSS (mg/L)",
    "temperatureC": "Temp (°C)",
    "codMgL": "COD (mg/L)",
    "bodMgL": "BOD (mg/L)",
    "ammoniaMgL": "Ammonia (mg/L)",
    "sv30MlL": "SV30 (mL/L)",
}


def _esc(val: Any, fallback: str = "-") -> str:
    text = str(val).strip() if val is not None else ""
    return html.escape(text or fallback)


_DEFAULT_EMAIL_LOGO_URL = "https://drive.google.com/uc?export=view&id=1quXm5QhRkZxd11aB3sEB9fMB5gMteaQS"


def _get_email_logo_src() -> str:
    return _DEFAULT_EMAIL_LOGO_URL


def _build_email_logo_html() -> str:
    src = _get_email_logo_src()
    if src:
        return (
            f'<img src="{_esc(src, "")}" alt="Superweld Eco-Solutions" width="185" '
            f'style="display:block;max-width:185px;width:100%;height:auto;border:0;" />'
        )
    return (
        '<div style="font-size:22px;font-weight:800;letter-spacing:0.04em;line-height:1.1;">'
        '<span style="color:#3f3f46;">SUPER</span><span style="color:#15803d;">WELD</span>'
        '</div>'
        '<div style="font-size:12px;font-style:italic;font-weight:600;color:#15803d;letter-spacing:0.06em;margin-top:2px;">'
        'Eco-Solutions'
        '</div>'
    )


def _format_plant_type(plant_type: Any) -> str:
    raw = str(plant_type or "").strip()
    if raw in _PLANT_LABELS:
        return _PLANT_LABELS[raw]
    return raw.replace("_", " ").title() if raw else "Plant"


def _whatsapp_href(phone: Any) -> str:
    digits = re.sub(r"\D", "", str(phone or ""))
    if len(digits) == 10:
        digits = f"91{digits}"
    return f"https://wa.me/{digits}" if len(digits) >= 10 else ""


def _build_products_html(products: list[dict[str, Any]]) -> str:
    if not products:
        return (
            '<div style="padding:12px 14px;background:#f8fafc;border:1px solid #e2e8f0;'
            'border-radius:8px;color:#64748b;font-size:13px;">No specific products mapped.</div>'
        )
    items = []
    for p in products:
        name = _esc(p.get("productName") or p.get("name"), "Superweld Product")
        dose = p.get("calculatedDoseRange") or p.get("dosageSummary")
        dose_html = (
            f'<div style="margin-top:3px;font-size:12px;color:#0369a1;font-weight:600;">{_esc(dose)}</div>'
            if dose
            else ""
        )
        items.append(
            f'<div style="padding:10px 14px;background:#f0fdf4;border:1px solid #bbf7d0;'
            f'border-left:4px solid #15803d;border-radius:8px;margin-bottom:8px;">'
            f'<div style="font-size:14px;font-weight:700;color:#0f172a;">{name}</div>'
            f'{dose_html}'
            f"</div>"
        )
    return "".join(items)


def _build_warnings_html(warnings: list[dict[str, Any]]) -> str:
    if not warnings:
        return ""
    rows = []
    for w in warnings:
        title = (w.get("title") or {}).get("en") if isinstance(w.get("title"), dict) else w.get("title")
        label = _esc(title or w.get("code") or w.get("id"), "Safety Warning")
        rows.append(f'<li style="margin:4px 0;color:#991b1b;font-size:13px;">{label}</li>')
    return (
        '<div style="margin-top:18px;padding:14px 16px;background:#fef2f2;border:1px solid #fecaca;'
        'border-left:4px solid #dc2626;border-radius:8px;">'
        '<div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:#b91c1c;">'
        'Safety Warnings</div>'
        f'<ul style="margin:8px 0 0 18px;padding:0;">{"".join(rows)}</ul>'
        "</div>"
    )


def _build_readings_html(readings: dict[str, Any]) -> str:
    cards = []
    for k, v in readings.items():
        if v is None or str(v).strip() == "":
            continue
        label = _esc(_READING_LABELS.get(k, k))
        cards.append(
            f'<div class="reading-card" style="display:inline-block;vertical-align:top;min-width:110px;'
            f'margin:0 8px 8px 0;padding:8px 12px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;box-sizing:border-box;">'
            f'<div style="font-size:11px;color:#64748b;text-transform:uppercase;letter-spacing:0.04em;">{label}</div>'
            f'<div style="font-size:14px;font-weight:700;color:#0f172a;margin-top:2px;">{_esc(v)}</div>'
            f"</div>"
        )
    if not cards:
        return '<div style="font-size:13px;color:#64748b;">Field readings not provided.</div>'
    return f'<div style="font-size:0;">{"".join(cards)}</div>'


def build_lead_email_html(lead: dict[str, Any]) -> str:
    report = lead.get("report") or {}
    readings = lead.get("readings") or {}
    products = report.get("recommendedProducts") or []
    warnings = report.get("safetyWarnings") or []

    created_at = _esc(lead.get("createdAt"))
    name = _esc(lead.get("name"), "Plant Operator")
    company = _esc(lead.get("company"), "Not specified")
    city = _esc(lead.get("city"), "Not specified")
    raw_phone = str(lead.get("phone") or "").strip()
    raw_email = str(lead.get("email") or "").strip()
    plant_label = _esc(_format_plant_type(lead.get("plantType")))
    tank_kl = _esc(lead.get("tankVolumeKL"), "-")
    diagnosis = _esc(
        report.get("primaryDiagnosis")
        or report.get("summary")
        or report.get("headline")
        or "Diagnosis report attached."
    )
    description = _esc(lead.get("descriptionText"), "No description provided.")
    transcript = str(lead.get("voiceTranscript") or "").strip()

    phone_html = (
        f'<a href="tel:{_esc(raw_phone)}" style="color:#0369a1;text-decoration:none;font-weight:600;word-break:break-word;overflow-wrap:anywhere;">{_esc(raw_phone)}</a>'
        if raw_phone
        else '<span style="color:#94a3b8;">-</span>'
    )
    email_html = (
        f'<a href="mailto:{_esc(raw_email)}" style="color:#0369a1;text-decoration:none;font-weight:600;word-break:break-word;overflow-wrap:anywhere;">{_esc(raw_email)}</a>'
        if raw_email
        else '<span style="color:#94a3b8;">-</span>'
    )

    transcript_html = (
        f'<div style="margin-top:10px;padding:12px 14px;background:#f8fafc;border-left:3px solid #0284c7;'
        f'border-radius:0 8px 8px 0;">'
        f'<div style="font-size:11px;font-weight:700;text-transform:uppercase;color:#0369a1;margin-bottom:4px;">'
        f'Voice Transcript</div>'
        f'<div style="font-size:13px;color:#334155;">{_esc(transcript)}</div>'
        f"</div>"
        if transcript
        else ""
    )

    wa_href = _whatsapp_href(raw_phone)
    cta_buttons = []
    if wa_href:
        cta_buttons.append(
            f'<a class="cta-btn" href="{wa_href}" style="display:inline-block;padding:9px 14px;background:#15803d;color:#ffffff;'
            f'text-decoration:none;font-size:12px;line-height:1.2;font-weight:700;border-radius:7px;margin:0 8px 8px 0;white-space:nowrap;">'
            f'WhatsApp Operator</a>'
        )
    if raw_email:
        cta_buttons.append(
            f'<a class="cta-btn" href="mailto:{_esc(raw_email)}" style="display:inline-block;padding:9px 14px;background:#0369a1;'
            f'color:#ffffff;text-decoration:none;font-size:12px;line-height:1.2;font-weight:700;border-radius:7px;margin:0 8px 8px 0;white-space:nowrap;">'
            f'Reply via Email</a>'
        )
    if settings.APP_URL:
        cta_buttons.append(
            f'<a class="cta-btn" href="{_esc(settings.APP_URL)}/admin" style="display:inline-block;padding:9px 14px;background:#0f172a;'
            f'color:#ffffff;text-decoration:none;font-size:12px;line-height:1.2;font-weight:700;border-radius:7px;margin:0 8px 8px 0;white-space:nowrap;">'
            f'Open Admin Panel</a>'
        )
    cta_section = (
        '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" '
        'style="margin-top:22px;border-top:1px solid #e2e8f0;">'
        f'<tr><td class="cta-wrap" style="padding-top:16px;font-size:0;text-align:left;">{"".join(cta_buttons)}</td></tr>'
        '</table>'
        if cta_buttons
        else ""
    )

    preheader = f"New {plant_label} ({tank_kl} KL) lead from {name} — {diagnosis}"

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1.0">
<style>
  @media only screen and (max-width: 600px) {{
    .email-outer {{ padding: 10px 6px !important; }}
    .email-card {{ border-radius: 10px !important; }}
    .mobile-pad {{ padding-left: 16px !important; padding-right: 16px !important; }}
    .stack-col {{ display: block !important; width: 100% !important; text-align: left !important; box-sizing: border-box !important; }}
    .stack-pad-top {{ padding-top: 10px !important; }}
    .plant-divider {{ border-left: 0 !important; border-top: 1px solid #bae6fd !important; }}
    .mobile-label {{ width: 84px !important; }}
    .reading-card {{ width: 47% !important; min-width: 0 !important; margin: 0 2% 8px 0 !important; }}
    .cta-wrap {{ text-align: left !important; }}
    .cta-btn {{ display: inline-block !important; width: auto !important; padding: 9px 14px !important; font-size: 12px !important; margin: 0 8px 8px 0 !important; }}
  }}
</style>
</head>
<body style="margin:0;padding:0;background-color:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#0f172a;line-height:1.5;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">{preheader}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" class="email-outer" style="background-color:#f1f5f9;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" class="email-card" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e2e8f0;">
          <!-- Brand Header -->
          <tr>
            <td class="mobile-pad" style="padding:22px 26px 16px 26px;background-color:#ffffff;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td class="stack-col" style="vertical-align:middle;">
                    {_build_email_logo_html()}
                  </td>
                  <td align="right" class="stack-col stack-pad-top" style="vertical-align:middle;">
                    <span style="display:inline-block;padding:5px 12px;background:#e0f2fe;color:#0369a1;font-size:11px;font-weight:700;border-radius:999px;letter-spacing:0.03em;">
                      JAL GURU · TECHNICAL LEAD
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <!-- Brand Accent Bar -->
          <tr>
            <td class="mobile-pad" style="padding:0 26px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td height="4" style="background:#dc2626;width:14%;"></td>
                  <td height="4" style="background:#eab308;width:14%;"></td>
                  <td height="4" style="background:#0284c7;width:15%;"></td>
                  <td height="4" style="background:#15803d;width:15%;"></td>
                  <td height="4" style="background:#9333ea;width:14%;"></td>
                  <td height="4" style="background:#9a3412;width:14%;"></td>
                  <td height="4" style="background:#ea580c;width:14%;"></td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main Body -->
          <tr>
            <td class="mobile-pad" style="padding:22px 26px 26px 26px;">
              <div style="font-size:12px;color:#64748b;margin-bottom:16px;">Submitted: {created_at}</div>

              <!-- Contact Details Card -->
              <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:14px 16px;">
                <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:#475569;margin-bottom:10px;">
                  Operator &amp; Contact Details
                </div>
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-size:13px;table-layout:fixed;">
                  <tr><td class="mobile-label" style="padding:4px 0;color:#64748b;width:110px;vertical-align:top;">Name</td><td style="padding:4px 0;font-weight:700;color:#0f172a;word-break:break-word;overflow-wrap:anywhere;">{name}</td></tr>
                  <tr><td class="mobile-label" style="padding:4px 0;color:#64748b;vertical-align:top;">Company</td><td style="padding:4px 0;font-weight:600;color:#0f172a;word-break:break-word;overflow-wrap:anywhere;">{company}</td></tr>
                  <tr><td class="mobile-label" style="padding:4px 0;color:#64748b;vertical-align:top;">City</td><td style="padding:4px 0;color:#0f172a;word-break:break-word;overflow-wrap:anywhere;">{city}</td></tr>
                  <tr><td class="mobile-label" style="padding:4px 0;color:#64748b;vertical-align:top;">Phone</td><td style="padding:4px 0;">{phone_html}</td></tr>
                  <tr><td class="mobile-label" style="padding:4px 0;color:#64748b;vertical-align:top;">Email</td><td style="padding:4px 0;">{email_html}</td></tr>
                </table>
              </div>

              <!-- Plant Summary Strip -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:16px;background:#f0f9ff;border:1px solid #bae6fd;border-radius:10px;">
                <tr>
                  <td class="stack-col" style="padding:12px 16px;width:50%;">
                    <div style="font-size:11px;font-weight:700;text-transform:uppercase;color:#0369a1;">Plant Type</div>
                    <div style="font-size:15px;font-weight:700;color:#0f172a;margin-top:2px;">{plant_label}</div>
                  </td>
                  <td class="stack-col plant-divider" style="padding:12px 16px;width:50%;border-left:1px solid #bae6fd;">
                    <div style="font-size:11px;font-weight:700;text-transform:uppercase;color:#0369a1;">Tank Volume</div>
                    <div style="font-size:15px;font-weight:700;color:#0f172a;margin-top:2px;">{tank_kl} KL</div>
                  </td>
                </tr>
              </table>

              <!-- Operator Description -->
              <div style="margin-top:18px;">
                <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:#475569;margin-bottom:6px;">
                  Operator Description
                </div>
                <div style="padding:12px 14px;background:#f8fafc;border-left:3px solid #64748b;border-radius:0 8px 8px 0;font-size:13px;color:#1e293b;">
                  {description}
                </div>
                {transcript_html}
              </div>

              <!-- Field Readings -->
              <div style="margin-top:18px;">
                <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:#475569;margin-bottom:6px;">
                  Field Readings
                </div>
                {_build_readings_html(readings)}
              </div>

              <!-- Diagnosis Summary -->
              <div style="margin-top:18px;padding:14px 16px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:10px;">
                <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:#0369a1;margin-bottom:6px;">
                  Primary Diagnosis
                </div>
                <div style="font-size:14px;color:#0f172a;font-weight:500;">{diagnosis}</div>
              </div>

              {_build_warnings_html(warnings)}

              <!-- Recommended Products -->
              <div style="margin-top:18px;">
                <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:#475569;margin-bottom:8px;">
                  Recommended Superweld Products
                </div>
                {_build_products_html(products)}
              </div>

              {cta_section}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:14px 26px;background-color:#f8fafc;border-top:1px solid #e2e8f0;font-size:11px;color:#64748b;text-align:center;">
              Sent automatically by <strong>JAL GURU</strong> · Superweld Eco-Solutions Technical Support
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>"""


async def _upload_pdf_attachment(
    client: httpx.AsyncClient,
    region: str,
    access_token: str,
    filename: str,
    pdf_bytes: bytes,
) -> Optional[dict[str, Any]]:
    try:
        upload_url = f"https://mail.zoho.{region}/api/accounts/{settings.ZOHO_ACCOUNT_ID}/messages/attachments?uploadType=multipart"
        resp = await client.post(
            upload_url,
            headers={"Authorization": f"Zoho-oauthtoken {access_token}"},
            files={"attach": (filename, pdf_bytes, "application/pdf")},
            timeout=20.0,
        )
        resp.raise_for_status()
        data = resp.json().get("data")
        if isinstance(data, list) and data:
            return data[0]
        if isinstance(data, dict) and data.get("storeName"):
            return data
    except Exception as exc:
        print(f"[JALGURU][ZohoMail] PDF attachment upload skipped: {exc}")
    return None


async def _post_zoho_message(
    client: httpx.AsyncClient,
    region: str,
    access_token: str,
    mail_payload: dict[str, Any],
) -> tuple[Optional[str], str]:
    send_url = f"https://mail.zoho.{region}/api/accounts/{settings.ZOHO_ACCOUNT_ID}/messages"
    resp = await client.post(
        send_url,
        headers={
            "Authorization": f"Zoho-oauthtoken {access_token}",
            "Content-Type": "application/json",
        },
        json=mail_payload,
        timeout=15.0,
    )
    if resp.status_code == 401:
        _token_cache["access_token"] = ""
        _token_cache["expires_at"] = 0.0
        access_token = await _get_access_token(client)
        resp = await client.post(
            send_url,
            headers={
                "Authorization": f"Zoho-oauthtoken {access_token}",
                "Content-Type": "application/json",
            },
            json=mail_payload,
            timeout=15.0,
        )
    resp.raise_for_status()
    data = resp.json()
    msg_id = (data.get("data") or {}).get("messageId")
    return msg_id, access_token


def build_user_report_email_html(lead: dict[str, Any]) -> str:
    report = lead.get("report") or {}
    products = report.get("recommendedProducts") or []
    warnings = report.get("safetyWarnings") or []

    name = _esc(lead.get("name"), "Plant Operator")
    plant_label = _esc(_format_plant_type(lead.get("plantType")))
    tank_kl = _esc(lead.get("tankVolumeKL"), "-")
    diagnosis = _esc(
        report.get("primaryDiagnosis")
        or report.get("summary")
        or report.get("headline")
        or "Your plant diagnosis report is attached."
    )

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background-color:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;line-height:1.5;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f1f5f9;padding:20px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background-color:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e2e8f0;">
          <tr>
            <td style="padding:18px 24px 14px 24px;background-color:#ffffff;border-bottom:1px solid #e2e8f0;">
              {_build_email_logo_html()}
            </td>
          </tr>
          <tr>
            <td style="background:#0f172a;background:linear-gradient(135deg,#0f172a 0%,#0369a1 100%);padding:20px 24px;color:#ffffff;">
              <div style="font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#7dd3fc;">
                Superweld Eco-Solutions · JAL GURU
              </div>
              <div style="font-size:20px;font-weight:700;margin-top:6px;">
                Your Plant Diagnosis Report
              </div>
              <div style="font-size:12px;color:#e0f2fe;margin-top:4px;">
                {plant_label} ({tank_kl} KL)
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:22px 24px;">
              <p style="margin:0 0 12px 0;font-size:14px;color:#1e293b;">
                Hello <strong>{name}</strong>,
              </p>
              <p style="margin:0 0 16px 0;font-size:13px;color:#334155;">
                Thank you for contacting Superweld Eco-Solutions. Our technical team has received your plant details and will follow up shortly. Your full <strong>JAL-GURU PDF Diagnosis Report</strong> is attached to this email.
              </p>

              <div style="padding:14px 16px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:10px;">
                <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:#0369a1;margin-bottom:4px;">
                  Primary Diagnosis Summary
                </div>
                <div style="font-size:14px;color:#0f172a;font-weight:600;">{diagnosis}</div>
              </div>

              {_build_warnings_html(warnings)}

              <div style="margin-top:18px;">
                <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:#475569;margin-bottom:8px;">
                  Recommended Superweld Solutions
                </div>
                {_build_products_html(products)}
              </div>

              <div style="margin-top:20px;padding-top:16px;border-top:1px solid #e2e8f0;font-size:12px;color:#475569;">
                Need immediate assistance? Reply to this email or message us on WhatsApp at
                <a href="https://wa.me/919818588486" style="color:#15803d;font-weight:700;text-decoration:none;">+91 98185 88486</a>.
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:12px 24px;background-color:#f8fafc;border-top:1px solid #e2e8f0;font-size:11px;color:#64748b;text-align:center;">
              Sent by <strong>JAL GURU</strong> · Superweld Eco-Solutions
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>"""


async def send_zoho_lead_alert(lead: dict[str, Any], recipient_email: str) -> dict[str, Any]:
    target_email = (recipient_email or "").strip() or settings.NOTIFY_TEAM_EMAIL
    if not is_zoho_configured():
        return {
            "emailDispatched": False,
            "emailError": "Zoho Mail OAuth 2.0 credentials are not configured.",
            "recipientEmail": target_email,
            "zohoMessageId": None,
        }

    if not target_email:
        return {
            "emailDispatched": False,
            "emailError": "No recipient email configured.",
            "recipientEmail": "",
            "zohoMessageId": None,
        }

    region = _zoho_region()
    from_addr = (
        f"{settings.ZOHO_FROM_NAME} <{settings.ZOHO_FROM_ADDRESS}>"
        if settings.ZOHO_FROM_NAME
        else settings.ZOHO_FROM_ADDRESS
    )
    contact_label = lead.get("name") or lead.get("phone") or lead.get("email") or "Plant Operator"
    subject = f"[JAL GURU] {lead.get('plantType', 'Plant')} ({lead.get('tankVolumeKL', '')} KL) - {contact_label}"

    try:
        pdf_bytes = generate_lead_pdf(lead)
    except Exception as exc:
        print(f"[JALGURU][ZohoMail] PDF generation failed, sending HTML only: {exc}")
        pdf_bytes = b""

    pdf_filename = "JAL-GURU-Diagnosis-Report.pdf"

    try:
        async with httpx.AsyncClient() as client:
            access_token = await _get_access_token(client)
            send_url = f"https://mail.zoho.{region}/api/accounts/{settings.ZOHO_ACCOUNT_ID}/messages"
            mail_payload: dict[str, Any] = {
                "fromAddress": from_addr,
                "toAddress": target_email,
                "subject": subject,
                "mailFormat": "html",
                "content": build_lead_email_html(lead),
            }

            if pdf_bytes:
                attachment_meta = await _upload_pdf_attachment(
                    client, region, access_token, pdf_filename, pdf_bytes
                )
                if attachment_meta:
                    mail_payload["attachments"] = [attachment_meta]

            msg_id, _ = await _post_zoho_message(client, region, access_token, mail_payload)
            return {
                "emailDispatched": True,
                "emailError": None,
                "recipientEmail": target_email,
                "zohoMessageId": msg_id,
            }
    except Exception as exc:
        print(f"[JALGURU][ZohoMail] Failed to send alert to {target_email}: {exc}")
        return {
            "emailDispatched": False,
            "emailError": str(exc),
            "recipientEmail": target_email,
            "zohoMessageId": None,
        }


async def send_zoho_user_report(lead: dict[str, Any]) -> dict[str, Any]:
    user_email = str(lead.get("email") or "").strip()
    if not user_email:
        return {
            "userEmailDispatched": False,
            "userEmailSkipped": True,
            "userEmailError": None,
            "userRecipientEmail": "",
            "userZohoMessageId": None,
        }

    if not is_zoho_configured():
        return {
            "userEmailDispatched": False,
            "userEmailSkipped": False,
            "userEmailError": "Zoho Mail OAuth 2.0 credentials are not configured.",
            "userRecipientEmail": user_email,
            "userZohoMessageId": None,
        }

    region = _zoho_region()
    from_addr = (
        f"{settings.ZOHO_FROM_NAME} <{settings.ZOHO_FROM_ADDRESS}>"
        if settings.ZOHO_FROM_NAME
        else settings.ZOHO_FROM_ADDRESS
    )
    plant_label = _format_plant_type(lead.get("plantType"))
    tank_kl = lead.get("tankVolumeKL") or ""
    subject = f"Your JAL-GURU Plant Diagnosis Report - {plant_label} ({tank_kl} KL)"

    try:
        pdf_bytes = generate_lead_pdf(lead)
    except Exception as exc:
        print(f"[JALGURU][ZohoMail] User PDF generation failed, sending HTML only: {exc}")
        pdf_bytes = b""

    pdf_filename = "JAL-GURU-Diagnosis-Report.pdf"

    try:
        async with httpx.AsyncClient() as client:
            access_token = await _get_access_token(client)
            mail_payload: dict[str, Any] = {
                "fromAddress": from_addr,
                "toAddress": user_email,
                "subject": subject,
                "mailFormat": "html",
                "content": build_user_report_email_html(lead),
            }
            if pdf_bytes:
                attachment_meta = await _upload_pdf_attachment(
                    client, region, access_token, pdf_filename, pdf_bytes
                )
                if attachment_meta:
                    mail_payload["attachments"] = [attachment_meta]

            msg_id, _ = await _post_zoho_message(client, region, access_token, mail_payload)
            return {
                "userEmailDispatched": True,
                "userEmailSkipped": False,
                "userEmailError": None,
                "userRecipientEmail": user_email,
                "userZohoMessageId": msg_id,
            }
    except Exception as exc:
        print(f"[JALGURU][ZohoMail] Failed to send user report to {user_email}: {exc}")
        return {
            "userEmailDispatched": False,
            "userEmailSkipped": False,
            "userEmailError": str(exc),
            "userRecipientEmail": user_email,
            "userZohoMessageId": None,
        }

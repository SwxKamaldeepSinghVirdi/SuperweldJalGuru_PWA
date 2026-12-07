from io import BytesIO
from pathlib import Path
from typing import Any
from xml.sax.saxutils import escape as xml_escape

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.lib.utils import ImageReader
from reportlab.platypus import (
    Image,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

LOGO_PATH = Path(__file__).resolve().parent / "assets" / "superweld-logo.png"

_BRAND_ACCENT_HEX = [
    "#dc2626",
    "#eab308",
    "#0284c7",
    "#15803d",
    "#9333ea",
    "#9a3412",
    "#ea580c",
]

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


def _txt(val: Any, fallback: str = "-") -> str:
    s = str(val).strip() if val is not None else ""
    return xml_escape(s or fallback)


def _format_plant_type(plant_type: Any) -> str:
    raw = str(plant_type or "").strip()
    if raw in _PLANT_LABELS:
        return _PLANT_LABELS[raw]
    return raw.replace("_", " ").title() if raw else "Plant"


def _draw_footer(canvas: Any, doc: Any) -> None:
    canvas.saveState()
    page_w, _ = A4
    canvas.setStrokeColor(colors.HexColor("#e2e8f0"))
    canvas.setLineWidth(0.75)
    canvas.line(16 * mm, 15 * mm, page_w - 16 * mm, 15 * mm)

    canvas.setFont("Helvetica", 8)
    canvas.setFillColor(colors.HexColor("#64748b"))
    canvas.drawString(
        16 * mm,
        10.5 * mm,
        "Superweld Eco-Solutions · JAL GURU Wastewater Treatment Advisor",
    )
    canvas.drawRightString(page_w - 16 * mm, 10.5 * mm, f"Page {doc.page}")
    canvas.restoreState()


def _build_logo_flowable(target_width_mm: float = 46.0) -> Any:
    if not LOGO_PATH.is_file():
        return Paragraph(
            '<font size="16" color="#3f3f46"><b>SUPER</b></font>'
            '<font size="16" color="#15803d"><b>WELD</b></font><br/>'
            '<font size="9" color="#15803d"><i>Eco-Solutions</i></font>',
            getSampleStyleSheet()["Normal"],
        )
    reader = ImageReader(str(LOGO_PATH))
    iw, ih = reader.getSize()
    w = target_width_mm * mm
    h = w * (ih / float(iw or 1))
    return Image(str(LOGO_PATH), width=w, height=h)


def _build_accent_bar(content_width: float) -> Table:
    col_w = content_width / len(_BRAND_ACCENT_HEX)
    bar = Table([[""] * len(_BRAND_ACCENT_HEX)], colWidths=[col_w] * len(_BRAND_ACCENT_HEX), rowHeights=[3.2])
    style_cmds = [("TOPPADDING", (0, 0), (-1, -1), 0), ("BOTTOMPADDING", (0, 0), (-1, -1), 0)]
    for idx, hex_color in enumerate(_BRAND_ACCENT_HEX):
        style_cmds.append(("BACKGROUND", (idx, 0), (idx, 0), colors.HexColor(hex_color)))
    bar.setStyle(TableStyle(style_cmds))
    return bar


def generate_lead_pdf(lead: dict[str, Any]) -> bytes:
    """Render a branded A4 technical diagnosis report PDF for a lead or report payload."""
    buf = BytesIO()
    margin = 16 * mm
    doc = SimpleDocTemplate(
        buf,
        pagesize=A4,
        leftMargin=margin,
        rightMargin=margin,
        topMargin=14 * mm,
        bottomMargin=20 * mm,
        title="JAL GURU Technical Report - Diagnosis",
        author="Superweld Eco-Solutions",
    )
    content_w = A4[0] - 2 * margin

    base = getSampleStyleSheet()
    s_section = ParagraphStyle(
        "SectionTitle",
        parent=base["Normal"],
        fontName="Helvetica-Bold",
        fontSize=9,
        leading=12,
        textColor=colors.HexColor("#475569"),
        spaceAfter=4,
    )
    s_label = ParagraphStyle(
        "Label",
        parent=base["Normal"],
        fontName="Helvetica-Bold",
        fontSize=9,
        leading=12,
        textColor=colors.HexColor("#64748b"),
    )
    s_val = ParagraphStyle(
        "Value",
        parent=base["Normal"],
        fontName="Helvetica",
        fontSize=9.5,
        leading=13,
        textColor=colors.HexColor("#0f172a"),
        wordWrap="CJK",
    )
    s_val_bold = ParagraphStyle(
        "ValueBold",
        parent=s_val,
        fontName="Helvetica-Bold",
    )
    s_right_meta = ParagraphStyle(
        "RightMeta",
        parent=base["Normal"],
        fontName="Helvetica",
        fontSize=8.5,
        leading=12,
        alignment=2,  # right
        textColor=colors.HexColor("#475569"),
    )
    s_badge = ParagraphStyle(
        "Badge",
        parent=base["Normal"],
        fontName="Helvetica-Bold",
        fontSize=9,
        leading=12,
        alignment=2,
        textColor=colors.HexColor("#0369a1"),
    )

    report = lead.get("report") or {}
    readings = lead.get("readings") or {}
    products = report.get("recommendedProducts") or []
    warnings = report.get("safetyWarnings") or []

    created_at = _txt(lead.get("createdAt"), "-")
    raw_name = str(lead.get("name") or "").strip()
    raw_company = str(lead.get("company") or "").strip()
    raw_city = str(lead.get("city") or "").strip()
    raw_phone = str(lead.get("phone") or "").strip()
    raw_email = str(lead.get("email") or "").strip()
    has_contact = any([raw_name, raw_company, raw_city, raw_phone, raw_email])

    name = _txt(raw_name, "Plant Operator")
    company = _txt(raw_company, "Not specified")
    city = _txt(raw_city, "Not specified")
    phone = _txt(raw_phone)
    email = _txt(raw_email)
    plant_label = _txt(_format_plant_type(lead.get("plantType")))
    tank_kl = _txt(lead.get("tankVolumeKL"))
    description = _txt(lead.get("descriptionText"), "No description provided.")
    transcript = str(lead.get("voiceTranscript") or "").strip()
    diagnosis = _txt(
        report.get("primaryDiagnosis")
        or report.get("summary")
        or report.get("headline")
        or "Diagnosis report attached."
    )

    story: list[Any] = []

    # 1. Header with Logo + Report Badge
    header_right = [
        Paragraph("JAL GURU · TECHNICAL DIAGNOSIS REPORT", s_badge),
        Paragraph(f"Date: {created_at}", s_right_meta),
    ]
    header_tbl = Table(
        [[_build_logo_flowable(), header_right]],
        colWidths=[content_w * 0.45, content_w * 0.55],
    )
    header_tbl.setStyle(
        TableStyle(
            [
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                ("LEFTPADDING", (0, 0), (-1, -1), 0),
                ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                ("TOPPADDING", (0, 0), (-1, -1), 0),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
            ]
        )
    )
    story.append(header_tbl)
    story.append(_build_accent_bar(content_w))
    story.append(Spacer(1, 7 * mm))

    # 2. Operator & Plant Summary Card
    if has_contact:
        story.append(Paragraph("OPERATOR &amp; PLANT SUMMARY", s_section))
        info_rows = [
            [
                Paragraph("Operator Name", s_label),
                Paragraph(f"<b>{name}</b>", s_val),
                Paragraph("Plant Type", s_label),
                Paragraph(f"<b>{plant_label}</b>", s_val),
            ],
            [
                Paragraph("Company", s_label),
                Paragraph(company, s_val),
                Paragraph("Tank Volume", s_label),
                Paragraph(f"<b>{tank_kl} KL</b>", s_val),
            ],
            [
                Paragraph("City", s_label),
                Paragraph(city, s_val),
                Paragraph("Phone", s_label),
                Paragraph(phone, s_val),
            ],
            [
                Paragraph("Email", s_label),
                Paragraph(email, s_val),
                Paragraph("", s_label),
                Paragraph("", s_val),
            ],
        ]
        info_tbl = Table(
            info_rows,
            colWidths=[content_w * 0.17, content_w * 0.33, content_w * 0.16, content_w * 0.34],
        )
        info_style = [
            ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#f8fafc")),
            ("BOX", (0, 0), (-1, -1), 0.75, colors.HexColor("#e2e8f0")),
            ("INNERGRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#e2e8f0")),
            ("SPAN", (1, 3), (3, 3)),
            ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
            ("LEFTPADDING", (0, 0), (-1, -1), 8),
            ("RIGHTPADDING", (0, 0), (-1, -1), 8),
            ("TOPPADDING", (0, 0), (-1, -1), 6),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
        ]
    else:
        story.append(Paragraph("PLANT SUMMARY", s_section))
        info_rows = [
            [
                Paragraph("Plant Type", s_label),
                Paragraph(f"<b>{plant_label}</b>", s_val),
                Paragraph("Tank Volume", s_label),
                Paragraph(f"<b>{tank_kl} KL</b>", s_val),
            ]
        ]
        info_tbl = Table(
            info_rows,
            colWidths=[content_w * 0.17, content_w * 0.33, content_w * 0.16, content_w * 0.34],
        )
        info_style = [
            ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#f8fafc")),
            ("BOX", (0, 0), (-1, -1), 0.75, colors.HexColor("#e2e8f0")),
            ("INNERGRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#e2e8f0")),
            ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
            ("LEFTPADDING", (0, 0), (-1, -1), 8),
            ("RIGHTPADDING", (0, 0), (-1, -1), 8),
            ("TOPPADDING", (0, 0), (-1, -1), 6),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
        ]
    info_tbl.setStyle(TableStyle(info_style))
    story.append(info_tbl)
    story.append(Spacer(1, 5 * mm))

    # 3. Field Readings
    story.append(Paragraph("FIELD READINGS", s_section))
    reading_cells = []
    for k, v in readings.items():
        if v is None or str(v).strip() == "":
            continue
        lbl = _txt(_READING_LABELS.get(k, k))
        reading_cells.append(
            Paragraph(f'<font size="7.5" color="#64748b">{lbl}</font><br/><b>{_txt(v)}</b>', s_val)
        )

    if reading_cells:
        cols = 4
        while len(reading_cells) % cols != 0:
            reading_cells.append(Paragraph("", s_val))
        r_rows = [reading_cells[i : i + cols] for i in range(0, len(reading_cells), cols)]
        r_tbl = Table(r_rows, colWidths=[content_w / cols] * cols)
        r_tbl.setStyle(
            TableStyle(
                [
                    ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#f8fafc")),
                    ("BOX", (0, 0), (-1, -1), 0.75, colors.HexColor("#e2e8f0")),
                    ("INNERGRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#e2e8f0")),
                    ("LEFTPADDING", (0, 0), (-1, -1), 8),
                    ("RIGHTPADDING", (0, 0), (-1, -1), 8),
                    ("TOPPADDING", (0, 0), (-1, -1), 6),
                    ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
                ]
            )
        )
        story.append(r_tbl)
    else:
        story.append(Paragraph("Field readings not provided.", s_label))
    story.append(Spacer(1, 5 * mm))

    # 4. Operator Description & Voice Transcript
    story.append(Paragraph("OPERATOR DESCRIPTION", s_section))
    desc_tbl = Table([[Paragraph(description, s_val)]], colWidths=[content_w])
    desc_tbl.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#f8fafc")),
                ("LINEBEFORE", (0, 0), (0, -1), 3, colors.HexColor("#64748b")),
                ("LEFTPADDING", (0, 0), (-1, -1), 10),
                ("RIGHTPADDING", (0, 0), (-1, -1), 10),
                ("TOPPADDING", (0, 0), (-1, -1), 7),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
            ]
        )
    )
    story.append(desc_tbl)

    if transcript:
        story.append(Spacer(1, 3 * mm))
        tr_tbl = Table(
            [[Paragraph(f'<font size="8" color="#0369a1"><b>VOICE TRANSCRIPT</b></font><br/>{_txt(transcript)}', s_val)]],
            colWidths=[content_w],
        )
        tr_tbl.setStyle(
            TableStyle(
                [
                    ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#f0f9ff")),
                    ("LINEBEFORE", (0, 0), (0, -1), 3, colors.HexColor("#0284c7")),
                    ("LEFTPADDING", (0, 0), (-1, -1), 10),
                    ("RIGHTPADDING", (0, 0), (-1, -1), 10),
                    ("TOPPADDING", (0, 0), (-1, -1), 7),
                    ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
                ]
            )
        )
        story.append(tr_tbl)
    story.append(Spacer(1, 5 * mm))

    # 5. Primary Diagnosis
    story.append(Paragraph("PRIMARY DIAGNOSIS", s_section))
    diag_tbl = Table([[Paragraph(diagnosis, s_val_bold)]], colWidths=[content_w])
    diag_tbl.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#f0f9ff")),
                ("BOX", (0, 0), (-1, -1), 0.75, colors.HexColor("#bae6fd")),
                ("LINEBEFORE", (0, 0), (0, -1), 3.5, colors.HexColor("#0369a1")),
                ("LEFTPADDING", (0, 0), (-1, -1), 10),
                ("RIGHTPADDING", (0, 0), (-1, -1), 10),
                ("TOPPADDING", (0, 0), (-1, -1), 8),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
            ]
        )
    )
    story.append(diag_tbl)

    # 6. Safety Warnings
    if warnings:
        story.append(Spacer(1, 4 * mm))
        warn_lines = []
        for w in warnings:
            title = (w.get("title") or {}).get("en") if isinstance(w.get("title"), dict) else w.get("title")
            warn_lines.append(f"• {_txt(title or w.get('code') or w.get('id'), 'Safety Warning')}")
        warn_html = '<font size="8.5" color="#b91c1c"><b>SAFETY WARNINGS</b></font><br/>' + "<br/>".join(warn_lines)
        warn_tbl = Table([[Paragraph(warn_html, s_val)]], colWidths=[content_w])
        warn_tbl.setStyle(
            TableStyle(
                [
                    ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#fef2f2")),
                    ("BOX", (0, 0), (-1, -1), 0.75, colors.HexColor("#fecaca")),
                    ("LINEBEFORE", (0, 0), (0, -1), 3.5, colors.HexColor("#dc2626")),
                    ("LEFTPADDING", (0, 0), (-1, -1), 10),
                    ("RIGHTPADDING", (0, 0), (-1, -1), 10),
                    ("TOPPADDING", (0, 0), (-1, -1), 8),
                    ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
                ]
            )
        )
        story.append(warn_tbl)

    story.append(Spacer(1, 5 * mm))

    # 7. Recommended Products
    story.append(Paragraph("RECOMMENDED SUPERWELD PRODUCTS &amp; DOSAGE", s_section))
    if products:
        prod_rows = [
            [
                Paragraph("<b>Product</b>", s_label),
                Paragraph("<b>Recommended Dosage</b>", s_label),
            ]
        ]
        for p in products:
            pname = _txt(p.get("productName") or p.get("name"), "Superweld Product")
            dose = _txt(p.get("calculatedDoseRange") or p.get("dosageSummary"), "As per site assessment")
            prod_rows.append([Paragraph(f"<b>{pname}</b>", s_val), Paragraph(dose, s_val)])
        prod_tbl = Table(prod_rows, colWidths=[content_w * 0.42, content_w * 0.58])
        prod_tbl.setStyle(
            TableStyle(
                [
                    ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#dcfce7")),
                    ("BACKGROUND", (0, 1), (-1, -1), colors.HexColor("#f0fdf4")),
                    ("BOX", (0, 0), (-1, -1), 0.75, colors.HexColor("#bbf7d0")),
                    ("INNERGRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#bbf7d0")),
                    ("LINEBEFORE", (0, 0), (0, -1), 3.5, colors.HexColor("#15803d")),
                    ("LEFTPADDING", (0, 0), (-1, -1), 9),
                    ("RIGHTPADDING", (0, 0), (-1, -1), 9),
                    ("TOPPADDING", (0, 0), (-1, -1), 6),
                    ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
                ]
            )
        )
        story.append(prod_tbl)
    else:
        story.append(Paragraph("No specific products mapped.", s_label))

    story.append(Spacer(1, 5 * mm))

    # 8. Superweld Contact Details
    story.append(Paragraph("CONTACT DETAILS", s_section))
    contact_rows = [
        [
            Paragraph("Phone", s_label),
            Paragraph('<a href="tel:+919818588486" color="#0369a1"><b>+91-9818588486</b></a>', s_val),
            Paragraph("Email", s_label),
            Paragraph('<a href="mailto:sanjay.bahl@superweld.in" color="#0369a1"><b>sanjay.bahl@superweld.in</b></a>', s_val),
        ],
        [
            Paragraph("Location", s_label),
            Paragraph(
                "Superweld Technologies, 304, Aggarwal Modern Bazaar, Plot No C-33, "
                "Lawrence Road Industrial Area, Delhi-110035",
                s_val,
            ),
            Paragraph("", s_label),
            Paragraph("", s_val),
        ],
    ]
    contact_tbl = Table(
        contact_rows,
        colWidths=[content_w * 0.14, content_w * 0.34, content_w * 0.12, content_w * 0.40],
    )
    contact_tbl.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#f8fafc")),
                ("BOX", (0, 0), (-1, -1), 0.75, colors.HexColor("#e2e8f0")),
                ("INNERGRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#e2e8f0")),
                ("LINEBEFORE", (0, 0), (0, -1), 3.5, colors.HexColor("#0369a1")),
                ("SPAN", (1, 1), (3, 1)),
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                ("LEFTPADDING", (0, 0), (-1, -1), 9),
                ("RIGHTPADDING", (0, 0), (-1, -1), 9),
                ("TOPPADDING", (0, 0), (-1, -1), 6),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
            ]
        )
    )
    story.append(contact_tbl)

    doc.build(story, onFirstPage=_draw_footer, onLaterPages=_draw_footer)
    return buf.getvalue()

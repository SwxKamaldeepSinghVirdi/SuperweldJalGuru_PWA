import pytest
from fastapi.testclient import TestClient
from backend.app.main import app


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c


def test_health_and_kb(client: TestClient):
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json()["service"] == "jalguru-fastapi"

    kb_res = client.get("/api/kb")
    assert kb_res.status_code == 200
    kb = kb_res.json()
    assert len(kb["problems"]) >= 11
    assert len(kb["products"]) >= 15
    assert len(kb["comics"]) >= 6
    assert len(kb["questionBank"]) >= 5


def test_rule_diagnosis_with_guided_answers_and_product_links(client: TestClient):
    res = client.post(
        "/api/diagnose/rules",
        json={
            "language": "en",
            "plantType": "industrial_etp",
            "tankVolumeKL": 120,
            "descriptionText": "",
            "selectedSymptomIds": [],
            "guidedAnswers": {
                "aeration_status": {"optionId": "power_outage_trip"},
                "foam_appearance": {"optionId": "brown_greasy"},
            },
            "readings": {"doMgL": 0.9, "ph": 7.1},
        },
    )
    assert res.status_code == 200
    report = res.json()["report"]
    assert report["source"] == "rule_engine"
    assert any(w["code"] == "LOW_DO" for w in report["safetyWarnings"])
    assert len(report["matchedSolutions"]) == 2
    assert len(report["recommendedProducts"]) >= 1
    assert report["recommendedProducts"][0]["datasheetUrl"].startswith("https://")


def test_optional_lead_and_admin_auth(client: TestClient):
    bad_lead = client.post(
        "/api/leads",
        json={"phone": "", "email": "", "consentGiven": True, "report": {"id": "r1"}},
    )
    assert bad_lead.status_code == 400

    status_res = client.get("/api/admin/status")
    assert status_res.status_code == 200
    assert status_res.json()["configured"] is True

    login_res = client.post("/api/admin/login", json={"passcode": "admin@123"})
    assert login_res.status_code == 200
    token = login_res.json()["token"]

    analytics_res = client.get("/api/admin/analytics", headers={"Authorization": f"Bearer {token}"})
    assert analytics_res.status_code == 200
    assert "analytics" in analytics_res.json()


def test_session_logging_and_admin_settings(client: TestClient):
    diag_res = client.post(
        "/api/diagnose/rules",
        json={
            "language": "en",
            "plantType": "domestic_stp",
            "tankVolumeKL": 60,
            "descriptionText": "Mild odor near equalization tank",
            "selectedSymptomIds": ["prob-rotten-egg-smell"],
            "readings": {"doMgL": 1.1, "ph": 7.0},
        },
    )
    assert diag_res.status_code == 200
    session_id = diag_res.json().get("sessionId")
    assert session_id and session_id.startswith("sess-")

    login_res = client.post("/api/admin/login", json={"passcode": "admin@123"})
    assert login_res.status_code == 200
    token = login_res.json()["token"]
    headers = {"Authorization": f"Bearer {token}"}

    sessions_res = client.get("/api/admin/sessions?contactFilter=without_contact", headers=headers)
    assert sessions_res.status_code == 200
    sessions = sessions_res.json()["sessions"]
    assert any(s["id"] == session_id and s["hasContactDetails"] is False for s in sessions)

    settings_res = client.get("/api/admin/settings", headers=headers)
    assert settings_res.status_code == 200
    original_email = settings_res.json()["notifyTeamEmail"]

    bad_put = client.put("/api/admin/settings", json={"notifyTeamEmail": "not-an-email"}, headers=headers)
    assert bad_put.status_code == 400

    put_res = client.put("/api/admin/settings", json={"notifyTeamEmail": "alerts@superweld.in"}, headers=headers)
    assert put_res.status_code == 200
    assert put_res.json()["notifyTeamEmail"] == "alerts@superweld.in"

    # Restore original setting
    if original_email:
        client.put("/api/admin/settings", json={"notifyTeamEmail": original_email}, headers=headers)


def test_zoho_mail_graceful_fallback_when_unconfigured(monkeypatch):
    import asyncio
    from backend.app.zoho_mail import send_zoho_lead_alert

    monkeypatch.setattr("backend.app.zoho_mail.is_zoho_configured", lambda: False)
    result = asyncio.run(
        send_zoho_lead_alert(
            {"id": "lead-test", "plantType": "industrial_etp", "tankVolumeKL": 100, "report": {}},
            "test@example.com",
        )
    )
    assert result["emailDispatched"] is False
    assert result["recipientEmail"] == "test@example.com"
    assert "not configured" in (result["emailError"] or "")


def test_chatbot_message_extracts_context_and_safety_warnings(client: TestClient):
    res = client.post(
        "/api/chatbot/message",
        json={
            "message": "My hotel STP 100 KL has rotten-egg odor and DO 1.1",
            "language": "en",
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert data["sessionId"].startswith("chat-")
    assert data["updatedContext"]["plantType"] == "commercial_stp"
    assert data["updatedContext"]["tankVolumeKL"] == 100.0
    assert data["updatedContext"]["readings"]["doMgL"] == 1.1
    assert any(w["code"] == "LOW_DO" for w in data["safetyWarnings"])
    assert len(data["recommendedProducts"]) >= 1
    assert data["shouldEscalateToTeam"] is True


def test_chatbot_predefined_flow_routes_to_rule_engine(client: TestClient):
    res = client.post(
        "/api/chatbot/message",
        json={
            "message": "Run diagnosis with my selected options",
            "language": "en",
            "generateDiagnosis": True,
            "isPredefinedFlow": True,
            "context": {
                "plantType": "commercial_stp",
                "tankVolumeKL": 100,
                "selectedSymptomIds": ["prob-rotten-egg-smell"],
                "guidedAnswers": {
                    "industry_sector_commercial": {"optionId": "hotel_hospitality"},
                    "primary_problem": {"optionId": "odor"},
                    "aeration_status": {"optionId": "power_outage_trip"},
                },
                "readings": {"doMgL": 1.1, "ph": 7.2},
            },
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert data["routingMode"] == "predefined"
    assert data["reportLogged"] is True
    assert data["fullReport"] is not None
    assert len(data["recommendedProducts"]) >= 1

    # Second turn with same sessionId should upsert cleanly without duplicate-key error
    res2 = client.post(
        "/api/chatbot/message",
        json={
            "message": "What about DO 1.0?",
            "sessionId": data["sessionId"],
            "language": "en",
            "generateDiagnosis": True,
            "isPredefinedFlow": True,
            "context": data["updatedContext"],
        },
    )
    assert res2.status_code == 200
    assert res2.json()["reportLogged"] is True


def test_build_lead_email_html_template():
    from backend.app.zoho_mail import build_lead_email_html

    rendered = build_lead_email_html(
        {
            "id": "lead-preview-1",
            "createdAt": "2026-12-04T10:55:00Z",
            "name": "Ramesh <script>alert(1)</script>",
            "company": "Apex Textiles Ltd",
            "city": "Surat",
            "phone": "9876543210",
            "email": "ramesh@example.com",
            "plantType": "industrial_etp",
            "tankVolumeKL": 250,
            "descriptionText": "Severe foam and rotten egg odor in aeration tank.",
            "voiceTranscript": "DO dropped to 0.9 mg/L after shock load.",
            "readings": {"ph": 6.8, "doMgL": 0.9, "mlssMgL": 3200},
            "report": {
                "primaryDiagnosis": "Low DO & Toxic Shock Load",
                "safetyWarnings": [{"code": "LOW_DO", "title": {"en": "Critical Low Dissolved Oxygen (< 1.5 mg/L)"}}],
                "recommendedProducts": [
                    {"productName": "OxySuper", "calculatedDoseRange": "2.5 - 3.5 kg/day"},
                    {"productName": "SuperFoamNot", "dosageSummary": "500 g initial shock"},
                ],
            },
        }
    )
    assert "<img " in rendered
    assert "Superweld Eco-Solutions" in rendered
    assert "Industrial ETP" in rendered
    assert "250 KL" in rendered
    assert "&lt;script&gt;alert(1)&lt;/script&gt;" in rendered
    assert "<script>" not in rendered
    assert "https://wa.me/919876543210" in rendered
    assert "Critical Low Dissolved Oxygen" in rendered
    assert "OxySuper" in rendered
    assert "2.5 - 3.5 kg/day" in rendered
    assert "@media only screen and (max-width: 600px)" in rendered
    assert "stack-col" in rendered
    assert "lead-preview-1" not in rendered
    assert "Ref:" not in rendered
    assert "cta-btn" in rendered
    assert "overflow-wrap:anywhere" in rendered


def test_generate_lead_pdf():
    from backend.app.pdf_report import generate_lead_pdf

    pdf_bytes = generate_lead_pdf(
        {
            "id": "lead-pdf-1",
            "createdAt": "2026-12-04T11:00:00Z",
            "name": "Ramesh & Sons <Plant>",
            "company": "Apex Textiles Ltd",
            "city": "Surat",
            "phone": "9876543210",
            "email": "ramesh@example.com",
            "plantType": "industrial_etp",
            "tankVolumeKL": 250,
            "descriptionText": "High COD & foam in aeration tank.",
            "readings": {"ph": 6.8, "doMgL": 0.9, "mlssMgL": 3200},
            "report": {
                "primaryDiagnosis": "Low DO & Toxic Shock Load",
                "safetyWarnings": [{"code": "LOW_DO", "title": {"en": "Critical Low DO (< 1.5 mg/L)"}}],
                "recommendedProducts": [{"productName": "OxySuper", "calculatedDoseRange": "2.5 - 3.5 kg/day"}],
            },
        }
    )
    assert pdf_bytes.startswith(b"%PDF-")
    assert len(pdf_bytes) > 1500
    assert b"lead-pdf-1" not in pdf_bytes

    anon_pdf = generate_lead_pdf(
        {
            "id": "report-anon-1",
            "createdAt": "2026-12-04T11:00:00Z",
            "plantType": "commercial_stp",
            "tankVolumeKL": 250,
            "report": {"primaryDiagnosis": "Odor issue"},
        }
    )
    assert anon_pdf.startswith(b"%PDF-")
    assert len(anon_pdf) > 1500


def test_recaptcha_captcha_enforcement(client: TestClient, monkeypatch):
    from backend.app.config import settings

    monkeypatch.setattr(settings, "RECAPTCHA_SECRET_KEY", "test-secret-key")

    # 1. Missing token should return 400 on all gated endpoints
    r_otp = client.post("/api/auth/request-otp", json={"mode": "login", "phone": "9876543210"})
    assert r_otp.status_code == 400
    assert "CAPTCHA" in r_otp.json()["detail"]

    r_diag = client.post(
        "/api/diagnose",
        json={"language": "en", "plantType": "commercial_stp", "tankVolumeKL": 100},
    )
    assert r_diag.status_code == 400

    r_chat = client.post("/api/chatbot/message", json={"message": "white foam in aeration tank"})
    assert r_chat.status_code == 400

    r_lead = client.post(
        "/api/leads",
        json={"phone": "9876543210", "consentGiven": True, "report": {"id": "r1"}},
    )
    assert r_lead.status_code == 400

    r_del = client.post(
        "/api/privacy/delete-request",
        json={"email": "test@example.com", "phone": "9876543210"},
    )
    assert r_del.status_code == 400

    # 2. Failed siteverify should return 400
    class MockResponse:
        def __init__(self, ok: bool):
            self._ok = ok

        def json(self):
            return {"success": self._ok}

    state = {"ok": False}

    class MockAsyncClient:
        def __init__(self, *args, **kwargs):
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, *args):
            return False

        async def post(self, url, data=None):
            return MockResponse(state["ok"])

    monkeypatch.setattr("backend.app.security.httpx.AsyncClient", MockAsyncClient)

    r_fail = client.post(
        "/api/privacy/delete-request",
        json={"email": "test@example.com", "phone": "9876543210", "captchaToken": "bad-token"},
    )
    assert r_fail.status_code == 400
    assert "failed" in r_fail.json()["detail"].lower()

    # 3. Successful siteverify should pass and issue reusable captchaSessionToken for chatbot
    state["ok"] = True
    r_chat_ok = client.post(
        "/api/chatbot/message",
        json={
            "message": "white foam in aeration tank 100 kl",
            "captchaToken": "valid-token",
        },
    )
    assert r_chat_ok.status_code == 200
    chat_data = r_chat_ok.json()
    session_token = chat_data.get("captchaSessionToken")
    assert session_token

    # Follow-up message using captchaSessionToken should succeed without a fresh Turnstile token
    r_chat_followup = client.post(
        "/api/chatbot/message",
        json={
            "message": "DO is 1.0",
            "captchaSessionToken": session_token,
        },
    )
    assert r_chat_followup.status_code == 200


def test_user_pdf_email_html_and_signed_token():
    from backend.app.security import sign_report_pdf_token, verify_report_pdf_token
    from backend.app.zoho_mail import build_user_report_email_html

    html_body = build_user_report_email_html(
        {
            "id": "lead-usr-1",
            "name": "Priya <script>alert(1)</script>",
            "plantType": "industrial_etp",
            "tankVolumeKL": 200,
            "report": {
                "primaryDiagnosis": "Low DO & Ammonia Spike",
                "safetyWarnings": [{"code": "LOW_DO", "title": {"en": "Critical Low DO"}}],
                "recommendedProducts": [{"productName": "OxySuper", "calculatedDoseRange": "2 - 3 kg/day"}],
            },
        }
    )
    assert "<img " in html_body
    assert "Superweld Eco-Solutions" in html_body
    assert "Priya &lt;script&gt;alert(1)&lt;/script&gt;" in html_body
    assert "<script>" not in html_body
    assert "/admin" not in html_body
    assert "Low DO &amp; Ammonia Spike" in html_body
    assert "OxySuper" in html_body
    assert "lead-usr-1" not in html_body
    assert "Reference ID:" not in html_body

    token = sign_report_pdf_token("lead-usr-1")
    assert verify_report_pdf_token(token, "lead-usr-1") is True
    assert verify_report_pdf_token(token, "lead-other") is False
    assert verify_report_pdf_token("bad.token", "lead-usr-1") is False


def test_public_report_pdf_filename_omits_lead_id(client: TestClient):
    res = client.post(
        "/api/reports/pdf",
        json={
            "id": "lead-1a244764d3c",
            "plantType": "industrial_etp",
            "tankVolumeKL": 100,
            "report": {"primaryDiagnosis": "Low DO"},
        },
    )
    assert res.status_code == 200
    assert res.headers["content-type"] == "application/pdf"
    assert res.headers["content-disposition"] == 'attachment; filename="JAL-GURU-Diagnosis-Report.pdf"'
    assert "lead-1a244764d3c" not in res.headers["content-disposition"]

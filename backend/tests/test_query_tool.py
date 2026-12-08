import asyncio
import httpx
import pytest
from backend.app import cloudinary_service
from backend.app.config import settings
from backend.app.db import db
from backend.app.main import app
from backend.app.security import sign_query_reply_token, verify_query_reply_token


def test_cloudinary_signing_and_webp_url(monkeypatch):
    monkeypatch.setattr(settings, "CLOUDINARY_CLOUD_NAME", "demo-cloud")
    monkeypatch.setattr(settings, "CLOUDINARY_API_KEY", "123456")
    monkeypatch.setattr(settings, "CLOUDINARY_API_SECRET", "secret-xyz")
    monkeypatch.setattr(settings, "CLOUDINARY_FOLDER", "superweld/query-media")

    signed = cloudinary_service.sign_upload_params("image")
    assert signed["cloudName"] == "demo-cloud"
    assert signed["folder"] == "superweld/query-media"
    assert signed["maxFileSize"] == 104_857_600
    assert signed["uploadUrl"] == "https://api.cloudinary.com/v1_1/demo-cloud/image/upload"
    assert len(signed["signature"]) == 40

    webp = cloudinary_service.to_webp_url(
        "https://res.cloudinary.com/demo-cloud/image/upload/v123/superweld/query-media/sample.jpg"
    )
    assert "/upload/f_webp,q_auto/" in webp


def test_cloudinary_media_validation_rejects_oversize_or_bad_host(monkeypatch):
    monkeypatch.setattr(settings, "CLOUDINARY_CLOUD_NAME", "demo-cloud")
    monkeypatch.setattr(settings, "CLOUDINARY_FOLDER", "superweld/query-media")

    valid = cloudinary_service.validate_cloudinary_media(
        [
            {
                "publicId": "superweld/query-media/clip1",
                "secureUrl": "https://res.cloudinary.com/demo-cloud/video/upload/v1/superweld/query-media/clip1.mp4",
                "resourceType": "video",
                "mediaKind": "video",
                "format": "mp4",
                "bytes": 50_000_000,
                "originalName": "clip1.mp4",
            }
        ]
    )
    assert len(valid) == 1

    with pytest.raises(ValueError, match="100 MB"):
        cloudinary_service.validate_cloudinary_media(
            [
                {
                    "publicId": "superweld/query-media/huge",
                    "secureUrl": "https://res.cloudinary.com/demo-cloud/video/upload/v1/superweld/query-media/huge.mp4",
                    "resourceType": "video",
                    "bytes": 120_000_000,
                }
            ]
        )

    with pytest.raises(ValueError, match="Invalid Cloudinary media host"):
        cloudinary_service.validate_cloudinary_media(
            [
                {
                    "publicId": "superweld/query-media/evil",
                    "secureUrl": "https://evil.example.com/demo-cloud/image/upload/x.jpg",
                    "resourceType": "image",
                    "bytes": 1000,
                }
            ]
        )


def test_query_reply_token_roundtrip():
    token = sign_query_reply_token("lead-abc123")
    assert verify_query_reply_token(token, "lead-abc123") is True
    assert verify_query_reply_token(token, "lead-other") is False


def test_query_lead_lifecycle_with_mocked_db(monkeypatch):
    stored_leads: dict[str, dict] = {}

    async def fake_connect():
        return None

    async def fake_close():
        return None

    async def fake_get_setting(_key: str, default: str = "") -> str:
        return default

    async def fake_create_query_lead(lead: dict) -> None:
        stored_leads[lead["id"]] = lead

    async def fake_get_troubleshooting_reply(category):
        return {
            "category": category or "other",
            "title": "Poor SV30 Settling" if category == "settling" else "General Cases",
            "explanation": "Human-written explanation.",
            "caseStudies": [{"id": "cs-1", "plantType": "STP", "problem": "p", "whatWeFound": "f", "result": "r"}],
            "videoUrl": None,
            "matched": category == "settling",
        }

    async def fake_update_extras(lead_id: str, extras: dict):
        if lead_id not in stored_leads:
            return None
        stored_leads[lead_id].update({k: v for k, v in extras.items() if v})
        return stored_leads[lead_id]

    async def fake_mark_expert(lead_id: str):
        if lead_id not in stored_leads:
            return None
        stored_leads[lead_id]["expertRequested"] = True
        return stored_leads[lead_id]

    async def fake_append_msg(lead_id: str, entry: dict):
        if lead_id not in stored_leads:
            return None
        stored_leads[lead_id].setdefault("expertMessages", []).append(entry)
        return stored_leads[lead_id]

    monkeypatch.setattr(db, "connect", fake_connect)
    monkeypatch.setattr(db, "close", fake_close)
    monkeypatch.setattr(db, "get_setting", fake_get_setting)
    monkeypatch.setattr(db, "create_query_lead", fake_create_query_lead)
    monkeypatch.setattr(db, "get_troubleshooting_reply", fake_get_troubleshooting_reply)
    monkeypatch.setattr(db, "update_query_lead_extras", fake_update_extras)
    monkeypatch.setattr(db, "mark_query_lead_expert_requested", fake_mark_expert)
    monkeypatch.setattr(db, "append_query_lead_expert_message", fake_append_msg)
    monkeypatch.setattr(settings, "RECAPTCHA_SECRET_KEY", "")

    async def fake_send_email(*_args, **_kwargs):
        return {"emailDispatched": False, "emailError": "mocked", "recipientEmail": "", "zohoMessageId": None}

    async def fake_send_wa(*_args, **_kwargs):
        return {"whatsappDispatched": False, "whatsappError": "mocked", "whatsappRecipient": ""}

    monkeypatch.setattr("backend.app.routers.public.send_query_lead_alert", fake_send_email)
    monkeypatch.setattr("backend.app.routers.public.send_whatsapp_team_alert", fake_send_wa)
    monkeypatch.setattr("backend.app.routers.public.send_query_user_confirmation", fake_send_email)

    async def fake_bg(*_args, **_kwargs):
        return None

    monkeypatch.setattr("backend.app.routers.public.process_lead_transcription_and_translation", fake_bg)
    monkeypatch.setattr("backend.app.routers.public.process_expert_message_translation", fake_bg)

    async def _run():
        transport = httpx.ASGITransport(app=app)
        async with httpx.AsyncClient(transport=transport, base_url="http://testserver") as client:
            # Missing both phone and email -> 400
            no_contact = await client.post(
                "/api/query-leads",
                json={"descriptionText": "Foam in aeration tank", "consentGiven": True},
            )
            assert no_contact.status_code == 400

            # Valid email-only submission -> 201
            email_only = await client.post(
                "/api/query-leads",
                json={
                    "email": "operator@example.com",
                    "descriptionText": "Foam in aeration tank",
                    "consentGiven": True,
                },
            )
            assert email_only.status_code == 201

            # Missing text and media -> 400
            bad = await client.post(
                "/api/query-leads",
                json={"phone": "+919818588486", "plantType": "stp", "consentGiven": True},
            )
            assert bad.status_code == 400

            # Valid minimal submission -> 201
            res = await client.post(
                "/api/query-leads",
                json={
                    "phone": "+919818588486",
                    "plantType": "stp",
                    "problemCategory": "settling",
                    "descriptionText": "SV30 not settling",
                    "consentGiven": True,
                },
            )
            assert res.status_code == 201
            data = res.json()
            lead_id = data["leadId"]
            reply_token = data["replyToken"]
            assert data["troubleshootingReply"]["matched"] is True

            # Post-submit optional extras
            ext = await client.patch(
                f"/api/query-leads/{lead_id}/extras",
                headers={"Authorization": f"Bearer {reply_token}"},
                json={"name": "Ramesh", "plantSize": "100 KLD", "location": "Pune", "industry": "Hotel"},
            )
            assert ext.status_code == 200
            assert stored_leads[lead_id]["name"] == "Ramesh"

            # Request expert call
            call_res = await client.post(
                f"/api/query-leads/{lead_id}/expert-call",
                headers={"Authorization": f"Bearer {reply_token}"},
            )
            assert call_res.status_code == 200
            assert stored_leads[lead_id]["expertRequested"] is True

            # Ask an expert follow-up message
            msg_res = await client.post(
                f"/api/query-leads/{lead_id}/expert-message",
                headers={"Authorization": f"Bearer {reply_token}"},
                json={"message": "DO is 1.1 mg/L"},
            )
            assert msg_res.status_code == 200
            assert len(stored_leads[lead_id]["expertMessages"]) == 1

    asyncio.run(_run())


def test_admin_phase2_statuses_tagging_and_chart_cms(monkeypatch):
    from backend.app.security import sign_admin_token

    async def fake_update_status(lead_id: str, status: str):
        return {"id": lead_id, "status": status}

    async def fake_update_tag(lead_id: str, category):
        return {"id": lead_id, "problemCategory": category}

    async def fake_list_chart():
        return [{"id": "settling", "title": "Poor SV30 Settling", "explanation": "Ex", "caseStudies": [], "videoUrl": None, "isDefault": True, "updatedAt": "2026-12-07"}]

    async def fake_upsert_chart(chart_id: str, payload: dict):
        return {"id": chart_id, **payload, "updatedAt": "2026-12-07"}

    monkeypatch.setattr(db, "update_lead_status", fake_update_status)
    monkeypatch.setattr(db, "update_lead_tag", fake_update_tag)
    monkeypatch.setattr(db, "list_troubleshooting_chart", fake_list_chart)
    monkeypatch.setattr(db, "upsert_troubleshooting_chart", fake_upsert_chart)

    admin_token = sign_admin_token()
    headers = {"Authorization": f"Bearer {admin_token}"}

    async def _run():
        transport = httpx.ASGITransport(app=app)
        async with httpx.AsyncClient(transport=transport, base_url="http://testserver") as client:
            for st in ("new", "replied", "follow_up", "closed"):
                r = await client.patch("/api/admin/leads/lead-1", headers=headers, json={"status": st})
                assert r.status_code == 200
                assert r.json()["lead"]["status"] == st

            tag_r = await client.patch("/api/admin/leads/lead-1/tag", headers=headers, json={"problemCategory": "foam"})
            assert tag_r.status_code == 200
            assert tag_r.json()["lead"]["problemCategory"] == "foam"

            list_r = await client.get("/api/admin/troubleshooting-chart", headers=headers)
            assert list_r.status_code == 200
            assert list_r.json()["items"][0]["id"] == "settling"

            put_r = await client.put(
                "/api/admin/troubleshooting-chart/foam",
                headers=headers,
                json={"title": "Foam", "explanation": "3-4 lines", "caseStudies": [], "videoUrl": None, "isDefault": False},
            )
            assert put_r.status_code == 200
            assert put_r.json()["item"]["id"] == "foam"

    asyncio.run(_run())


def test_phase3_transcription_and_translation(monkeypatch):
    from backend.app import transcription_service
    from backend.app.security import sign_admin_token

    mp3 = transcription_service.cloudinary_audio_url(
        {
            "mediaKind": "video",
            "secureUrl": "https://res.cloudinary.com/t3xfqczk/video/upload/v1/superweld/query-media/sv30.mp4",
        }
    )
    assert mp3 == "https://res.cloudinary.com/t3xfqczk/video/upload/f_mp3,q_auto/v1/superweld/query-media/sv30.mp3"

    lead_state = {
        "id": "lead-tr-1",
        "originalText": "टैंक में बहुत झाग आ रहा है",
        "mediaFiles": [
            {
                "publicId": "superweld/query-media/voice1",
                "secureUrl": "https://res.cloudinary.com/t3xfqczk/video/upload/v1/superweld/query-media/voice1.webm",
                "resourceType": "video",
                "mediaKind": "audio",
                "bytes": 5000,
            }
        ],
    }

    async def fake_get_lead(lead_id: str):
        return lead_state if lead_id == "lead-tr-1" else None

    async def fake_update_tr(lead_id: str, lang, translated, media):
        lead_state["detectedLanguage"] = lang
        lead_state["translatedText"] = translated
        lead_state["mediaFiles"] = media

    async def fake_list_leads():
        return [lead_state]

    async def fake_translate_text(_text: str):
        return {"detectedLanguage": "Hindi", "englishTranslation": "There is heavy foam in the tank"}

    async def fake_transcribe_media(_item: dict):
        return {
            "detectedLanguage": "Hindi",
            "originalTranscript": "एरेशन टैंक में सफेद झाग है",
            "englishTranslation": "There is white foam in the aeration tank",
        }

    monkeypatch.setattr(db, "get_query_lead", fake_get_lead)
    monkeypatch.setattr(db, "update_query_lead_translation", fake_update_tr)
    monkeypatch.setattr(db, "list_leads", fake_list_leads)
    monkeypatch.setattr(transcription_service, "translate_text_to_english", fake_translate_text)
    monkeypatch.setattr(transcription_service, "transcribe_and_translate_media", fake_transcribe_media)

    admin_token = sign_admin_token()
    headers = {"Authorization": f"Bearer {admin_token}"}

    async def _run():
        transport = httpx.ASGITransport(app=app)
        async with httpx.AsyncClient(transport=transport, base_url="http://testserver") as client:
            r = await client.post("/api/admin/leads/lead-tr-1/retranslate", headers=headers)
            assert r.status_code == 200
            updated = r.json()["lead"]
            assert updated["detectedLanguage"] == "Hindi"
            assert "heavy foam" in updated["translatedText"]
            assert updated["mediaFiles"][0]["originalTranscript"] == "एरेशन टैंक में सफेद झाग है"
            assert updated["mediaFiles"][0]["englishTranslation"] == "There is white foam in the aeration tank"

    asyncio.run(_run())


def test_optional_email_and_user_thank_you(monkeypatch):
    stored_leads: dict[str, dict] = {}
    thank_you_calls: list[str] = []

    async def fake_get_setting(_key: str, default: str = "") -> str:
        return default

    async def fake_create_query_lead(lead: dict) -> None:
        stored_leads[lead["id"]] = lead

    async def fake_get_troubleshooting_reply(_category):
        return {"category": "other", "title": "General", "explanation": "Ex", "caseStudies": [], "videoUrl": None, "matched": False}

    async def fake_send_email(*_args, **_kwargs):
        return {"emailDispatched": False}

    async def fake_send_wa(*_args, **_kwargs):
        return {"whatsappDispatched": False}

    async def fake_bg(*_args, **_kwargs):
        return None

    async def fake_user_confirm(lead: dict):
        thank_you_calls.append(lead["email"])
        return {"userEmailDispatched": True}

    monkeypatch.setattr(db, "get_setting", fake_get_setting)
    monkeypatch.setattr(db, "create_query_lead", fake_create_query_lead)
    monkeypatch.setattr(db, "get_troubleshooting_reply", fake_get_troubleshooting_reply)
    monkeypatch.setattr("backend.app.routers.public.send_query_lead_alert", fake_send_email)
    monkeypatch.setattr("backend.app.routers.public.send_whatsapp_team_alert", fake_send_wa)
    monkeypatch.setattr("backend.app.routers.public.send_query_user_confirmation", fake_send_email)
    monkeypatch.setattr("backend.app.routers.public.process_lead_transcription_and_translation", fake_bg)
    monkeypatch.setattr("backend.app.routers.public.send_query_user_confirmation", fake_user_confirm)
    monkeypatch.setattr(settings, "RECAPTCHA_SECRET_KEY", "")

    async def _run():
        transport = httpx.ASGITransport(app=app)
        async with httpx.AsyncClient(transport=transport, base_url="http://testserver") as client:
            bad = await client.post(
                "/api/query-leads",
                json={"phone": "+919818588486", "email": "not-an-email", "descriptionText": "Foam", "consentGiven": True},
            )
            assert bad.status_code == 400

            ok = await client.post(
                "/api/query-leads",
                json={"phone": "+919818588486", "email": "Operator@Example.com", "descriptionText": "Foam", "consentGiven": True},
            )
            assert ok.status_code == 201
            lead_id = ok.json()["leadId"]
            assert stored_leads[lead_id]["email"] == "operator@example.com"
            assert thank_you_calls == ["operator@example.com"]

    asyncio.run(_run())


def test_query_email_templates_include_superweld_logo():
    from backend.app.zoho_mail import (
        SUPERWELD_LOGO_URL,
        build_query_lead_email_html,
        build_query_user_email_html,
    )

    sample_lead = {
        "id": "lead-tpl-1",
        "phone": "+919818588486",
        "email": "operator@example.com",
        "plantType": "stp",
        "problemCategory": "settling",
        "ipCity": "Pune",
        "ipCountry": "India",
        "originalText": "SV30 not settling",
        "mediaFiles": [
            {"mediaKind": "photo", "originalName": "sv30.webp", "secureUrl": "https://res.cloudinary.com/t3xfqczk/image/upload/sv30.webp"}
        ],
    }
    team_html = build_query_lead_email_html(sample_lead, "https://example.com/admin?leadId=lead-tpl-1", is_expert_request=True)
    assert SUPERWELD_LOGO_URL in team_html
    assert "PRIORITY: EXPERT REQUESTED" in team_html
    assert "Open Lead in Dashboard" in team_html
    assert "https://wa.me/919818588486" in team_html
    assert "Plant Type" not in team_html
    assert "Problem Category" not in team_html

    user_html = build_query_user_email_html(sample_lead)
    assert SUPERWELD_LOGO_URL in user_html
    assert "QUERY RECEIVED" in user_html
    assert "lead-tpl-1" not in user_html
    assert "Reference ID" not in user_html
    assert "Plant Type" not in user_html
    assert "Problem Area" not in user_html
    assert "Message Us on WhatsApp" in user_html

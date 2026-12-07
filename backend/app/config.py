import os
import secrets
from pathlib import Path
from dotenv import load_dotenv

ROOT_DIR = Path(__file__).resolve().parents[2]
load_dotenv(ROOT_DIR / ".env")


class Settings:
    DATABASE_URL: str = os.getenv("DATABASE_URL", "").strip()
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "").strip()
    ADMIN_PASSCODE: str = os.getenv("ADMIN_PASSCODE", "").strip()
    SESSION_SECRET: str = os.getenv("SESSION_SECRET", "").strip() or secrets.token_hex(32)
    PORT: int = int(os.getenv("FASTAPI_PORT", os.getenv("PORT", "8000")))
    APP_URL: str = (
        ""
        if os.getenv("APP_URL", "").strip() in ("", "MY_APP_URL")
        else os.getenv("APP_URL", "").strip().rstrip("/")
    )

    # Zoho OAuth 2.0 Mail Settings
    ZOHO_DOMAIN_REGION: str = os.getenv("ZOHO_DOMAIN_REGION", "in").strip() or "in"
    ZOHO_CLIENT_ID: str = os.getenv("ZOHO_CLIENT_ID", "").strip()
    ZOHO_CLIENT_SECRET: str = os.getenv("ZOHO_CLIENT_SECRET", "").strip()
    ZOHO_REFRESH_TOKEN: str = os.getenv("ZOHO_REFRESH_TOKEN", "").strip()
    ZOHO_ACCOUNT_ID: str = os.getenv("ZOHO_ACCOUNT_ID", "").strip()
    ZOHO_FROM_ADDRESS: str = os.getenv("ZOHO_FROM_ADDRESS", "").strip()
    ZOHO_FROM_NAME: str = os.getenv("ZOHO_FROM_NAME", "JAL GURU").strip() or "JAL GURU"
    NOTIFY_TEAM_EMAIL: str = os.getenv("NOTIFY_TEAM_EMAIL", "").strip()

    # Google reCAPTCHA v2
    RECAPTCHA_SECRET_KEY: str = os.getenv("RECAPTCHA_SECRET_KEY", "").strip()

    # Cloudinary (Media Storage up to 100 MB + WebP delivery)
    CLOUDINARY_CLOUD_NAME: str = os.getenv("CLOUDINARY_CLOUD_NAME", "").strip()
    CLOUDINARY_API_KEY: str = os.getenv("CLOUDINARY_API_KEY", "").strip()
    CLOUDINARY_API_SECRET: str = os.getenv("CLOUDINARY_API_SECRET", "").strip()
    CLOUDINARY_FOLDER: str = os.getenv("CLOUDINARY_FOLDER", "superweld/query-media").strip() or "superweld/query-media"

    # WhatsApp Team Notification Webhook / API
    WHATSAPP_WEBHOOK_URL: str = os.getenv("WHATSAPP_WEBHOOK_URL", "").strip()
    WHATSAPP_API_TOKEN: str = os.getenv("WHATSAPP_API_TOKEN", "").strip()
    NOTIFY_TEAM_WHATSAPP: str = os.getenv("NOTIFY_TEAM_WHATSAPP", "").strip()


settings = Settings()

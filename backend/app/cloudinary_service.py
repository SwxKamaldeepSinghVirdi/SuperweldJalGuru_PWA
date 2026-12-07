import hashlib
import re
import time
from typing import Any, Literal, Optional
from urllib.parse import urlparse
from .config import settings

MAX_MEDIA_BYTES = 104_857_600  # 100 MB


def is_cloudinary_configured() -> bool:
    return bool(
        settings.CLOUDINARY_CLOUD_NAME
        and settings.CLOUDINARY_API_KEY
        and settings.CLOUDINARY_API_SECRET
    )


def sign_upload_params(
    resource_type: Literal["image", "video", "raw"] = "image",
) -> dict[str, Any]:
    """Generate a short-lived Cloudinary upload signature for direct browser uploads."""
    if not is_cloudinary_configured():
        raise RuntimeError("Cloudinary credentials are not configured.")

    timestamp = int(time.time())
    folder = settings.CLOUDINARY_FOLDER.strip("/")
    params_to_sign = f"folder={folder}&timestamp={timestamp}{settings.CLOUDINARY_API_SECRET}"
    signature = hashlib.sha1(params_to_sign.encode("utf-8")).hexdigest()

    return {
        "cloudName": settings.CLOUDINARY_CLOUD_NAME,
        "apiKey": settings.CLOUDINARY_API_KEY,
        "timestamp": timestamp,
        "signature": signature,
        "folder": folder,
        "resourceType": resource_type,
        "maxFileSize": MAX_MEDIA_BYTES,
        "uploadUrl": f"https://api.cloudinary.com/v1_1/{settings.CLOUDINARY_CLOUD_NAME}/{resource_type}/upload",
    }


def validate_cloudinary_media(media_items: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Verify submitted Cloudinary URLs/publicIds belong to this account and fit within 100 MB."""
    cloud_name = settings.CLOUDINARY_CLOUD_NAME
    folder = settings.CLOUDINARY_FOLDER.strip("/")
    validated: list[dict[str, Any]] = []

    for item in media_items[:8]:
        url = str(item.get("secureUrl") or "").strip()
        public_id = str(item.get("publicId") or "").strip()
        size_bytes = int(item.get("bytes") or 0)
        resource_type = str(item.get("resourceType") or "image")
        media_kind = str(item.get("mediaKind") or "photo")
        fmt = str(item.get("format") or "").strip()
        original_name = str(item.get("originalName") or "upload").strip()[:160]

        if not url or not public_id:
            raise ValueError("Uploaded media item is missing secureUrl or publicId.")
        if size_bytes < 0 or size_bytes > MAX_MEDIA_BYTES:
            raise ValueError("Each uploaded file must be 100 MB or smaller.")

        parsed = urlparse(url)
        if parsed.scheme != "https" or parsed.netloc != "res.cloudinary.com":
            raise ValueError("Invalid Cloudinary media host.")

        if cloud_name:
            expected_prefix = f"/{cloud_name}/"
            if not parsed.path.startswith(expected_prefix):
                raise ValueError("Media URL does not match configured Cloudinary cloud.")
            if folder and not public_id.startswith(f"{folder}/"):
                raise ValueError("Media publicId does not match configured Cloudinary folder.")

        validated.append(
            {
                "publicId": public_id,
                "secureUrl": url,
                "webpUrl": to_webp_url(url) if resource_type == "image" else url,
                "resourceType": resource_type,
                "mediaKind": media_kind,
                "format": fmt,
                "bytes": size_bytes,
                "originalName": original_name,
            }
        )

    return validated


def to_webp_url(secure_url: str) -> str:
    """Inject Cloudinary WebP + auto quality delivery transformation for images."""
    if not secure_url or "/upload/" not in secure_url:
        return secure_url
    if re.search(r"/upload/[^/]*f_webp", secure_url):
        return secure_url
    return secure_url.replace("/upload/", "/upload/f_webp,q_auto/", 1)

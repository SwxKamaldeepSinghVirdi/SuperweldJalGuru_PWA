import asyncio
import json
from datetime import datetime, timezone
from typing import Any, Callable, Optional, TypeVar
from psycopg_pool import ConnectionPool
from .config import settings

T = TypeVar("T")

SCHEMA_SQL = """
CREATE TABLE IF NOT EXISTS kb_problems (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  published BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  payload JSONB NOT NULL
);

CREATE TABLE IF NOT EXISTS kb_products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  published BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  payload JSONB NOT NULL
);

CREATE TABLE IF NOT EXISTS kb_comics (
  id TEXT PRIMARY KEY,
  episode_number INT NOT NULL,
  published BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  payload JSONB NOT NULL
);

CREATE TABLE IF NOT EXISTS kb_question_bank (
  id TEXT PRIMARY KEY,
  question_key TEXT NOT NULL,
  published BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  payload JSONB NOT NULL
);

CREATE TABLE IF NOT EXISTS kb_version_history (
  id TEXT PRIMARY KEY,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  entity_title TEXT NOT NULL,
  action TEXT NOT NULL,
  summary TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS leads (
  id TEXT PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  status TEXT NOT NULL DEFAULT 'new',
  name TEXT NOT NULL,
  company TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  city TEXT NOT NULL,
  consent_given BOOLEAN NOT NULL DEFAULT TRUE,
  plant_type TEXT NOT NULL,
  tank_volume_kl NUMERIC NOT NULL,
  description_text TEXT NOT NULL DEFAULT '',
  voice_transcript TEXT,
  selected_symptom_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  readings JSONB NOT NULL DEFAULT '{}'::jsonb,
  photo_thumbnails JSONB NOT NULL DEFAULT '[]'::jsonb,
  report JSONB NOT NULL,
  notifications JSONB NOT NULL
);

CREATE TABLE IF NOT EXISTS operator_users (
  id TEXT PRIMARY KEY,
  phone TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  company TEXT NOT NULL,
  city TEXT NOT NULL,
  email TEXT,
  consent_given BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_login_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS analytics_state (
  id INT PRIMARY KEY DEFAULT 1,
  total_visits INT NOT NULL DEFAULT 0,
  completed_diagnoses INT NOT NULL DEFAULT 0,
  ai_calls_count INT NOT NULL DEFAULT 0,
  problem_hits JSONB NOT NULL DEFAULT '{}'::jsonb,
  product_hits JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE IF NOT EXISTS admin_auth (
  id INT PRIMARY KEY DEFAULT 1,
  salt TEXT NOT NULL,
  hash TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS diagnosis_sessions (
  id TEXT PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  plant_type TEXT NOT NULL,
  industry_sector TEXT,
  tank_volume_kl NUMERIC NOT NULL DEFAULT 100,
  language TEXT NOT NULL DEFAULT 'en',
  preferred_language TEXT,
  description_text TEXT NOT NULL DEFAULT '',
  voice_transcript TEXT,
  guided_answers JSONB NOT NULL DEFAULT '{}'::jsonb,
  selected_symptom_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  readings JSONB NOT NULL DEFAULT '{}'::jsonb,
  photo_count INT NOT NULL DEFAULT 0,
  routing_mode TEXT NOT NULL DEFAULT 'predefined',
  report JSONB NOT NULL,
  has_contact_details BOOLEAN NOT NULL DEFAULT FALSE,
  lead_id TEXT
);

CREATE TABLE IF NOT EXISTS app_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
"""


def _build_conninfo(raw_url: str) -> str:
    if not raw_url:
        return ""
    if "sslmode=" in raw_url:
        return raw_url
    if "localhost" in raw_url or "127.0.0.1" in raw_url:
        return raw_url
    sep = "&" if "?" in raw_url else "?"
    return f"{raw_url}{sep}sslmode=require"


class Database:
    def __init__(self) -> None:
        self.pool: Optional[ConnectionPool] = None

    async def connect(self) -> None:
        conninfo = _build_conninfo(settings.DATABASE_URL)
        if not conninfo:
            raise RuntimeError("DATABASE_URL is not configured.")

        def _init() -> ConnectionPool:
            pool = ConnectionPool(conninfo=conninfo, min_size=1, max_size=5, open=True)
            with pool.connection() as conn:
                conn.execute(SCHEMA_SQL)
            return pool

        self.pool = await asyncio.to_thread(_init)

    async def close(self) -> None:
        if self.pool is not None:
            pool = self.pool
            self.pool = None
            await asyncio.to_thread(pool.close)

    def _pool(self) -> ConnectionPool:
        if self.pool is None:
            raise RuntimeError("Database pool is not initialized.")
        return self.pool

    async def _run(self, fn: Callable[[Any], T]) -> T:
        pool = self._pool()

        def _exec() -> T:
            with pool.connection() as conn:
                return fn(conn)

        return await asyncio.to_thread(_exec)

    async def get_kb(self, published_only: bool = True) -> dict[str, Any]:
        where = "WHERE published = TRUE" if published_only else ""

        def _q(conn: Any) -> dict[str, Any]:
            probs = conn.execute(f"SELECT payload FROM kb_problems {where} ORDER BY id ASC").fetchall()
            prods = conn.execute(f"SELECT payload FROM kb_products {where} ORDER BY id ASC").fetchall()
            comics = conn.execute(f"SELECT payload FROM kb_comics {where} ORDER BY episode_number ASC").fetchall()
            qbank = conn.execute(f"SELECT payload FROM kb_question_bank {where} ORDER BY id ASC").fetchall()
            return {
                "problems": [r[0] for r in probs],
                "products": [r[0] for r in prods],
                "comics": [r[0] for r in comics],
                "questionBank": [r[0] for r in qbank],
            }

        return await self._run(_q)

    async def get_version_history(self) -> list[dict[str, Any]]:
        def _q(conn: Any) -> list[dict[str, Any]]:
            rows = conn.execute(
                "SELECT id, timestamp, entity_type, entity_id, entity_title, action, summary "
                "FROM kb_version_history ORDER BY timestamp DESC LIMIT 200"
            ).fetchall()
            return [
                {
                    "id": r[0],
                    "timestamp": r[1].isoformat() if isinstance(r[1], datetime) else str(r[1]),
                    "entityType": r[2],
                    "entityId": r[3],
                    "entityTitle": r[4],
                    "action": r[5],
                    "summary": r[6],
                }
                for r in rows
            ]

        return await self._run(_q)

    def _insert_version(self, conn: Any, ver: dict[str, Any]) -> None:
        conn.execute(
            """
            INSERT INTO kb_version_history (id, timestamp, entity_type, entity_id, entity_title, action, summary)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
            ON CONFLICT (id) DO NOTHING
            """,
            (
                ver["id"],
                ver["timestamp"],
                ver["entityType"],
                ver["entityId"],
                ver["entityTitle"],
                ver["action"],
                ver["summary"],
            ),
        )

    async def upsert_problem(self, item: dict[str, Any]) -> tuple[dict[str, Any], list[dict[str, Any]]]:
        now = datetime.now(timezone.utc).isoformat()
        updated = {**item, "updatedAt": now}

        def _q(conn: Any) -> None:
            existing = conn.execute("SELECT 1 FROM kb_problems WHERE id = %s", (updated["id"],)).fetchone()
            action = "updated" if existing else "created"
            conn.execute(
                """
                INSERT INTO kb_problems (id, slug, published, updated_at, payload)
                VALUES (%s, %s, %s, %s, %s::jsonb)
                ON CONFLICT (id) DO UPDATE SET
                  slug = EXCLUDED.slug,
                  published = EXCLUDED.published,
                  updated_at = EXCLUDED.updated_at,
                  payload = EXCLUDED.payload
                """,
                (updated["id"], updated.get("slug", updated["id"]), bool(updated.get("published", True)), now, json.dumps(updated)),
            )
            self._insert_version(
                conn,
                {
                    "id": f"ver-{int(datetime.now(timezone.utc).timestamp() * 1000):x}",
                    "timestamp": now,
                    "entityType": "problem",
                    "entityId": updated["id"],
                    "entityTitle": updated["name"]["en"],
                    "action": action if updated.get("published", True) else "unpublished",
                    "summary": f"{action} problem ({'published' if updated.get('published', True) else 'draft'})",
                },
            )

        await self._run(_q)
        return updated, await self.get_version_history()

    async def upsert_product(self, item: dict[str, Any]) -> tuple[dict[str, Any], list[dict[str, Any]]]:
        now = datetime.now(timezone.utc).isoformat()
        updated = {**item, "updatedAt": now}

        def _q(conn: Any) -> None:
            existing = conn.execute("SELECT 1 FROM kb_products WHERE id = %s", (updated["id"],)).fetchone()
            action = "updated" if existing else "created"
            conn.execute(
                """
                INSERT INTO kb_products (id, name, category, published, updated_at, payload)
                VALUES (%s, %s, %s, %s, %s, %s::jsonb)
                ON CONFLICT (id) DO UPDATE SET
                  name = EXCLUDED.name,
                  category = EXCLUDED.category,
                  published = EXCLUDED.published,
                  updated_at = EXCLUDED.updated_at,
                  payload = EXCLUDED.payload
                """,
                (
                    updated["id"],
                    updated["name"],
                    updated.get("category", ""),
                    bool(updated.get("published", True)),
                    now,
                    json.dumps(updated),
                ),
            )
            self._insert_version(
                conn,
                {
                    "id": f"ver-{int(datetime.now(timezone.utc).timestamp() * 1000):x}",
                    "timestamp": now,
                    "entityType": "product",
                    "entityId": updated["id"],
                    "entityTitle": updated["name"],
                    "action": action if updated.get("published", True) else "unpublished",
                    "summary": f"{action} product ({'published' if updated.get('published', True) else 'draft'})",
                },
            )

        await self._run(_q)
        return updated, await self.get_version_history()

    async def upsert_comic(self, item: dict[str, Any]) -> tuple[dict[str, Any], list[dict[str, Any]]]:
        now = datetime.now(timezone.utc).isoformat()
        updated = {**item, "updatedAt": now}

        def _q(conn: Any) -> None:
            existing = conn.execute("SELECT 1 FROM kb_comics WHERE id = %s", (updated["id"],)).fetchone()
            action = "updated" if existing else "created"
            conn.execute(
                """
                INSERT INTO kb_comics (id, episode_number, published, updated_at, payload)
                VALUES (%s, %s, %s, %s, %s::jsonb)
                ON CONFLICT (id) DO UPDATE SET
                  episode_number = EXCLUDED.episode_number,
                  published = EXCLUDED.published,
                  updated_at = EXCLUDED.updated_at,
                  payload = EXCLUDED.payload
                """,
                (
                    updated["id"],
                    int(updated.get("episodeNumber", 1)),
                    bool(updated.get("published", True)),
                    now,
                    json.dumps(updated),
                ),
            )
            self._insert_version(
                conn,
                {
                    "id": f"ver-{int(datetime.now(timezone.utc).timestamp() * 1000):x}",
                    "timestamp": now,
                    "entityType": "comic",
                    "entityId": updated["id"],
                    "entityTitle": updated["title"]["en"],
                    "action": action if updated.get("published", True) else "unpublished",
                    "summary": f"{action} comic strip ({'published' if updated.get('published', True) else 'draft'})",
                },
            )

        await self._run(_q)
        return updated, await self.get_version_history()

    async def upsert_question(self, item: dict[str, Any]) -> tuple[dict[str, Any], list[dict[str, Any]]]:
        now = datetime.now(timezone.utc).isoformat()
        updated = {**item, "updatedAt": now}

        def _q(conn: Any) -> None:
            existing = conn.execute("SELECT 1 FROM kb_question_bank WHERE id = %s", (updated["id"],)).fetchone()
            action = "updated" if existing else "created"
            conn.execute(
                """
                INSERT INTO kb_question_bank (id, question_key, published, updated_at, payload)
                VALUES (%s, %s, %s, %s, %s::jsonb)
                ON CONFLICT (id) DO UPDATE SET
                  question_key = EXCLUDED.question_key,
                  published = EXCLUDED.published,
                  updated_at = EXCLUDED.updated_at,
                  payload = EXCLUDED.payload
                """,
                (
                    updated["id"],
                    updated.get("questionKey", updated["id"]),
                    bool(updated.get("published", True)),
                    now,
                    json.dumps(updated),
                ),
            )
            self._insert_version(
                conn,
                {
                    "id": f"ver-{int(datetime.now(timezone.utc).timestamp() * 1000):x}",
                    "timestamp": now,
                    "entityType": "question",
                    "entityId": updated["id"],
                    "entityTitle": updated["question"]["en"],
                    "action": action if updated.get("published", True) else "unpublished",
                    "summary": f"{action} question bank entry ({'published' if updated.get('published', True) else 'draft'})",
                },
            )

        await self._run(_q)
        return updated, await self.get_version_history()

    async def delete_question(self, question_id: str) -> tuple[bool, list[dict[str, Any]]]:
        now = datetime.now(timezone.utc).isoformat()

        def _q(conn: Any) -> bool:
            row = conn.execute("SELECT payload FROM kb_question_bank WHERE id = %s", (question_id,)).fetchone()
            if not row:
                return False
            res = conn.execute("DELETE FROM kb_question_bank WHERE id = %s", (question_id,))
            if (res.rowcount or 0) > 0:
                title = row[0].get("question", {}).get("en", question_id) if isinstance(row[0], dict) else question_id
                self._insert_version(
                    conn,
                    {
                        "id": f"ver-{int(datetime.now(timezone.utc).timestamp() * 1000):x}",
                        "timestamp": now,
                        "entityType": "question",
                        "entityId": question_id,
                        "entityTitle": title,
                        "action": "deleted",
                        "summary": "deleted question bank entry",
                    },
                )
                return True
            return False

        deleted = await self._run(_q)
        return deleted, await self.get_version_history()

    async def list_leads(self) -> list[dict[str, Any]]:
        def _q(conn: Any) -> list[dict[str, Any]]:
            rows = conn.execute(
                """
                SELECT id, created_at, status, name, company, phone, email, city, consent_given,
                       plant_type, tank_volume_kl, description_text, voice_transcript,
                       selected_symptom_ids, readings, photo_thumbnails, report, notifications
                FROM leads ORDER BY created_at DESC
                """
            ).fetchall()
            return [
                {
                    "id": r[0],
                    "createdAt": r[1].isoformat() if isinstance(r[1], datetime) else str(r[1]),
                    "status": r[2],
                    "name": r[3],
                    "company": r[4],
                    "phone": r[5],
                    "email": r[6],
                    "city": r[7],
                    "consentGiven": r[8],
                    "plantType": r[9],
                    "tankVolumeKL": float(r[10]),
                    "descriptionText": r[11],
                    "voiceTranscript": r[12],
                    "selectedSymptomIds": r[13] or [],
                    "readings": r[14] or {},
                    "photoThumbnails": r[15] or [],
                    "report": r[16],
                    "notifications": r[17],
                }
                for r in rows
            ]

        return await self._run(_q)

    async def create_lead(self, lead: dict[str, Any]) -> None:
        def _q(conn: Any) -> None:
            conn.execute(
                """
                INSERT INTO leads (
                  id, created_at, status, name, company, phone, email, city, consent_given,
                  plant_type, tank_volume_kl, description_text, voice_transcript,
                  selected_symptom_ids, readings, photo_thumbnails, report, notifications
                ) VALUES (
                  %s, %s, %s, %s, %s, %s, %s, %s, %s,
                  %s, %s, %s, %s,
                  %s::jsonb, %s::jsonb, %s::jsonb, %s::jsonb, %s::jsonb
                )
                """,
                (
                    lead["id"],
                    lead["createdAt"],
                    lead["status"],
                    lead["name"],
                    lead["company"],
                    lead["phone"],
                    lead["email"],
                    lead["city"],
                    lead["consentGiven"],
                    lead["plantType"],
                    lead["tankVolumeKL"],
                    lead["descriptionText"],
                    lead.get("voiceTranscript"),
                    json.dumps(lead.get("selectedSymptomIds", [])),
                    json.dumps(lead.get("readings", {})),
                    json.dumps(lead.get("photoThumbnails", [])),
                    json.dumps(lead["report"]),
                    json.dumps(lead["notifications"]),
                ),
            )

        await self._run(_q)

    async def update_lead_status(self, lead_id: str, status: str) -> Optional[dict[str, Any]]:
        await self._run(lambda conn: conn.execute("UPDATE leads SET status = %s WHERE id = %s", (status, lead_id)))
        leads = await self.list_leads()
        return next((l for l in leads if l["id"] == lead_id), None)

    async def delete_lead(self, lead_id: str) -> bool:
        def _q(conn: Any) -> bool:
            res = conn.execute("DELETE FROM leads WHERE id = %s", (lead_id,))
            return (res.rowcount or 0) > 0

        return await self._run(_q)

    async def delete_leads_by_contact(self, phone_last10: str, email_lower: str) -> int:
        def _q(conn: Any) -> int:
            res = conn.execute(
                """
                DELETE FROM leads
                WHERE LOWER(email) = %s
                  AND RIGHT(regexp_replace(phone, '\\D', '', 'g'), 10) = %s
                """,
                (email_lower, phone_last10),
            )
            return res.rowcount or 0

        return await self._run(_q)

    async def find_user_by_phone(self, phone: str) -> Optional[dict[str, Any]]:
        def _q(conn: Any) -> Optional[dict[str, Any]]:
            row = conn.execute(
                "SELECT id, phone, name, company, city, email, consent_given, created_at, last_login_at "
                "FROM operator_users WHERE phone = %s",
                (phone,),
            ).fetchone()
            if not row:
                return None
            return {
                "id": row[0],
                "phone": row[1],
                "name": row[2],
                "company": row[3],
                "city": row[4],
                "email": row[5],
                "consentGiven": row[6],
                "createdAt": row[7].isoformat() if isinstance(row[7], datetime) else str(row[7]),
                "lastLoginAt": row[8].isoformat() if isinstance(row[8], datetime) else str(row[8]),
            }

        return await self._run(_q)

    async def upsert_user(self, user: dict[str, Any]) -> None:
        def _q(conn: Any) -> None:
            conn.execute(
                """
                INSERT INTO operator_users (id, phone, name, company, city, email, consent_given, created_at, last_login_at)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
                ON CONFLICT (phone) DO UPDATE SET
                  name = EXCLUDED.name,
                  company = EXCLUDED.company,
                  city = EXCLUDED.city,
                  email = EXCLUDED.email,
                  consent_given = EXCLUDED.consent_given,
                  last_login_at = EXCLUDED.last_login_at
                """,
                (
                    user["id"],
                    user["phone"],
                    user["name"],
                    user["company"],
                    user["city"],
                    user.get("email"),
                    user["consentGiven"],
                    user["createdAt"],
                    user["lastLoginAt"],
                ),
            )

        await self._run(_q)

    async def get_analytics(self) -> dict[str, Any]:
        def _q(conn: Any) -> dict[str, Any]:
            row = conn.execute(
                "SELECT total_visits, completed_diagnoses, ai_calls_count, problem_hits, product_hits "
                "FROM analytics_state WHERE id = 1"
            ).fetchone()
            if not row:
                return {
                    "totalVisits": 0,
                    "completedDiagnoses": 0,
                    "aiCallsCount": 0,
                    "problemHits": {},
                    "productHits": {},
                }
            return {
                "totalVisits": row[0],
                "completedDiagnoses": row[1],
                "aiCallsCount": row[2],
                "problemHits": row[3] or {},
                "productHits": row[4] or {},
            }

        return await self._run(_q)

    async def increment_visits(self) -> None:
        await self._run(lambda conn: conn.execute("UPDATE analytics_state SET total_visits = total_visits + 1 WHERE id = 1"))

    async def increment_ai_calls(self) -> None:
        await self._run(lambda conn: conn.execute("UPDATE analytics_state SET ai_calls_count = ai_calls_count + 1 WHERE id = 1"))

    async def record_diagnosis_analytics(self, report: dict[str, Any], selected_ids: list[str]) -> None:
        state = await self.get_analytics()
        problem_hits = dict(state["problemHits"])
        product_hits = dict(state["productHits"])
        for pid in selected_ids:
            problem_hits[pid] = int(problem_hits.get(pid, 0)) + 1
        for prod in report.get("recommendedProducts", []):
            prod_id = prod["productId"]
            product_hits[prod_id] = int(product_hits.get(prod_id, 0)) + 1

        def _q(conn: Any) -> None:
            conn.execute(
                """
                UPDATE analytics_state
                SET completed_diagnoses = completed_diagnoses + 1,
                    problem_hits = %s::jsonb,
                    product_hits = %s::jsonb
                WHERE id = 1
                """,
                (json.dumps(problem_hits), json.dumps(product_hits)),
            )

        await self._run(_q)

    async def get_admin_auth(self) -> Optional[dict[str, str]]:
        def _q(conn: Any) -> Optional[dict[str, str]]:
            row = conn.execute("SELECT salt, hash FROM admin_auth WHERE id = 1").fetchone()
            return {"salt": row[0], "hash": row[1]} if row else None

        return await self._run(_q)

    async def save_admin_auth(self, salt: str, hashed: str) -> None:
        await self._run(
            lambda conn: conn.execute(
                """
                INSERT INTO admin_auth (id, salt, hash)
                VALUES (1, %s, %s)
                ON CONFLICT (id) DO UPDATE SET salt = EXCLUDED.salt, hash = EXCLUDED.hash
                """,
                (salt, hashed),
            )
        )

    async def create_diagnosis_session(self, session: dict[str, Any]) -> None:
        def _q(conn: Any) -> None:
            conn.execute(
                """
                INSERT INTO diagnosis_sessions (
                  id, created_at, plant_type, industry_sector, tank_volume_kl,
                  language, preferred_language, description_text, voice_transcript,
                  guided_answers, selected_symptom_ids, readings, photo_count,
                  routing_mode, report, has_contact_details, lead_id
                )
                VALUES (
                  %s, %s, %s, %s, %s,
                  %s, %s, %s, %s,
                  %s::jsonb, %s::jsonb, %s::jsonb, %s,
                  %s, %s::jsonb, %s, %s
                )
                ON CONFLICT (id) DO UPDATE SET
                  plant_type = EXCLUDED.plant_type,
                  industry_sector = EXCLUDED.industry_sector,
                  tank_volume_kl = EXCLUDED.tank_volume_kl,
                  language = EXCLUDED.language,
                  preferred_language = EXCLUDED.preferred_language,
                  description_text = EXCLUDED.description_text,
                  guided_answers = EXCLUDED.guided_answers,
                  selected_symptom_ids = EXCLUDED.selected_symptom_ids,
                  readings = EXCLUDED.readings,
                  photo_count = EXCLUDED.photo_count,
                  routing_mode = EXCLUDED.routing_mode,
                  report = EXCLUDED.report
                """,
                (
                    session["id"],
                    session["createdAt"],
                    session["plantType"],
                    session.get("industrySector"),
                    session.get("tankVolumeKL", 100),
                    session.get("language", "en"),
                    session.get("preferredLanguage"),
                    session.get("descriptionText", ""),
                    session.get("voiceTranscript"),
                    json.dumps(session.get("guidedAnswers") or {}),
                    json.dumps(session.get("selectedSymptomIds") or []),
                    json.dumps(session.get("readings") or {}),
                    int(session.get("photoCount", 0)),
                    session.get("routingMode", "predefined"),
                    json.dumps(session["report"]),
                    bool(session.get("hasContactDetails", False)),
                    session.get("leadId"),
                ),
            )

        await self._run(_q)

    async def session_exists(self, session_id: str) -> bool:
        if not session_id:
            return False

        def _q(conn: Any) -> bool:
            row = conn.execute("SELECT 1 FROM diagnosis_sessions WHERE id = %s LIMIT 1", (session_id,)).fetchone()
            return row is not None

        return await self._run(_q)

    async def link_session_to_lead(self, session_id: str, lead_id: str) -> None:
        if not session_id:
            return
        await self._run(
            lambda conn: conn.execute(
                """
                UPDATE diagnosis_sessions
                SET has_contact_details = TRUE, lead_id = %s
                WHERE id = %s
                """,
                (lead_id, session_id),
            )
        )

    async def list_diagnosis_sessions(
        self, limit: int = 200, contact_filter: Optional[str] = None
    ) -> list[dict[str, Any]]:
        def _q(conn: Any) -> list[dict[str, Any]]:
            where_clause = ""
            if contact_filter == "with_contact":
                where_clause = "WHERE has_contact_details = TRUE"
            elif contact_filter == "without_contact":
                where_clause = "WHERE has_contact_details = FALSE"

            rows = conn.execute(
                f"""
                SELECT id, created_at, plant_type, industry_sector, tank_volume_kl,
                       language, preferred_language, description_text, voice_transcript,
                       guided_answers, selected_symptom_ids, readings, photo_count,
                       routing_mode, report, has_contact_details, lead_id
                FROM diagnosis_sessions
                {where_clause}
                ORDER BY created_at DESC
                LIMIT %s
                """,
                (limit,),
            ).fetchall()
            return [
                {
                    "id": r[0],
                    "createdAt": r[1].isoformat() if hasattr(r[1], "isoformat") else str(r[1]),
                    "plantType": r[2],
                    "industrySector": r[3],
                    "tankVolumeKL": float(r[4]) if r[4] is not None else 0,
                    "language": r[5],
                    "preferredLanguage": r[6],
                    "descriptionText": r[7] or "",
                    "voiceTranscript": r[8],
                    "guidedAnswers": r[9] or {},
                    "selectedSymptomIds": r[10] or [],
                    "readings": r[11] or {},
                    "photoCount": int(r[12] or 0),
                    "routingMode": r[13] or "predefined",
                    "report": r[14] or {},
                    "hasContactDetails": bool(r[15]),
                    "leadId": r[16],
                }
                for r in rows
            ]

        return await self._run(_q)

    async def get_setting(self, key: str, default: str = "") -> str:
        def _q(conn: Any) -> str:
            row = conn.execute("SELECT value FROM app_settings WHERE key = %s", (key,)).fetchone()
            return row[0] if row else default

        return await self._run(_q)

    async def set_setting(self, key: str, value: str) -> None:
        await self._run(
            lambda conn: conn.execute(
                """
                INSERT INTO app_settings (key, value, updated_at)
                VALUES (%s, %s, NOW())
                ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()
                """,
                (key, value),
            )
        )


db = Database()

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

CREATE TABLE IF NOT EXISTS troubleshooting_chart (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  explanation TEXT NOT NULL,
  case_studies JSONB NOT NULL DEFAULT '[]'::jsonb,
  video_url TEXT,
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
"""

_LEADS_EXTRA_COLUMNS = [
    ("problem_category", "TEXT"),
    ("media_files", "JSONB NOT NULL DEFAULT '[]'::jsonb"),
    ("original_text", "TEXT NOT NULL DEFAULT ''"),
    ("translated_text", "TEXT"),
    ("detected_language", "TEXT"),
    ("plant_size", "TEXT"),
    ("location", "TEXT"),
    ("industry", "TEXT"),
    ("expert_requested", "BOOLEAN NOT NULL DEFAULT FALSE"),
    ("expert_requested_at", "TIMESTAMPTZ"),
    ("expert_messages", "JSONB NOT NULL DEFAULT '[]'::jsonb"),
    ("ip_country", "TEXT"),
    ("ip_city", "TEXT"),
    ("ip_address", "TEXT"),
]

DEFAULT_TROUBLESHOOTING_ROWS = [
    {
        "id": "settling",
        "title": "Poor SV30 Settling & Sludge Bulking",
        "explanation": (
            "Poor settling is a common problem in biological tanks. "
            "We have solved similar cases at STPs and ETPs by checking dissolved oxygen, F/M ratio, "
            "and filamentous or dispersed growth. See how our team fixed this below."
        ),
        "caseStudies": [
            {
                "id": "cs-settling-1",
                "plantType": "Commercial STP (150 KLD)",
                "problem": "SV30 stayed above 850 mL/L with cloudy clarifier overflow.",
                "whatWeFound": "Low aeration DO (< 1.2 mg/L) and shock organic load caused filamentous bulking.",
                "result": "SV30 dropped to 260 mL/L within 9 days and outlet TSS stabilized below 10 mg/L.",
                "beforePhotoUrl": "/src/assets/images/comic_sludge_settling_1795850513184.jpg",
                "afterPhotoUrl": "/src/assets/images/sludge_clarifier_reference_1795850514868.jpg",
            },
            {
                "id": "cs-settling-2",
                "plantType": "Textile ETP (80 KLD)",
                "problem": "Pin-floc carry-over and poor sludge compaction in secondary clarifier.",
                "whatWeFound": "High sludge age and nutrient imbalance weakened floc formation.",
                "result": "Restored dense floc settling and clear supernatant in 7 days.",
                "beforePhotoUrl": "/src/assets/images/comic_toxic_shock_1795852165785.jpg",
                "afterPhotoUrl": "/src/assets/images/healthy_aeration_tank_1795850513323.jpg",
            },
        ],
        "videoUrl": None,
        "isDefault": True,
    },
    {
        "id": "foam",
        "title": "Persistent Aeration Tank Foaming",
        "explanation": (
            "White or thick brown foam usually points to surfactant overload, young sludge, or Nocardia. "
            "We have resolved foaming across residential STPs and food ETPs without shutting down the plant."
        ),
        "caseStudies": [
            {
                "id": "cs-foam-1",
                "plantType": "Hospitality STP (100 KLD)",
                "problem": "Thick white foam overflowing the aeration basin.",
                "whatWeFound": "Laundry detergent surge and low MLSS (1,100 mg/L) triggered surfactant foaming.",
                "result": "Foam cleared in 4 days after balancing MLSS and targeted bio-augmentation.",
                "beforePhotoUrl": "/src/assets/images/comic_foam_trouble_1795850512467.jpg",
                "afterPhotoUrl": "/src/assets/images/healthy_aeration_tank_1795850513323.jpg",
            }
        ],
        "videoUrl": None,
        "isDefault": True,
    },
    {
        "id": "odour",
        "title": "Foul / Rotten-Egg Odour",
        "explanation": (
            "Rotten-egg or septic odour means anaerobic pockets are forming in equalization or aeration tanks. "
            "We have helped plants eliminate H2S odour quickly by restoring aerobic balance."
        ),
        "caseStudies": [
            {
                "id": "cs-odour-1",
                "plantType": "Residential Township STP (250 KLD)",
                "problem": "Strong H2S smell around collection sump and aeration tank.",
                "whatWeFound": "Dead zones in equalization tank and choked diffusers lowered DO below 0.5 mg/L.",
                "result": "Odour eliminated within 72 hours after aeration tuning and facultative culture dosing.",
                "beforePhotoUrl": "/src/assets/images/comic_rotten_egg_smell_1795850511676.jpg",
                "afterPhotoUrl": "/src/assets/images/healthy_aeration_tank_1795850513323.jpg",
            }
        ],
        "videoUrl": None,
        "isDefault": False,
    },
    {
        "id": "high_cod",
        "title": "High Outlet COD / BOD",
        "explanation": (
            "High outlet COD indicates incomplete biological breakdown or toxic shock to microbes. "
            "Our engineers regularly bring industrial ETPs and STPs back within discharge norms."
        ),
        "caseStudies": [
            {
                "id": "cs-cod-1",
                "plantType": "Food Processing ETP (120 KLD)",
                "problem": "Outlet COD spiked to 420 mg/L despite normal aeration.",
                "whatWeFound": "Oil & grease carry-over coated biomass and blocked oxygen transfer.",
                "result": "Outlet COD reduced below 85 mg/L in 10 days.",
                "beforePhotoUrl": "/src/assets/images/comic_ammonia_spike_1795852164313.jpg",
                "afterPhotoUrl": "/src/assets/images/sludge_clarifier_reference_1795850514868.jpg",
            }
        ],
        "videoUrl": None,
        "isDefault": False,
    },
    {
        "id": "other",
        "title": "General Biological & Clarifier Issues",
        "explanation": (
            "Every wastewater plant has unique load and influent patterns. "
            "Here are two recent cases our engineers solved while you wait for our personal reply."
        ),
        "caseStudies": [
            {
                "id": "cs-general-1",
                "plantType": "Commercial STP (150 KLD)",
                "problem": "SV30 stayed above 850 mL/L with cloudy clarifier overflow.",
                "whatWeFound": "Low aeration DO (< 1.2 mg/L) and shock organic load caused filamentous bulking.",
                "result": "SV30 dropped to 260 mL/L within 9 days and outlet TSS stabilized below 10 mg/L.",
                "beforePhotoUrl": "/src/assets/images/comic_sludge_settling_1795850513184.jpg",
                "afterPhotoUrl": "/src/assets/images/sludge_clarifier_reference_1795850514868.jpg",
            },
            {
                "id": "cs-general-2",
                "plantType": "Hospitality STP (100 KLD)",
                "problem": "Thick white foam overflowing the aeration basin.",
                "whatWeFound": "Laundry detergent surge and low MLSS triggered surfactant foaming.",
                "result": "Foam cleared in 4 days after balancing MLSS and targeted bio-augmentation.",
                "beforePhotoUrl": "/src/assets/images/comic_foam_trouble_1795850512467.jpg",
                "afterPhotoUrl": "/src/assets/images/healthy_aeration_tank_1795850513323.jpg",
            },
        ],
        "videoUrl": None,
        "isDefault": False,
    },
]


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
            pool = ConnectionPool(conninfo=conninfo, min_size=1, max_size=12, open=True)
            with pool.connection() as conn:
                existing_tables = {
                    r[0]
                    for r in conn.execute(
                        "SELECT tablename FROM pg_tables WHERE schemaname = 'public'"
                    ).fetchall()
                }
                if "leads" not in existing_tables or "troubleshooting_chart" not in existing_tables:
                    conn.execute(SCHEMA_SQL)

                existing_cols = {
                    r[0]
                    for r in conn.execute(
                        "SELECT column_name FROM information_schema.columns "
                        "WHERE table_schema = 'public' AND table_name = 'leads'"
                    ).fetchall()
                }
                for col_name, col_def in _LEADS_EXTRA_COLUMNS:
                    if col_name not in existing_cols:
                        conn.execute(f"ALTER TABLE leads ADD COLUMN IF NOT EXISTS {col_name} {col_def}")

                conn.execute(
                    "CREATE INDEX IF NOT EXISTS idx_leads_expert_created "
                    "ON leads (expert_requested DESC, created_at DESC)"
                )

                chart_count = conn.execute("SELECT COUNT(*) FROM troubleshooting_chart").fetchone()[0]
                if chart_count == 0:
                    for row in DEFAULT_TROUBLESHOOTING_ROWS:
                        conn.execute(
                            """
                            INSERT INTO troubleshooting_chart (id, title, explanation, case_studies, video_url, is_default)
                            VALUES (%s, %s, %s, %s::jsonb, %s, %s)
                            ON CONFLICT (id) DO NOTHING
                            """,
                            (
                                row["id"],
                                row["title"],
                                row["explanation"],
                                json.dumps(row["caseStudies"]),
                                row.get("videoUrl"),
                                bool(row.get("isDefault", False)),
                            ),
                        )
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

    async def get_kb_names(self) -> dict[str, dict[str, str]]:
        def _q(conn: Any) -> dict[str, dict[str, str]]:
            probs = conn.execute("SELECT id, payload->'name'->>'en' FROM kb_problems").fetchall()
            prods = conn.execute("SELECT id, name FROM kb_products").fetchall()
            return {
                "problems": {r[0]: (r[1] or r[0]) for r in probs},
                "products": {r[0]: (r[1] or r[0]) for r in prods},
            }

        return await self._run(_q)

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

    async def count_leads(self) -> int:
        def _q(conn: Any) -> int:
            row = conn.execute("SELECT COUNT(*) FROM leads").fetchone()
            return int(row[0]) if row else 0

        return await self._run(_q)

    async def get_lead(self, lead_id: str) -> Optional[dict[str, Any]]:
        def _q(conn: Any) -> Optional[dict[str, Any]]:
            r = conn.execute(
                """
                SELECT id, created_at, status, name, company, phone, email, city, consent_given,
                       plant_type, tank_volume_kl, description_text, voice_transcript,
                       selected_symptom_ids, readings, photo_thumbnails, report, notifications,
                       problem_category, media_files, original_text, translated_text, detected_language,
                       plant_size, location, industry, expert_requested, expert_requested_at,
                       expert_messages, ip_country, ip_city, ip_address
                FROM leads
                WHERE id = %s
                """,
                (lead_id,),
            ).fetchone()
            if not r:
                return None
            return {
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
                "report": r[16] or {},
                "notifications": r[17] or {},
                "problemCategory": r[18],
                "mediaFiles": r[19] or [],
                "originalText": r[20] or r[11] or "",
                "translatedText": r[21],
                "detectedLanguage": r[22],
                "plantSize": r[23],
                "location": r[24],
                "industry": r[25],
                "expertRequested": bool(r[26]),
                "expertRequestedAt": r[27].isoformat() if r[27] and hasattr(r[27], "isoformat") else r[27],
                "expertMessages": r[28] or [],
                "ipCountry": r[29],
                "ipCity": r[30],
                "ipAddress": r[31],
            }

        return await self._run(_q)

    async def list_leads_paginated(
        self,
        page: int = 1,
        page_size: int = 25,
        search: Optional[str] = None,
        status: Optional[str] = None,
        product_id: Optional[str] = None,
        date_range: Optional[str] = None,
    ) -> dict[str, Any]:
        safe_page = max(1, page)
        safe_size = max(1, min(100, page_size))
        offset = (safe_page - 1) * safe_size

        clauses: list[str] = []
        params: list[Any] = []

        if search and search.strip():
            like = f"%{search.strip()}%"
            clauses.append(
                "("
                "id ILIKE %s OR name ILIKE %s OR company ILIKE %s OR phone ILIKE %s OR "
                "email ILIKE %s OR city ILIKE %s OR COALESCE(location, '') ILIKE %s OR "
                "COALESCE(original_text, '') ILIKE %s OR COALESCE(translated_text, '') ILIKE %s"
                ")"
            )
            params.extend([like] * 9)

        if status and status != "all":
            clauses.append("status = %s")
            params.append(status)

        if product_id and product_id != "all":
            clauses.append("report->'recommendedProducts' @> %s::jsonb")
            params.append(json.dumps([{"productId": product_id}]))

        if date_range == "24h":
            clauses.append("created_at >= NOW() - INTERVAL '24 hours'")
        elif date_range == "7d":
            clauses.append("created_at >= NOW() - INTERVAL '7 days'")

        where_sql = f"WHERE {' AND '.join(clauses)}" if clauses else ""

        def _q(conn: Any) -> dict[str, Any]:
            total_row = conn.execute(f"SELECT COUNT(*) FROM leads {where_sql}", tuple(params)).fetchone()
            total = int(total_row[0]) if total_row else 0
            total_pages = max(1, (total + safe_size - 1) // safe_size)

            rows = conn.execute(
                f"""
                SELECT id, created_at, status, name, company, phone, email, city,
                       plant_type, tank_volume_kl, description_text, problem_category,
                       original_text, translated_text, detected_language, location,
                       expert_requested, ip_country, ip_city, ip_address,
                       report->>'primaryDiagnosis' AS primary_diagnosis,
                       COALESCE(jsonb_array_length(media_files), 0) AS media_count,
                       COALESCE(jsonb_array_length(photo_thumbnails), 0) AS photo_count
                FROM leads
                {where_sql}
                ORDER BY expert_requested DESC, created_at DESC
                LIMIT %s OFFSET %s
                """,
                tuple(params) + (safe_size, offset),
            ).fetchall()

            items = [
                {
                    "id": r[0],
                    "createdAt": r[1].isoformat() if isinstance(r[1], datetime) else str(r[1]),
                    "status": r[2],
                    "name": r[3],
                    "company": r[4],
                    "phone": r[5],
                    "email": r[6],
                    "city": r[7],
                    "plantType": r[8],
                    "tankVolumeKL": float(r[9]),
                    "descriptionText": r[10],
                    "problemCategory": r[11],
                    "originalText": r[12] or r[10] or "",
                    "translatedText": r[13],
                    "detectedLanguage": r[14],
                    "location": r[15],
                    "expertRequested": bool(r[16]),
                    "ipCountry": r[17],
                    "ipCity": r[18],
                    "ipAddress": r[19],
                    "primaryDiagnosis": r[20],
                    "mediaCount": int(r[21] or 0) or int(r[22] or 0),
                }
                for r in rows
            ]

            return {
                "leads": items,
                "total": total,
                "page": safe_page,
                "pageSize": safe_size,
                "totalPages": total_pages,
            }

        return await self._run(_q)

    async def list_leads(self) -> list[dict[str, Any]]:
        def _q(conn: Any) -> list[dict[str, Any]]:
            rows = conn.execute(
                """
                SELECT id, created_at, status, name, company, phone, email, city, consent_given,
                       plant_type, tank_volume_kl, description_text, voice_transcript,
                       selected_symptom_ids, readings, photo_thumbnails, report, notifications,
                       problem_category, media_files, original_text, translated_text, detected_language,
                       plant_size, location, industry, expert_requested, expert_requested_at,
                       expert_messages, ip_country, ip_city, ip_address
                FROM leads
                ORDER BY expert_requested DESC, created_at DESC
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
                    "report": r[16] or {},
                    "notifications": r[17] or {},
                    "problemCategory": r[18],
                    "mediaFiles": r[19] or [],
                    "originalText": r[20] or r[11] or "",
                    "translatedText": r[21],
                    "detectedLanguage": r[22],
                    "plantSize": r[23],
                    "location": r[24],
                    "industry": r[25],
                    "expertRequested": bool(r[26]),
                    "expertRequestedAt": r[27].isoformat() if r[27] and hasattr(r[27], "isoformat") else r[27],
                    "expertMessages": r[28] or [],
                    "ipCountry": r[29],
                    "ipCity": r[30],
                    "ipAddress": r[31],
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
        return await self.get_lead(lead_id)

    async def update_lead_tag(self, lead_id: str, problem_category: Optional[str]) -> Optional[dict[str, Any]]:
        await self._run(
            lambda conn: conn.execute(
                "UPDATE leads SET problem_category = %s WHERE id = %s",
                (problem_category, lead_id),
            )
        )
        return await self.get_lead(lead_id)

    async def list_troubleshooting_chart(self) -> list[dict[str, Any]]:
        def _q(conn: Any) -> list[dict[str, Any]]:
            rows = conn.execute(
                """
                SELECT id, title, explanation, case_studies, video_url, is_default, updated_at
                FROM troubleshooting_chart
                ORDER BY id ASC
                """
            ).fetchall()
            return [
                {
                    "id": r[0],
                    "title": r[1],
                    "explanation": r[2],
                    "caseStudies": r[3] or [],
                    "videoUrl": r[4],
                    "isDefault": bool(r[5]),
                    "updatedAt": r[6].isoformat() if hasattr(r[6], "isoformat") else str(r[6]),
                }
                for r in rows
            ]

        return await self._run(_q)

    async def upsert_troubleshooting_chart(self, chart_id: str, item: dict[str, Any]) -> dict[str, Any]:
        def _q(conn: Any) -> dict[str, Any]:
            conn.execute(
                """
                INSERT INTO troubleshooting_chart (id, title, explanation, case_studies, video_url, is_default, updated_at)
                VALUES (%s, %s, %s, %s::jsonb, %s, %s, NOW())
                ON CONFLICT (id) DO UPDATE SET
                  title = EXCLUDED.title,
                  explanation = EXCLUDED.explanation,
                  case_studies = EXCLUDED.case_studies,
                  video_url = EXCLUDED.video_url,
                  is_default = EXCLUDED.is_default,
                  updated_at = NOW()
                """,
                (
                    chart_id,
                    item["title"],
                    item["explanation"],
                    json.dumps(item.get("caseStudies") or []),
                    item.get("videoUrl") or None,
                    bool(item.get("isDefault", False)),
                ),
            )
            row = conn.execute(
                "SELECT id, title, explanation, case_studies, video_url, is_default, updated_at FROM troubleshooting_chart WHERE id = %s",
                (chart_id,),
            ).fetchone()
            return {
                "id": row[0],
                "title": row[1],
                "explanation": row[2],
                "caseStudies": row[3] or [],
                "videoUrl": row[4],
                "isDefault": bool(row[5]),
                "updatedAt": row[6].isoformat() if hasattr(row[6], "isoformat") else str(row[6]),
            }

        return await self._run(_q)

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

    async def get_troubleshooting_reply(self, problem_category: Optional[str]) -> dict[str, Any]:
        def _q(conn: Any) -> dict[str, Any]:
            target_id = problem_category if problem_category in ("settling", "foam", "odour", "high_cod", "other") else "other"
            row = conn.execute(
                "SELECT id, title, explanation, case_studies, video_url FROM troubleshooting_chart WHERE id = %s",
                (target_id,),
            ).fetchone()
            if row:
                return {
                    "category": row[0],
                    "title": row[1],
                    "explanation": row[2],
                    "caseStudies": (row[3] or [])[:2],
                    "videoUrl": row[4],
                    "matched": problem_category is not None and problem_category != "other",
                }
            fallback = next((r for r in DEFAULT_TROUBLESHOOTING_ROWS if r["id"] == target_id), DEFAULT_TROUBLESHOOTING_ROWS[-1])
            return {
                "category": fallback["id"],
                "title": fallback["title"],
                "explanation": fallback["explanation"],
                "caseStudies": fallback["caseStudies"][:2],
                "videoUrl": fallback.get("videoUrl"),
                "matched": False,
            }

        return await self._run(_q)

    async def create_query_lead(self, lead: dict[str, Any]) -> None:
        def _q(conn: Any) -> None:
            conn.execute(
                """
                INSERT INTO leads (
                  id, created_at, status, name, company, phone, email, city, consent_given,
                  plant_type, tank_volume_kl, description_text, voice_transcript,
                  selected_symptom_ids, readings, photo_thumbnails, report, notifications,
                  problem_category, media_files, original_text, translated_text, detected_language,
                  plant_size, location, industry, expert_requested, expert_requested_at,
                  expert_messages, ip_country, ip_city, ip_address
                ) VALUES (
                  %s, %s, %s, %s, %s, %s, %s, %s, %s,
                  %s, %s, %s, %s,
                  %s::jsonb, %s::jsonb, %s::jsonb, %s::jsonb, %s::jsonb,
                  %s, %s::jsonb, %s, %s, %s,
                  %s, %s, %s, %s, %s,
                  %s::jsonb, %s, %s, %s
                )
                """,
                (
                    lead["id"],
                    lead["createdAt"],
                    lead.get("status", "new"),
                    lead.get("name") or "Plant Operator",
                    lead.get("company") or "Not specified",
                    lead["phone"],
                    lead.get("email") or "",
                    lead.get("city") or lead.get("ipCity") or "Not specified",
                    bool(lead.get("consentGiven", True)),
                    lead.get("plantType") or "not_sure",
                    float(lead.get("tankVolumeKL") or 0),
                    lead.get("originalText") or "",
                    None,
                    json.dumps([]),
                    json.dumps({}),
                    json.dumps([m.get("webpUrl") or m.get("secureUrl") for m in (lead.get("mediaFiles") or []) if m.get("resourceType") == "image"][:5]),
                    json.dumps(lead.get("report") or {}),
                    json.dumps(lead.get("notifications") or {}),
                    lead.get("problemCategory"),
                    json.dumps(lead.get("mediaFiles") or []),
                    lead.get("originalText") or "",
                    lead.get("translatedText"),
                    lead.get("detectedLanguage"),
                    lead.get("plantSize"),
                    lead.get("location"),
                    lead.get("industry"),
                    bool(lead.get("expertRequested", False)),
                    lead.get("expertRequestedAt"),
                    json.dumps(lead.get("expertMessages") or []),
                    lead.get("ipCountry"),
                    lead.get("ipCity"),
                    lead.get("ipAddress"),
                ),
            )

        await self._run(_q)

    async def get_query_lead(self, lead_id: str) -> Optional[dict[str, Any]]:
        def _q(conn: Any) -> Optional[dict[str, Any]]:
            r = conn.execute(
                """
                SELECT id, created_at, status, name, phone, plant_type, problem_category,
                       media_files, original_text, translated_text, detected_language,
                       plant_size, location, industry, expert_requested, expert_requested_at,
                       expert_messages, ip_country, ip_city, ip_address
                FROM leads WHERE id = %s
                """,
                (lead_id,),
            ).fetchone()
            if not r:
                return None
            return {
                "id": r[0],
                "createdAt": r[1].isoformat() if hasattr(r[1], "isoformat") else str(r[1]),
                "status": r[2],
                "name": r[3],
                "phone": r[4],
                "plantType": r[5],
                "problemCategory": r[6],
                "mediaFiles": r[7] or [],
                "originalText": r[8] or "",
                "translatedText": r[9],
                "detectedLanguage": r[10],
                "plantSize": r[11],
                "location": r[12],
                "industry": r[13],
                "expertRequested": bool(r[14]),
                "expertRequestedAt": r[15].isoformat() if r[15] and hasattr(r[15], "isoformat") else r[15],
                "expertMessages": r[16] or [],
                "ipCountry": r[17],
                "ipCity": r[18],
                "ipAddress": r[19],
            }

        return await self._run(_q)

    async def update_query_lead_extras(self, lead_id: str, extras: dict[str, Optional[str]]) -> Optional[dict[str, Any]]:
        def _q(conn: Any) -> bool:
            res = conn.execute(
                """
                UPDATE leads
                SET name = COALESCE(NULLIF(%s, ''), name),
                    email = COALESCE(NULLIF(%s, ''), email),
                    plant_size = COALESCE(NULLIF(%s, ''), plant_size),
                    location = COALESCE(NULLIF(%s, ''), location),
                    city = COALESCE(NULLIF(%s, ''), city),
                    industry = COALESCE(NULLIF(%s, ''), industry)
                WHERE id = %s
                """,
                (
                    (extras.get("name") or "").strip(),
                    (extras.get("email") or "").strip().lower(),
                    (extras.get("plantSize") or "").strip(),
                    (extras.get("location") or "").strip(),
                    (extras.get("location") or "").strip(),
                    (extras.get("industry") or "").strip(),
                    lead_id,
                ),
            )
            return res.rowcount > 0

        found = await self._run(_q)
        if not found:
            return None
        return await self.get_query_lead(lead_id)

    async def mark_query_lead_expert_requested(self, lead_id: str) -> Optional[dict[str, Any]]:
        def _q(conn: Any) -> bool:
            res = conn.execute(
                """
                UPDATE leads
                SET expert_requested = TRUE,
                    expert_requested_at = COALESCE(expert_requested_at, NOW())
                WHERE id = %s
                """,
                (lead_id,),
            )
            return res.rowcount > 0

        found = await self._run(_q)
        if not found:
            return None
        return await self.get_query_lead(lead_id)

    async def append_query_lead_expert_message(self, lead_id: str, entry: dict[str, Any]) -> Optional[dict[str, Any]]:
        def _q(conn: Any) -> bool:
            res = conn.execute(
                """
                UPDATE leads
                SET expert_messages = COALESCE(expert_messages, '[]'::jsonb) || %s::jsonb
                WHERE id = %s
                """,
                (json.dumps([entry]), lead_id),
            )
            return res.rowcount > 0

        found = await self._run(_q)
        if not found:
            return None
        return await self.get_query_lead(lead_id)

    async def update_query_lead_translation(
        self,
        lead_id: str,
        detected_language: Optional[str],
        translated_text: Optional[str],
        media_files: list[dict[str, Any]],
    ) -> None:
        await self._run(
            lambda conn: conn.execute(
                """
                UPDATE leads
                SET detected_language = COALESCE(%s, detected_language),
                    translated_text = COALESCE(%s, translated_text),
                    media_files = %s::jsonb
                WHERE id = %s
                """,
                (detected_language, translated_text, json.dumps(media_files), lead_id),
            )
        )

    async def update_expert_message_translation(
        self,
        lead_id: str,
        entry_id: str,
        detected_language: Optional[str],
        translated_text: Optional[str],
        media_files: list[dict[str, Any]],
    ) -> None:
        def _q(conn: Any) -> None:
            row = conn.execute("SELECT expert_messages FROM leads WHERE id = %s", (lead_id,)).fetchone()
            if not row:
                return
            msgs = row[0] or []
            updated = []
            for m in msgs:
                if m.get("id") == entry_id:
                    updated.append(
                        {
                            **m,
                            "detectedLanguage": detected_language,
                            "translatedText": translated_text,
                            "mediaFiles": media_files,
                        }
                    )
                else:
                    updated.append(m)
            conn.execute(
                "UPDATE leads SET expert_messages = %s::jsonb WHERE id = %s",
                (json.dumps(updated), lead_id),
            )

        await self._run(_q)


db = Database()

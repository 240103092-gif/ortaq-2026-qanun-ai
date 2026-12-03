"""Vercel entrypoint: the FastAPI backend as one Vercel Function.

vercel.json sends every /api/... request here; the React site is served as
static files from frontend/dist.
"""

import os
import sys
from pathlib import Path

BACKEND = Path(__file__).resolve().parents[1] / "backend"
sys.path.insert(0, str(BACKEND))

# Create tables and load seed.sql on a cold start. Both files are idempotent.
if os.environ.get("INIT_DB") == "1":
    try:
        from app.init_db import main as init_db

        init_db()
    except Exception as exc:  # The API should still start and report /api/health.
        print(f"init_db failed: {exc}", file=sys.stderr)

from app.main import app  # noqa: E402

__all__ = ["app"]

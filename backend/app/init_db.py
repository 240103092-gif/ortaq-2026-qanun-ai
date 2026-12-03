"""Create the tables and load the starting data on a hosted database.

Docker Compose does this through docker-entrypoint-initdb.d. A hosted
PostgreSQL (Neon on Vercel) has no such hook, so api/index.py runs this
module on a cold start when INIT_DB=1. Both SQL files are idempotent
(CREATE TABLE IF NOT EXISTS, ON CONFLICT / NOT EXISTS), so running it on
every start is safe.

Run by hand: python -m app.init_db
"""

import os
import sys
from pathlib import Path

import psycopg

from app.config import settings

SQL_DIR = Path(os.environ.get("SQL_DIR", Path(__file__).resolve().parents[2] / "database"))
FILES = ("schema.sql", "seed.sql")


def main() -> int:
    url = settings.database_url.replace("postgresql+psycopg://", "postgresql://", 1)
    with psycopg.connect(url, autocommit=True) as connection:
        for name in FILES:
            path = SQL_DIR / name
            if not path.exists():
                print(f"init_db: {path} not found, skipped", file=sys.stderr)
                continue
            connection.execute(path.read_text(encoding="utf-8"))
            print(f"init_db: applied {name}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

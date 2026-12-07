import os
import subprocess
import sys
from collections.abc import AsyncIterator
from pathlib import Path

import pytest

# Base dédiée aux tests, avant tout import de soon_ledger (le moteur lit la config à l'import).
TEST_DB = "localhost:5433/soon_ledger_test"
os.environ["ENVIRONMENT"] = "test"
# Les tests de parcours n'activent pas la 2FA ; test_two_factor la réactive explicitement.
os.environ["REQUIRE_ADMIN_2FA"] = "false"
os.environ["DATABASE_URL"] = f"postgresql+asyncpg://soon_app:soon_app@{TEST_DB}"
OWNER_URL = f"postgresql+psycopg://postgres:postgres@{TEST_DB}"

from sqlalchemy.ext.asyncio import AsyncEngine, create_async_engine  # noqa: E402

API_DIR = Path(__file__).resolve().parents[1]


@pytest.fixture(scope="session", autouse=True)
def migrated_database() -> None:
    """Schéma recréé à chaque session : vérifie aussi que la migration est réversible."""
    env = {**os.environ, "ALEMBIC_URL": OWNER_URL}
    for args in (["downgrade", "base"], ["upgrade", "head"]):
        subprocess.run(  # noqa: S603
            [sys.executable, "-m", "alembic", *args], cwd=API_DIR, env=env, check=True
        )


@pytest.fixture(scope="session")
async def app_engine() -> AsyncIterator[AsyncEngine]:
    engine = create_async_engine(os.environ["DATABASE_URL"])
    yield engine
    await engine.dispose()


@pytest.fixture(scope="session")
async def owner_engine() -> AsyncIterator[AsyncEngine]:
    engine = create_async_engine(OWNER_URL.replace("+psycopg", "+asyncpg"))
    yield engine
    await engine.dispose()

import os
from pathlib import Path

import pytest

# Pylenium ships its `py` fixture in a conftest that pytest does not load by itself.
pytest_plugins = ["pylenium.scripts.conftest"]

BASE_URL = os.environ.get("BASE_URL", "http://localhost:3000")
ADMIN_EMAIL = os.environ.get("E2E_ADMIN_EMAIL", "admin@scms.edu")


@pytest.fixture(scope="session")
def admin_password():
    password = os.environ.get("E2E_ADMIN_PASSWORD")
    if not password:
        pytest.fail("Set E2E_ADMIN_PASSWORD to the seeded admin password.")
    return password


@pytest.fixture(scope="session", autouse=True)
def project_root():
    """Keep Pylenium's results next to these tests, not inside the installed package."""
    return Path(__file__).parent

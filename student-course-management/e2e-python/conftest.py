import os

import pytest

BASE_URL = os.environ.get("BASE_URL", "http://localhost:3000")
ADMIN_EMAIL = os.environ.get("E2E_ADMIN_EMAIL", "admin@scms.edu")


@pytest.fixture(scope="session")
def admin_password():
    password = os.environ.get("E2E_ADMIN_PASSWORD")
    if not password:
        pytest.fail("Set E2E_ADMIN_PASSWORD to the seeded admin password.")
    return password

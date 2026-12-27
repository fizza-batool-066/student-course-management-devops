from conftest import ADMIN_EMAIL, BASE_URL


def test_admin_can_view_courses(py, admin_password):
    py.visit(f"{BASE_URL}/login")
    py.get("#login-email").type(ADMIN_EMAIL)
    py.get("#login-password").type(admin_password)
    py.contains("Sign In").click()
    py.wait().until(lambda driver: "/dashboard" in driver.current_url)

    py.visit(f"{BASE_URL}/courses")
    assert py.contains("Database Systems")
    py.screenshot("pylenium-courses.png")

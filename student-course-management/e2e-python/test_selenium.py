import time

import pytest
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait

from conftest import ADMIN_EMAIL, BASE_URL


@pytest.fixture
def driver():
    options = webdriver.ChromeOptions()
    options.add_argument("--headless=new")
    options.add_argument("--window-size=1440,900")
    browser = webdriver.Chrome(options=options)
    yield browser
    browser.quit()


def login(driver, password):
    driver.get(f"{BASE_URL}/login")
    wait = WebDriverWait(driver, 15)
    wait.until(EC.visibility_of_element_located((By.ID, "login-email"))).send_keys(ADMIN_EMAIL)
    driver.find_element(By.ID, "login-password").send_keys(password)
    driver.find_element(By.XPATH, "//button[contains(., 'Sign In')]").click()
    return wait


def test_admin_can_log_in(driver, admin_password):
    wait = login(driver, admin_password)
    wait.until(EC.url_contains("/dashboard"))
    driver.save_screenshot("selenium-dashboard.png")


def test_wrong_password_is_rejected(driver, admin_password):
    wait = login(driver, admin_password + "-wrong")
    wait.until(lambda d: "invalid" in d.find_element(By.TAG_NAME, "body").text.lower())
    assert "/login" in driver.current_url


def test_admin_can_see_the_student_list(driver, admin_password):
    wait = login(driver, admin_password)
    wait.until(EC.url_contains("/dashboard"))
    time.sleep(1)
    driver.get(f"{BASE_URL}/students")
    wait.until(lambda d: "Amina Tariq" in d.find_element(By.TAG_NAME, "body").text)

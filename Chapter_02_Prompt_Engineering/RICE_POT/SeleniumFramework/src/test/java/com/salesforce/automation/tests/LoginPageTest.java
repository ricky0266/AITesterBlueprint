package com.salesforce.automation.tests;

import com.salesforce.automation.pages.LoginPage;
import io.qameta.allure.Epic;
import io.qameta.allure.Feature;
import io.qameta.allure.Story;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.util.HashMap;
import java.util.Map;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeOptions;
import org.testng.Assert;
import org.testng.SkipException;
import org.testng.annotations.AfterTest;
import org.testng.annotations.BeforeTest;
import org.testng.annotations.Test;

@Epic("Salesforce Login")
@Feature("Salesforce Authentication")
public class LoginPageTest {
    private static final String LOGIN_URL = "https://login.salesforce.com/?login=1&locale=in";

    private WebDriver driver;
    private LoginPage loginPage;

    @BeforeTest
    public void setUp() {
        try {
            ChromeOptions options = new ChromeOptions();
            options.addArguments("--start-maximized");
            driver = new ChromeDriver(options);
            driver.manage().timeouts().implicitlyWait(Duration.ofSeconds(5));
            driver.manage().timeouts().pageLoadTimeout(Duration.ofSeconds(60));
            loginPage = new LoginPage(driver);
        } catch (Exception exception) {
            throw new IllegalStateException("Unable to start headed Chrome session", exception);
        }
    }

    @AfterTest
    public void tearDown() {
        try {
            if (driver != null) {
                driver.quit();
            }
        } catch (Exception exception) {
            throw new IllegalStateException("Unable to close Chrome session", exception);
        }
    }

    @Test(priority = 1)
    @Story("Valid login")
    public void validLoginTest() {
        try {
            Map<String, String> environment = loadEnvironment();
            Assert.assertTrue(environment.containsKey("VALID_USERNAME") && environment.containsKey("VALID_PASSWORD"), "VALID_USERNAME and VALID_PASSWORD must be supplied in .env");
            String username = environment.get("VALID_USERNAME");
            String password = environment.get("VALID_PASSWORD");
            if (username.isBlank() || password.isBlank() || "admin".equalsIgnoreCase(username) || "admin".equalsIgnoreCase(password)) {
                throw new SkipException("Valid Salesforce credentials were not supplied in .env");
            }

            loginPage.open(LOGIN_URL);
            loginPage.enterUsername(environment.get("VALID_USERNAME"));
            loginPage.submit();
            Assert.assertTrue(loginPage.isPasswordFieldVisible(), "Password field was not displayed after entering the username");
            loginPage.enterPassword(environment.get("VALID_PASSWORD"));
            loginPage.setRememberMe(true);
            loginPage.submit();

            Assert.assertTrue(driver.getCurrentUrl().contains("lightning.force.com") || driver.getCurrentUrl().contains("salesforce.com")
                    && !driver.getCurrentUrl().contains("login.salesforce.com"), "Valid login did not navigate away from the login page");
        } catch (AssertionError | RuntimeException exception) {
            throw exception;
        }
    }

    @Test(priority = 2)
    @Story("Invalid login")
    public void invalidLoginTest() {
        try {
            loginPage.open(LOGIN_URL);
            loginPage.enterUsername("invalid@example.invalid");
            loginPage.submit();
            Assert.assertTrue(loginPage.isPasswordFieldVisible(), "Password step was not displayed for invalid username");
            loginPage.enterPassword("invalid-password");
            loginPage.submit();

            Assert.assertTrue(driver.getCurrentUrl().contains("login.salesforce.com"), "Invalid login unexpectedly left the Salesforce login page");
        } catch (AssertionError | RuntimeException exception) {
            throw exception;
        }
    }

    private Map<String, String> loadEnvironment() {
        try {
            Map<String, String> environment = new HashMap<String, String>();
            Path environmentFile = Path.of(System.getProperty("user.dir"), ".env");
            for (String line : Files.readAllLines(environmentFile, StandardCharsets.UTF_8)) {
                String trimmed = line.trim();
                if (trimmed.isEmpty() || trimmed.startsWith("#") || !trimmed.contains("=")) {
                    continue;
                }
                int separator = trimmed.indexOf('=');
                environment.put(trimmed.substring(0, separator).trim(), trimmed.substring(separator + 1).trim());
            }
            return environment;
        } catch (Exception exception) {
            throw new IllegalStateException("Unable to load .env test credentials", exception);
        }
    }
}

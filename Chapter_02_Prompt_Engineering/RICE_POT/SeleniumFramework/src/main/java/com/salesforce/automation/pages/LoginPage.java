package com.salesforce.automation.pages;

import java.time.Duration;
import org.openqa.selenium.By;
import org.openqa.selenium.TimeoutException;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.FindBy;
import org.openqa.selenium.support.PageFactory;
import org.openqa.selenium.support.ui.WebDriverWait;

public class LoginPage {
    private final WebDriver driver;
    private final WebDriverWait wait;

    @FindBy(xpath = "//input[@id='username']")
    private WebElement username;

    @FindBy(xpath = "//input[@id='password']")
    private WebElement password;

    @FindBy(xpath = "//input[@id='Login']")
    private WebElement loginButton;

    @FindBy(xpath = "//input[@id='rememberUn']")
    private WebElement rememberMe;

    @FindBy(xpath = "//div[@id='error']")
    private WebElement loginError;

    public LoginPage(WebDriver driver) {
        try {
            this.driver = driver;
            this.wait = new WebDriverWait(driver, Duration.ofSeconds(20));
            PageFactory.initElements(driver, this);
        } catch (Exception exception) {
            throw new IllegalStateException("Unable to initialize Salesforce Login page", exception);
        }
    }

    public void open(String url) {
        try {
            driver.get(url);
            wait.until(org.openqa.selenium.support.ui.ExpectedConditions.visibilityOf(username));
        } catch (TimeoutException exception) {
            throw new IllegalStateException("Salesforce username field was not visible", exception);
        } catch (Exception exception) {
            throw new IllegalStateException("Unable to open Salesforce login page", exception);
        }
    }

    public void enterUsername(String value) {
        try {
            wait.until(org.openqa.selenium.support.ui.ExpectedConditions.visibilityOf(username));
            username.clear();
            username.sendKeys(value);
        } catch (Exception exception) {
            throw new IllegalStateException("Unable to enter Salesforce username", exception);
        }
    }

    public void enterPassword(String value) {
        try {
            WebElement passwordField = wait.until(org.openqa.selenium.support.ui.ExpectedConditions.visibilityOfElementLocated(By.xpath("//input[@id='password']")));
            passwordField.clear();
            passwordField.sendKeys(value);
        } catch (TimeoutException exception) {
            throw new IllegalStateException("Salesforce password field was not visible", exception);
        } catch (Exception exception) {
            throw new IllegalStateException("Unable to enter Salesforce password", exception);
        }
    }

    public void submit() {
        try {
            WebElement submitButton = wait.until(org.openqa.selenium.support.ui.ExpectedConditions.elementToBeClickable(By.xpath("//input[@id='Login']")));
            submitButton.click();
        } catch (Exception exception) {
            throw new IllegalStateException("Unable to submit Salesforce login", exception);
        }
    }

    public void setRememberMe(boolean selected) {
        try {
            WebElement rememberMeField = wait.until(org.openqa.selenium.support.ui.ExpectedConditions.visibilityOfElementLocated(By.xpath("//input[@id='rememberUn']")));
            if (rememberMeField.isSelected() != selected) {
                rememberMeField.click();
            }
        } catch (Exception exception) {
            throw new IllegalStateException("Unable to set Salesforce remember-me option", exception);
        }
    }

    public boolean isPasswordFieldVisible() {
        try {
            return wait.until(org.openqa.selenium.support.ui.ExpectedConditions.visibilityOfElementLocated(By.xpath("//input[@id='password']"))).isDisplayed();
        } catch (TimeoutException exception) {
            return false;
        } catch (Exception exception) {
            throw new IllegalStateException("Unable to verify Salesforce password field", exception);
        }
    }

    public boolean isLoginErrorDisplayed() {
        try {
            return wait.until(org.openqa.selenium.support.ui.ExpectedConditions.visibilityOf(loginError)).isDisplayed();
        } catch (TimeoutException exception) {
            return false;
        } catch (Exception exception) {
            throw new IllegalStateException("Unable to verify Salesforce login error", exception);
        }
    }
}

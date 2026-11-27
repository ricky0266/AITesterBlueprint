import AxeBuilder from '@axe-core/playwright';
import { allure } from 'allure-playwright';
import { test, expect } from '../fixtures/testFixtures';

test.describe('VWO login UI', () => {
  test('TC_LOGIN_001: renders verified login controls and page identity', async ({
    loginPage,
    page,
  }) => {
    await allure.epic('Authentication');
    await allure.feature('VWO login');
    await allure.story('Login page rendering');
    await allure.description('Prompt requirements: login page, login controls, optional identity-provider controls, and registration entry point.');

    await allure.step('Verify page identity and observed controls', async () => {
      await expect(page).toHaveURL('https://app.wingify.com/#/login');
      await expect(page).toHaveTitle('Login - Wingify');
      await expect(loginPage.emailInput).toBeVisible();
      await expect(loginPage.passwordInput).toBeVisible();
      await expect(loginPage.signInButton).toBeVisible();
      await expect(loginPage.forgotPasswordButton).toBeVisible();
      await expect(loginPage.googleSignInButton).toBeVisible();
      await expect(loginPage.ssoSignInButton).toBeVisible();
      await expect(loginPage.passkeySignInButton).toBeVisible();
      await expect(loginPage.freeTrialLink).toBeVisible();
    });
  });

  test('TC_LOGIN_002: exposes initial keyboard focus on the email field', async ({
    loginPage,
  }) => {
    await allure.description('Prompt requirement: verify initial focus behavior when observable.');
    await allure.step('Verify the email field has initial focus', async () => {
      await expect(loginPage.emailInput).toBeFocused();
    });
  });

  test('TC_LOGIN_003: masks password input and toggles visibility', async ({
    loginPage,
  }) => {
    await allure.description('Prompt requirement: verify password masking and the observed visibility control.');
    await allure.step('Verify password masking and visibility toggle', async () => {
      await loginPage.passwordInput.fill('non-secret-test-value');
      await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');

      await loginPage.passwordVisibilityButton.click();
      await expect(loginPage.passwordInput).toHaveAttribute('type', 'text');

      await loginPage.passwordVisibilityButton.click();
      await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');
    });
  });

  test('TC_LOGIN_004: Remember me label toggles its associated checkbox', async ({
    loginPage,
  }) => {
    await allure.description('Prompt requirement: verify Remember me selection and clickable label; persistence is not claimed.');
    await allure.step('Toggle Remember me using its visible label', async () => {
      await expect(loginPage.rememberMeCheckbox).not.toBeChecked();
      await loginPage.rememberMeLabel.click();
      await expect(loginPage.rememberMeCheckbox).toBeChecked();
      await loginPage.rememberMeLabel.click();
      await expect(loginPage.rememberMeCheckbox).not.toBeChecked();
    });
  });

  test('TC_LOGIN_005: opens and returns from password recovery', async ({
    loginPage,
    page,
  }) => {
    await allure.description('Prompt requirement: verify recovery navigation and visible recovery controls only.');
    await allure.step('Open password recovery and verify its controls', async () => {
      await loginPage.openPasswordRecovery();
      await expect(page).toHaveURL('https://app.wingify.com/#/forgot-password');
      await expect(page.getByRole('textbox', { name: 'Email address' })).toBeVisible();
      await expect(
        page.getByRole('button', { name: 'Reset Password', exact: true }),
      ).toBeVisible();
    });

    await allure.step('Return to the login page', async () => {
      await page.getByRole('button', { name: 'Back', exact: true }).click();
      await expect(page).toHaveURL('https://app.wingify.com/#/login');
      await expect(loginPage.signInButton).toBeVisible();
    });
  });

  test('TC_LOGIN_006: displays the observed authentication feedback on empty submission', async ({
    loginPage,
    page,
  }) => {
    await allure.description('Prompt requirement: show authentication feedback; expected text was verified on the live UI.');
    await allure.step('Submit the empty form once and verify observed feedback', async () => {
      await loginPage.signInButton.click();
      await expect(
        page.getByText('Your email, password, IP address or location did not match', {
          exact: true,
        }),
      ).toBeVisible();
    });
  });

  test('TC_LOGIN_007: keeps login controls within a mobile viewport', async ({
    loginPage,
    page,
  }) => {
    await allure.description('Prompt requirement: check mobile usability at a fixed viewport; this is not full responsive certification.');
    await allure.step('Verify login controls fit within a 390px viewport', async () => {
      await page.setViewportSize({ width: 390, height: 844 });
      await expect(loginPage.emailInput).toBeVisible();
      await expect(loginPage.passwordInput).toBeVisible();
      await expect(loginPage.signInButton).toBeVisible();

      for (const locator of [
        loginPage.emailInput,
        loginPage.passwordInput,
        loginPage.signInButton,
      ]) {
        const bounds = await locator.boundingBox();
        if (!bounds) {
          throw new Error('Expected the login control to have a visible bounding box.');
        }
        expect(bounds.x).toBeGreaterThanOrEqual(0);
        expect(bounds.x + bounds.width).toBeLessThanOrEqual(390);
      }
    });
  });

  test('TC_LOGIN_008: checks login form accessibility rules with axe', async ({
    loginPage,
    page,
  }) => {
    await allure.description('Prompt requirement: partial automated WCAG A/AA checks on the login form; not a compliance claim.');
    await allure.step('Run axe checks against the verified login form', async () => {
      await expect(loginPage.form).toBeVisible();
      const results = await new AxeBuilder({ page })
        .include('#js-login-form')
        .options({ iframes: false })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();

      await allure.attachment(
        'axe accessibility results',
        JSON.stringify(results, null, 2),
        'application/json',
      );
      expect(results.violations).toEqual([]);
    });
  });

  test('TC_LOGIN_009: authenticates with supplied test credentials', async ({
    loginPage,
    page,
  }) => {
    await allure.description('Prompt requirement: successful authentication; skipped unless approved environment credentials are supplied.');
    const email = process.env.VWO_USERNAME;
    const password = process.env.VWO_PASSWORD;
    test.skip(!email || !password, 'Set VWO_USERNAME and VWO_PASSWORD to enable.');

    if (email && password) {
      await allure.step('Submit supplied test credentials and verify the login route changes', async () => {
        await loginPage.signIn(email, password);
        await expect(page).not.toHaveURL(/#\/login$/);
      });
    }
  });
});

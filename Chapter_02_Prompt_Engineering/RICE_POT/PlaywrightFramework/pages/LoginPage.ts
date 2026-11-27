import { type Locator, type Page } from '@playwright/test';

export class LoginPage {
  readonly page: Page;
  readonly form: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly signInButton: Locator;
  readonly passwordVisibilityButton: Locator;
  readonly rememberMeLabel: Locator;
  readonly rememberMeCheckbox: Locator;
  readonly forgotPasswordButton: Locator;
  readonly googleSignInButton: Locator;
  readonly ssoSignInButton: Locator;
  readonly passkeySignInButton: Locator;
  readonly freeTrialLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.form = page.locator('#js-login-form');
    this.emailInput = page.getByRole('textbox', { name: 'Email address' });
    this.passwordInput = page.getByRole('textbox', { name: 'Password' });
    this.signInButton = page.getByRole('button', { name: 'Sign in', exact: true });
    this.passwordVisibilityButton = page.getByRole('button', {
      name: 'Toggle password visibility',
    });
    this.rememberMeLabel = page.getByText('Remember me', { exact: true });
    this.rememberMeCheckbox = page.locator('#checkbox-remember');
    this.forgotPasswordButton = page.getByRole('button', {
      name: 'Forgot Password?',
    });
    this.googleSignInButton = page.getByRole('button', {
      name: 'Sign in with Google',
    });
    this.ssoSignInButton = page.getByRole('button', { name: 'Sign in using SSO' });
    this.passkeySignInButton = page.getByRole('button', {
      name: 'Sign in with Passkey',
    });
    this.freeTrialLink = page.getByRole('link', { name: 'Start a FREE TRIAL' });
  }

  async open(): Promise<void> {
    await this.page.goto('/#/login', { waitUntil: 'domcontentloaded' });
    await this.form.waitFor({ state: 'visible' });
    await this.emailInput.waitFor({ state: 'visible' });
  }

  async signIn(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.signInButton.click();
  }

  async openPasswordRecovery(): Promise<void> {
    await this.forgotPasswordButton.click();
  }
}

import type { Page } from '@playwright/test';
import type { RegisterInput } from '../../../shared/types';

export class AuthDialog {
  constructor(private readonly page: Page) {}

  get root() { return this.page.getByTestId('dialog-auth').describe('authentication dialog'); }

  get login() { return this.root.getByTestId('auth-login-tab').describe('sign in tab'); }

  get signup() { return this.root.getByTestId('auth-signup-tab').describe('create account tab'); }

  get name() { return this.root.getByTestId('auth-name').describe('account name'); }

  get email() { return this.root.getByTestId('auth-email').describe('email'); }

  get password() { return this.root.getByTestId('auth-password').describe('password'); }

  get submit() { return this.root.getByTestId('auth-submit').describe('submit account form'); }

  get error() { return this.root.getByTestId('auth-error').describe('sign-in error'); }

  get sellerRole() { return this.root.getByTestId('auth-role-seller').describe('seller account role'); }

  get shopName() { return this.root.getByTestId('auth-shop-name').describe('shop name'); }

  get city() { return this.root.getByTestId('auth-city').describe('shop city'); }

  async fillSignIn(credentials: Pick<RegisterInput, 'email' | 'password'>) {
    await this.email.fill(credentials.email);
    await this.password.fill(credentials.password);
  }
}

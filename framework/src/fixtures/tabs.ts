import { createTest as createBaseTest } from './test';
import type { Page } from '@playwright/test';
import { AccountPage } from '../pages/AccountPage';
import { AuthDialog } from '../components/AuthDialog';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { OrderPage } from '../pages/OrderPage';
import { ShopPage } from '../pages/ShopPage';

type SecondTab = {
  page: Page;
  account: AccountPage;
  authDialog: AuthDialog;
  cart: CartPage;
  checkout: CheckoutPage;
  order: OrderPage;
  shop: ShopPage;
};

export function createTest<Data extends object>(template: Data) {
  return createBaseTest(template).extend<{ secondTab: SecondTab }>({
    secondTab: async ({ context }, use) => {
      const page = await context.newPage();
      try {
        await use({
          page,
          account: new AccountPage(page),
          authDialog: new AuthDialog(page),
          cart: new CartPage(page),
          checkout: new CheckoutPage(page),
          order: new OrderPage(page),
          shop: new ShopPage(page),
        });
      } finally {
        await page.close();
      }
    },
  });
}

export { expect } from '../reporting/expect';

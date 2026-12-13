import { SellerPage } from '../pages/SellerPage';
import { AuthDialog } from '../components/AuthDialog';
import { CartPage } from '../pages/CartPage';
import { ShopPage } from '../pages/ShopPage';
import type { CaseData } from '../models/testData';
import { createDataFixture } from './data';
import { test as base } from '@playwright/test';
import { Tags } from '../constants/tags';
import { useScreenshots } from '../reporting/UiScreenshots';
import { FormaApi } from '../api/FormaApi';
import { AccountPage } from '../pages/AccountPage';
import { CatalogPage } from '../pages/CatalogPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { OrderPage } from '../pages/OrderPage';
import { ProductPage } from '../pages/ProductPage';

type BrowserFixtures = {
  sellerPage: SellerPage;
  authDialog: AuthDialog;
  cartPage: CartPage;
  shopPage: ShopPage;
  api: FormaApi;
  accountPage: AccountPage;
  catalogPage: CatalogPage;
  checkoutPage: CheckoutPage;
  orderPage: OrderPage;
  productPage: ProductPage;
};

export const test = base.extend<BrowserFixtures>({
  sellerPage: async ({ page }, use) => { await use(new SellerPage(page)); },
  authDialog: async ({ page }, use) => { await use(new AuthDialog(page)); },
  cartPage: async ({ page }, use) => { await use(new CartPage(page)); },
  shopPage: async ({ page }, use) => { await use(new ShopPage(page)); },
  api: [async ({ context }, use) => {
    const api = new FormaApi(context.request);
    try { await use(api); }
    finally { await api.deleteSession(); }
  }, { auto: true }],
  page: async ({ page }, use, testInfo) => {
    if (testInfo.tags.includes(Tags.SCREENSHOTS)) {
      await useScreenshots(page, testInfo, use);
    } else {
      await use(page);
    }
  },
  accountPage: async ({ page }, use) => { await use(new AccountPage(page)); },
  catalogPage: async ({ page }, use) => { await use(new CatalogPage(page)); },
  checkoutPage: async ({ page }, use) => { await use(new CheckoutPage(page)); },
  orderPage: async ({ page }, use) => { await use(new OrderPage(page)); },
  productPage: async ({ page }, use) => { await use(new ProductPage(page)); },
});

export function createTest<Data extends object>(template: Data) {
  return test.extend<{ data: CaseData<Data> }>({
    data: [createDataFixture(template), { scope: 'test' }],
  });
}

export { expect } from '../reporting/expect';

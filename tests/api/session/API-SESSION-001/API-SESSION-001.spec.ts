import data from './API-SESSION-001.data.json' with { type: 'json' };
import { uniqueEmail } from '@forma/framework/data';
import { test, expect } from '@forma/framework/api-test';
import { FormaApi } from '@forma/framework/api';
import { Tags } from '@forma/framework/constants';

test('API-SESSION-001 | Isolate and remove a buyer session', { tag: [Tags.API] }, async ({ api, playwright, baseURL }) => {
  const secondRequest = await playwright.request.newContext({ baseURL });
  const second = new FormaApi(secondRequest);
  const { emailTemplate, ...registration } = data.input.buyer;
  const buyer = { ...registration, email: uniqueEmail(emailTemplate) };
  try {
    await test.step('1. Register a buyer and verify authentication without exposed credentials.', async () => {
      const { status, data: user } = await api.createUser(buyer);
      const state = await api.state();
      expect(status, 'Registration should return the expected creation status').toBe(data.expected.registrationStatus);
      expect(state.currentUserId, 'Registration should authenticate the new buyer in the same session').toBe(user?.id);
      expect(user?.email, 'The registered buyer should have the submitted email').toBe(buyer.email);
      expect(state.users.every(item => data.expected.forbiddenUserFields.every(field => !(field in item))), 'The API snapshot should not expose password hashes or salts').toBeTruthy();
    });
    await test.step('2. Add a cart item and verify another session remains isolated.', async () => {
      const { status, data: cart } = await api.addCartItem(data.input.cart);
      const other = await second.state();
      const otherCart = await second.getCart();
      expect(status, 'Adding a valid cart item should return the expected status').toBe(data.expected.cartStatus);
      expect(cart, 'The first buyer should have one cart line').toHaveLength(data.expected.cartLines);
      expect(other.currentUserId, 'The second session should remain anonymous').toBeNull();
      expect(other.users.some(user => user?.email === buyer.email), 'The second session should not contain the first buyer').toBeFalsy();
      expect(otherCart.data, 'The second session should have an empty cart').toEqual(data.expected.emptyCart);
    });
    await test.step('3. Sign out of the buyer account.', async () => {
      const signedOut = await api.signOut(data.input.logout);
      expect(signedOut.status, 'Signing out should return the expected status').toBe(data.expected.logoutStatus);
    });

    await test.step('4. Request orders while signed out.', async () => {
      const denied = await api.getOrders();
      expect(denied.status, 'Signed-out sessions should not access buyer orders').toBe(data.expected.unauthorizedStatus);
    });

    await test.step('5. Try signing in with an incorrect password.', async () => {
      const failedLogin = await api.signIn({ email: buyer.email, password: data.input.invalidPassword });
      const sessionSnapshot = await api.state();
      expect(failedLogin.status, 'Incorrect credentials should return HTTP 401').toBe(data.expected.unauthorizedStatus);
      expect(sessionSnapshot.currentUserId, 'Failed login should leave the session anonymous').toBeNull();
    });

    await test.step('6. Sign in with valid credentials and inspect the saved cart.', async () => {
      const { status, data: user } = await api.signIn(buyer);
      const savedCart = await api.getCart();
      expect(status, 'Valid credentials should return the expected login status').toBe(data.expected.loginStatus);
      expect(user?.email, 'Valid credentials should restore the registered buyer').toBe(buyer.email);
      expect(savedCart.data, 'Signing back in should preserve the buyer cart').toHaveLength(data.expected.cartLines);
    });
    await test.step('7. Delete the buyer session and verify its data and authentication are removed.', async () => {
      const oldCookie = await api.cookieHeader();
      await api.deleteSession();
      const denied = await api.getOrders({ headers: { Cookie: oldCookie } });
      const fresh = await api.state();
      const savedCart = await api.getCart();
      expect(denied.status, 'The deleted session cookie should no longer authorize order access').toBe(data.expected.unauthorizedStatus);
      expect(fresh.currentUserId, 'A fresh session should be anonymous').toBeNull();
      expect(fresh.users.some(user => user?.email === buyer.email), 'A fresh session should not retain the removed buyer').toBeFalsy();
      expect(savedCart.data, 'A fresh session should not retain the removed cart').toEqual(data.expected.emptyCart);
    });
  } finally {
    try { await second.deleteSession(); } finally { await secondRequest.dispose(); }
  }
});

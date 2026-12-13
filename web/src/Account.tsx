import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { store } from './store';
import type { CartLine, Delivery, Order, OrderItem, Variant } from './types';
import { EmptyState, Icon, OrderBadge, ProductImage, formatDate, money, statusLabels, useMarket } from './ui';

type Toast = (message: string, type?: 'success' | 'error') => void;

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
}

function groupBySeller<T extends { sellerId: string }>(items: T[]): Array<[string, T[]]> {
  const groups = new Map<string, T[]>();
  items.forEach(item => groups.set(item.sellerId, [...(groups.get(item.sellerId) || []), item]));
  return [...groups.entries()];
}

function downloadReceipt(order: Order, toast: Toast): void {
  try {
    const lines = [
      'FORMA — demo order confirmation',
      `Order: ${order.number}`,
      `Date: ${formatDate(order.createdAt)}`,
      `Buyer: ${order.customer.name}`,
      `Email: ${order.customer.email}`,
      `Status: ${statusLabels[order.status]}`,
      '',
      ...groupBySeller(order.items).flatMap(([sellerId, items]) => [
        store.seller(sellerId)?.name || 'Shop FORMA',
        `Shop status: ${statusLabels[order.sellerStatuses[sellerId] || order.status]}`,
        ...items.map(item => `${item.name} | ${item.size} / ${item.color} | ${item.quantity} pcs. × ${money(item.price)} = ${money(item.price * item.quantity)}`),
        '',
      ]),
      `Items: ${money(order.subtotal)}`,
      `Delivery: ${money(order.shippingCost)}`,
      `Original total: ${money(order.total)}`,
      `Refunded: ${money(order.refundAmount)}`,
      `Total after refunds: ${money(order.total - order.refundAmount)}`,
      '',
      `Recipient: ${order.shipping.name}`,
      order.delivery === 'pickup'
        ? 'Delivery: pickup'
        : `Address: ${order.shipping.address}, ${order.shipping.city}, ${order.shipping.postalCode}`,
      '',
      'Simulated payment. This document is not a tax receipt.',
    ];
    const url = URL.createObjectURL(new Blob(['\uFEFF', lines.join('\n')], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `FORMA-${order.number}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('Your order confirmation is ready to download.', 'success');
  } catch (error) {
    toast(errorMessage(error), 'error');
  }
}

async function changeVariant(line: CartLine, field: 'size' | 'color', value: string, toast: Toast): Promise<void> {
  const otherField = field === 'size' ? 'color' : 'size';
  const candidates = line.product.variants.filter(variant => variant[field] === value && variant.stock >= line.quantity);
  const selected: Variant | undefined = candidates.find(variant => variant[otherField] === line.variant[otherField]) || candidates[0];
  if (!selected) {
    toast('The requested quantity is unavailable.', 'error');
    return;
  }
  if (selected.id === line.variant.id) return;
  try {
    await store.addToCart(line.product.id, selected.id, line.quantity);
    await store.setCartQty(line.lineId, 0);
    toast(`Selected option: ${selected.size} / ${selected.color}.`, 'success');
  } catch (error) {
    toast(errorMessage(error), 'error');
  }
}

export function CartContents({ toast }: { toast: Toast }) {
  useMarket();
  const entries = store.cart();
  const grouped = groupBySeller(entries.map(entry => ({ ...entry, sellerId: entry.product.sellerId })));
  const setQuantity = async (line: CartLine, quantity: number): Promise<void> => {
    try { await store.setCartQty(line.lineId, quantity); }
    catch (error) { toast(errorMessage(error), 'error'); }
  };

  if (!entries.length) return <EmptyState title="Your bag is empty" description="Find a piece that feels like you." />;

  return <div className="cart-contents">
    {grouped.map(([sellerId, lines]) => <section className="cart-seller-group" key={sellerId} aria-label={`Items from ${store.seller(sellerId)?.name || 'FORMA'}`}>
      <header className="cart-seller-heading"><Icon name="store" size={17} /><h3>{store.seller(sellerId)?.name || 'Shop FORMA'}</h3><span>{lines.length} items.</span></header>
      {lines.map(line => {
        const sizes = [...new Set(line.product.variants.map(variant => variant.size))];
        const colors = [...new Set(line.product.variants.map(variant => variant.color))];
        const unavailable = !line.product.active || line.variant.stock < line.quantity;
        return <article data-testid="cart-line" className="cart-line" key={line.lineId}>
          <a className="cart-line-visual" href={`#/product/${line.product.id}`}><ProductImage imageKey={line.product.imageKey} alt={line.product.name} className="cart-line-image" /></a>
          <div className="cart-line-main">
            <div className="cart-line-title"><a data-testid="cart-product-name" href={`#/product/${line.product.id}`}>{line.product.name}</a><button type="button" data-testid="cart-remove" className="cart-remove" aria-label={`Remove ${line.product.name} from bag`} onClick={() => setQuantity(line, 0)}><Icon name="close" size={17} /></button></div>
            <p className="cart-unit-price">{money(line.product.price)} each.</p>
            <div className="cart-variant-controls">
              <label>Size<select data-testid="cart-size" aria-label={`Size: ${line.product.name}`} value={line.variant.size} disabled={!line.product.active} onChange={event => changeVariant(line, 'size', event.target.value, toast)}>
                {sizes.map(size => <option key={size} value={size} disabled={!line.product.variants.some(variant => variant.size === size && variant.stock >= line.quantity)}>{size}</option>)}
              </select></label>
              <label>Colour<select data-testid="cart-colour" aria-label={`Colour: ${line.product.name}`} value={line.variant.color} disabled={!line.product.active} onChange={event => changeVariant(line, 'color', event.target.value, toast)}>
                {colors.map(color => <option key={color} value={color} disabled={!line.product.variants.some(variant => variant.color === color && variant.stock >= line.quantity)}>{color}</option>)}
              </select></label>
            </div>
            {unavailable && <p data-testid="cart-stock-warning" className="cart-stock-warning" role="status">{!line.product.active ? 'This item is no longer for sale. Remove it from your bag.' : `Stock changed. Available ${line.variant.stock} pcs.`}</p>}
            <div className="cart-line-bottom">
              <div className="cart-quantity" aria-label={`Quantity: ${line.product.name}`}>
                <button data-testid="cart-decrease" type="button" aria-label={`Decrease quantity ${line.product.name}`} disabled={line.quantity <= 1} onClick={() => setQuantity(line, line.quantity - 1)}><Icon name="minus" size={14} /></button>
                <output data-testid="cart-quantity" aria-label="Item quantity">{line.quantity}</output>
                <button data-testid="cart-increase" type="button" aria-label={`Increase quantity ${line.product.name}`} disabled={!line.product.active || line.quantity >= line.variant.stock} onClick={() => setQuantity(line, line.quantity + 1)}><Icon name="plus" size={14} /></button>
              </div>
              <strong data-testid="cart-line-total">{money(line.product.price * line.quantity)}</strong>
            </div>
          </div>
        </article>;
      })}
    </section>)}
  </div>;
}

export function CartSummary({ delivery = 'standard', onCheckout }: { delivery?: Delivery; onCheckout?: () => void }) {
  useMarket();
  const totals = store.cartTotals(delivery);
  return <section className="cart-summary" aria-label="Order summary">
    <h2>Your order</h2>
    <dl className="cart-totals">
      <div><dt>Items <span>({totals.itemsCount})</span></dt><dd>{money(totals.subtotal)}</dd></div>
      <div><dt>{delivery === 'pickup' ? 'Pickup' : 'Delivery'}</dt><dd>{totals.shippingCost ? money(totals.shippingCost) : 'Free'}</dd></div>
      <div className="cart-total"><dt>Total</dt><dd data-testid="cart-total">{money(totals.total)}</dd></div>
    </dl>
    {onCheckout && <button data-testid="cart-checkout" className="button primary cart-checkout-button" type="button" disabled={!totals.itemsCount} onClick={onCheckout}>Checkout<Icon name="chevron-right" size={17} /></button>}
    <p className="cart-summary-note"><Icon name="lock" size={14} />Demo purchase. No payment will be taken</p>
  </section>;
}

export function CheckoutPage({ onAuth, onComplete, toast }: { onAuth: () => void; onComplete: (order: Order) => void; toast: Toast }) {
  useMarket();
  const [delivery, setDelivery] = useState<Delivery>('standard');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const user = store.currentUser();
  const totals = store.cartTotals(delivery);

  async function submit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (submittingRef.current) return;
    submittingRef.current = true;
    setSubmitting(true);
    setError('');
    const values = new FormData(event.currentTarget);
    try {
      const order = await store.checkout({
        name: String(values.get('name') || ''),
        address: String(values.get('address') || ''),
        city: String(values.get('city') || ''),
        postalCode: String(values.get('postalCode') || ''),
        delivery,
        payment: 'demo',
      });
      toast(`Order ${order.number} confirmed.`, 'success');
      onComplete(order);
    } catch (caught) {
      const message = errorMessage(caught);
      setError(message);
      toast(message, 'error');
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  if (!user) return <main className="shop-page checkout-page"><EmptyState icon="user" title="Sign in to check out" description="We will save your bag and add the purchase to your order history."><button data-testid="account-sign-in" type="button" className="button primary" onClick={onAuth}>Sign in or register</button></EmptyState></main>;
  if (!totals.itemsCount) return <main className="shop-page checkout-page"><EmptyState title="Your bag is empty" description="Add items to your bag to check out." /></main>;

  return <main className="shop-page checkout-page">
    <a className="shop-back" href="#/cart">← Back to bag</a>
    <header className="shop-page-heading"><p className="shop-kicker">CHECKOUT / CHECKOUT</p><h1>Almost yours.</h1><p>Choose how to receive your order.</p></header>
    <div className="checkout-layout">
      <form className="checkout-form" key={user.id} onSubmit={submit}>
        <fieldset className="checkout-section" disabled={submitting}>
          <legend><span>01</span>Contact details</legend>
          <div className="checkout-fields">
            <label className="checkout-field">Recipient name<input data-testid="checkout-recipient-name" name="name" autoComplete="name" defaultValue={user.name} minLength={2} maxLength={100} required /></label>
            <label className="checkout-field">Email on account<input data-testid="checkout-account-email" name="email" type="email" value={user.email} autoComplete="email" readOnly /></label>
          </div>
        </fieldset>
        <fieldset className="checkout-section" disabled={submitting}>
          <legend><span>02</span>Delivery method</legend>
          <div className="checkout-delivery-options">
            <label className={`checkout-delivery-option${delivery === 'standard' ? ' is-selected' : ''}`}><input data-testid="checkout-delivery-standard" type="radio" name="delivery" value="standard" checked={delivery === 'standard'} onChange={() => setDelivery('standard')} /><Icon name="truck" size={22} /><span><strong>Standard delivery</strong><small>See order summary for cost</small></span></label>
            <label className={`checkout-delivery-option${delivery === 'pickup' ? ' is-selected' : ''}`}><input data-testid="checkout-delivery-pickup" type="radio" name="delivery" value="pickup" checked={delivery === 'pickup'} onChange={() => setDelivery('pickup')} /><Icon name="pin" size={22} /><span><strong>Pickup</strong><small>Free · collection point FORMA</small></span></label>
          </div>
          {delivery === 'standard' ? <div className="checkout-fields">
            <label className="checkout-field checkout-field-wide">Street address and flat number<input data-testid="checkout-street-address" name="address" autoComplete="street-address" placeholder="Calle del Sol, 12, 3A" maxLength={200} required /></label>
            <label className="checkout-field">City<input data-testid="checkout-city" name="city" autoComplete="address-level2" placeholder="Madrid" maxLength={100} required /></label>
            <label className="checkout-field">Postcode<input data-testid="checkout-postcode" name="postalCode" autoComplete="postal-code" placeholder="28001" maxLength={20} required /></label>
          </div> : <p className="checkout-pickup-note">Your order will appear in your account. Delivery is simulated in this demo.</p>}
        </fieldset>
        <fieldset className="checkout-section" disabled={submitting}>
          <legend><span>03</span>Payment</legend>
          <div className="checkout-payment"><Icon name="lock" size={22} /><div><strong>Demo payment</strong><p>No card details needed. You will not be charged.</p></div><span className="checkout-demo-label">DEMO</span></div>
        </fieldset>
        {error && <p data-testid="checkout-error" className="checkout-error" role="alert">{error}</p>}
        <button data-testid="checkout-place-order" type="submit" className="button primary checkout-submit" disabled={submitting}>{submitting ? 'Placing order…' : `Place order for ${money(totals.total)}`}<Icon name="chevron-right" size={18} /></button>
      </form>
      <aside className="checkout-sidebar"><CartSummary delivery={delivery} /><div className="checkout-items"><CartContents toast={toast} /></div></aside>
    </div>
  </main>;
}

export function AccountPage({ onAuth, onLogout, onSeller, toast }: { onAuth: () => void; onLogout: () => void; onSeller: () => void; toast: Toast }) {
  useMarket();
  const user = store.currentUser();
  if (!user) return <main className="shop-page account-page"><EmptyState icon="user" title="Your account FORMA" description="Sign in to view orders and save favourites."><button data-testid="account-sign-in" type="button" className="button primary" onClick={onAuth}>Sign in or register</button></EmptyState></main>;
  const orders = store.userOrders();
  return <main className="shop-page account-page">
    <header className="shop-page-heading"><p className="shop-kicker">MY ACCOUNT / MY ACCOUNT</p><h1 data-testid="account-greeting">Hello, {user.name}.</h1><p>Your wardrobe, your stories.</p></header>
    <div className="account-layout">
      <aside className="account-profile">
        <div className="account-avatar" aria-hidden="true">{user.name.slice(0, 1).toUpperCase()}</div>
        <h2>{user.name}</h2><p>{user.email}</p><span className="account-role">{user.role === 'seller' ? 'Seller' : 'Buyer'}</span>
        <dl className="account-profile-details"><div><dt>Member since</dt><dd>{formatDate(user.createdAt)}</dd></div><div><dt>Orders</dt><dd>{orders.length}</dd></div></dl>
        <div className="account-actions">
          <a className="button secondary" href="#/favorites"><Icon name="heart" size={17} />Favourites</a>
          {user.role === 'seller' && <button className="button secondary" type="button" onClick={onSeller}><Icon name="store" size={17} />Seller dashboard</button>}
          <button data-testid="account-logout" className="account-logout" type="button" onClick={onLogout}><Icon name="logout" size={17} />Sign out</button>
        </div>
      </aside>
      <section className="account-orders" aria-labelledby="account-orders-heading">
        <div className="account-section-heading"><h2 id="account-orders-heading">My orders</h2><span>{orders.length}</span></div>
        {!orders.length ? <EmptyState icon="package" title="No orders yet" description="Your purchases will appear here." /> : orders.map(order => <article data-testid="account-order" className="account-order" key={order.id}>
          <header className="account-order-header"><div><a data-testid="account-order-number" className="account-order-number" href={`#/order/${order.id}`}>Order {order.number}</a><p>{formatDate(order.createdAt)}</p></div><OrderBadge order={order} /></header>
          <div className="account-order-body"><div className="account-order-images">{order.items.slice(0, 3).map((item, index) => <ProductImage key={`${item.productId}-${item.variantId}-${index}`} imageKey={item.imageKey} alt={item.name} />)}{order.items.length > 3 && <span className="account-order-more">+{order.items.length - 3}</span>}</div><div className="account-order-total"><strong data-testid="account-order-total">{money(order.total)}</strong><span data-testid="account-order-quantity">{order.items.reduce((sum, item) => sum + item.quantity, 0)} pcs.</span>{order.refundAmount > 0 && <small>Refunded {money(order.refundAmount)}</small>}</div></div>
          <footer className="account-order-actions"><a className="account-order-link" href={`#/order/${order.id}`}>View order<Icon name="chevron-right" size={16} /></a><button data-testid={`account-receipt-${order.id}`} type="button" className="account-receipt" onClick={() => downloadReceipt(order, toast)}><Icon name="download" size={16} />Confirmation</button></footer>
        </article>)}
      </section>
    </div>
  </main>;
}

function OrderItems({ items }: { items: OrderItem[] }) {
  return <div className="account-order-lines">{items.map((item, index) => <div data-testid="order-item" className="account-order-line" key={`${item.productId}-${item.variantId}-${index}`}>
    <ProductImage imageKey={item.imageKey} alt={item.name} />
    <div><a data-testid="order-item-name" href={`#/product/${item.productId}`}>{item.name}</a><p data-testid="order-item-variant">Size {item.size} · {item.color}</p><span data-testid="order-item-quantity-price">{item.quantity} pcs. × {money(item.price)}</span></div>
    <strong>{money(item.price * item.quantity)}</strong>
  </div>)}</div>;
}

export function OrderPage({ id, recent, toast }: { id: string; recent?: Order | string | boolean | null; toast: Toast }) {
  useMarket();
  const user = store.currentUser();
  const order = user ? store.userOrders().find(item => item.id === id && item.userId === user.id) : undefined;
  if (!order) return <main className="shop-page account-page"><EmptyState icon="package" title="Order unavailable" description={user ? 'This order is not in your account.' : 'Sign in with the account used to place the order.'}><a className="button primary" href="#/account">Go to account</a></EmptyState></main>;
  const isRecent = typeof recent === 'boolean' ? recent : typeof recent === 'string' ? recent === order.id : recent?.id === order.id;
  const groups = groupBySeller(order.items);
  return <main className="shop-page account-order-page">
    <a data-testid="order-history-link" className="shop-back" href="#/account">← All my orders</a>
    {isRecent && <div className="account-order-success" role="status"><span><Icon name="check" size={25} /></span><div><h2 data-testid="order-confirmation">Order confirmed.</h2><p>Thank you for supporting independent brands. Your order details are below.</p></div></div>}
    <header className="account-order-page-header"><div><p className="shop-kicker">ORDER / ORDER DETAILS</p><h1 data-testid="order-number">{order.number}</h1><p>Placed on {formatDate(order.createdAt)}</p></div><OrderBadge order={order} /></header>
    <div className="account-order-layout">
      <section data-testid="order-items" className="account-order-products" aria-label="Order items">
        {groups.map(([sellerId, items]) => <section className="account-order-seller" key={sellerId}>
          <header><h2><Icon name="store" size={18} />{store.seller(sellerId)?.name || 'Shop FORMA'}</h2><OrderBadge order={{ ...order, status: order.sellerStatuses[sellerId] || order.status, sellerStatuses: { [sellerId]: order.sellerStatuses[sellerId] || order.status } }} /></header>
          <OrderItems items={items} />
        </section>)}
        <div className="account-order-info-grid">
          <section data-testid="order-delivery" className="account-order-info"><h2><Icon name="pin" size={18} />{order.delivery === 'pickup' ? 'Pickup' : 'Delivery'}</h2><p data-testid="order-recipient-name">{order.shipping.name}</p>{order.delivery === 'pickup' ? <p data-testid="order-pickup-point">Collection point FORMA</p> : <address data-testid="order-address">{order.shipping.address}<br />{order.shipping.city}, {order.shipping.postalCode}</address>}</section>
          <section className="account-order-info"><h2><Icon name="user" size={18} />Contact details</h2><p>{order.customer.name}</p><p>{order.customer.email}</p></section>
        </div>
      </section>
      <aside className="account-order-summary">
        <h2>Order summary</h2>
        <dl className="cart-totals"><div><dt>Items</dt><dd>{money(order.subtotal)}</dd></div><div><dt>{order.delivery === 'pickup' ? 'Pickup' : 'Delivery'}</dt><dd>{order.shippingCost ? money(order.shippingCost) : 'Free'}</dd></div><div className="cart-total"><dt>Order total</dt><dd data-testid="order-total">{money(order.total)}</dd></div>{order.refundAmount > 0 && <><div className="account-refund"><dt>Refunded</dt><dd>−{money(order.refundAmount)}</dd></div><div className="cart-total"><dt>After refunds</dt><dd>{money(order.total - order.refundAmount)}</dd></div></>}</dl>
        <p className="account-payment-status">{order.paymentStatus === 'refunded' ? 'Fully refunded' : order.paymentStatus === 'partially_refunded' ? 'Partially refunded' : 'Paid'}<span>Demo payment</span></p>
        <button data-testid="order-download" className="button secondary account-download" type="button" onClick={() => downloadReceipt(order, toast)}><Icon name="download" size={17} />Download confirmation .txt</button>
        <a className="account-continue" href="#/catalog">Continue shopping<Icon name="chevron-right" size={16} /></a>
      </aside>
    </div>
  </main>;
}

import { useCallback, useEffect, useRef, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { store } from './store';
import type { Role, User } from './types';
import { Icon, EmptyState, useMarket } from './ui';
import { AboutPage, BrandsPage, CatalogPage, HomePage, ProductPage } from './Storefront';
import { AccountPage, CartContents, CartSummary, CheckoutPage, OrderPage } from './Account';
import SellerDashboard from './SellerDashboard';

type ModalName = 'auth' | 'cart' | 'account' | 'reset' | 'delivery' | null;
type Notification = { id: number; message: string; type: 'success' | 'error' };
type Toast = (message: string, type?: 'success' | 'error') => void;

function readRoute() {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  const [path, search = ''] = raw.split('?');
  return { path: path.replace(/\/$/, '') || '/', params: new URLSearchParams(search) };
}

function Dialog({ children, title, onClose, drawer = false, testId }: { children: ReactNode; title: string; testId: string; onClose: () => void; drawer?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { dialog?.close(); document.body.style.overflow = previous; };
  }, []);
  return <dialog data-testid={testId} ref={ref} className={'app-dialog ' + (drawer ? 'cart-drawer' : '')} aria-labelledby="dialog-title" onCancel={event => { event.preventDefault(); onClose(); }} onClick={event => {
    if (event.target instanceof Element && event.target.closest('a[href^="#/"]')) { onClose(); return; }
    if (event.target !== event.currentTarget) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) onClose();
  }}>
    <header className="dialog-heading"><h2 id="dialog-title">{title}</h2><button className="icon-button" type="button" aria-label="Close window" onClick={onClose}><Icon name="close" size={22} /></button></header>
    <div className="dialog-body">{children}</div>
  </dialog>;
}

function AuthForm({ initialRole, onSuccess }: { initialRole: Role; onSuccess: (user: User) => void }) {
  const [mode, setMode] = useState<'login' | 'signup'>(initialRole === 'seller' ? 'signup' : 'login');
  const [role, setRole] = useState<Role>(initialRole);
  const [demoSeller, setDemoSeller] = useState('s1');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;
    const values = new FormData(event.currentTarget);
    setPending(true); setError('');
    try {
      const email = String(values.get('email') || ''), password = String(values.get('password') || '');
      const user = mode === 'login' ? await store.login(email, password) : await store.register({
        name: String(values.get('name') || ''), email, password, role,
        shopName: String(values.get('shopName') || ''), city: String(values.get('city') || ''),
      });
      onSuccess(user);
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Sign-in failed. Please try again.'); }
    finally { setPending(false); }
  };
  const demo = async () => {
    try { onSuccess(await store.demoLogin(role, demoSeller)); }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'Could not open demo account.'); }
  };
  return <div className="auth-content">
    <p className="auth-intro">{mode === 'login' ? 'Your favourites and brands are waiting.' : 'Build your wardrobe or open your own shop.'}</p>
    <div className="auth-tabs" role="group" aria-label="Sign in or register">
      <button data-testid="auth-login-tab" type="button" className={mode === 'login' ? 'selected' : ''} aria-pressed={mode === 'login'} onClick={() => { setMode('login'); setError(''); }}>Sign in</button>
      <button data-testid="auth-signup-tab" type="button" className={mode === 'signup' ? 'selected' : ''} aria-pressed={mode === 'signup'} onClick={() => { setMode('signup'); setError(''); }}>Create account</button>
    </div>
    <div className="auth-roles" role="group" aria-label="Account type">
      <button type="button" className={role === 'buyer' ? 'selected' : ''} aria-pressed={role === 'buyer'} onClick={() => setRole('buyer')}><Icon name="bag" size={18} />Buyer</button>
      <button data-testid="auth-role-seller" type="button" className={role === 'seller' ? 'selected' : ''} aria-pressed={role === 'seller'} onClick={() => setRole('seller')}><Icon name="store" size={18} />Seller</button>
    </div>
    <form className="auth-form" onSubmit={submit} key={mode}>
      <fieldset disabled={pending}>
        {mode === 'signup' && <label>Your name<input data-testid="auth-name" name="name" autoComplete="name" placeholder="What should we call you?" minLength={2} maxLength={80} required /></label>}
        <label>Email<input data-testid="auth-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" maxLength={160} required /></label>
        <label>Password<input data-testid="auth-password" name="password" type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} placeholder={mode === 'signup' ? 'At least 8 characters' : 'Your password'} minLength={mode === 'signup' ? 8 : undefined} required /></label>
        {mode === 'signup' && role === 'seller' && <><label>Shop name<input data-testid="auth-shop-name" name="shopName" placeholder="Your brand name" minLength={2} maxLength={80} required /></label><label>City<input data-testid="auth-city" name="city" placeholder="e.g. Barcelona" maxLength={80} required /></label></>}
        {error && <p data-testid="auth-error" className="form-error" role="alert">{error}</p>}
        <button data-testid="auth-submit" className="button primary" type="submit" disabled={pending}>{pending ? 'Please wait…' : mode === 'login' ? 'Sign in to your account' : role === 'seller' ? 'Create shop' : 'Create account'}</button>
      </fieldset>
    </form>
    <div className="auth-demo">
      <p>Explore the demo?</p>
      {role === 'seller' && <label className="demo-shop-select"><span>Demo shop</span><select value={demoSeller} onChange={event => setDemoSeller(event.target.value)}>{store.sellers().filter(seller => seller.isDemo).map(seller => <option value={seller.id} key={seller.id}>{seller.name}</option>)}</select></label>}
      <button data-testid={`auth-demo-${role}`} className="button secondary" type="button" disabled={pending} onClick={demo}>Sign in as {role === 'seller' ? 'demo seller' : 'demo buyer'}</button>
      <small>Use a demo account or fictional details. Payments are simulated.</small>
    </div>
  </div>;
}

export default function App() {
  useMarket();
  const [route, setRoute] = useState(readRoute);
  const [modal, setModal] = useState<ModalName>(null);
  const [authRole, setAuthRole] = useState<Role>('buyer');
  const [authTarget, setAuthTarget] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [recentOrder, setRecentOrder] = useState('');
  const nextNotification = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const user = store.currentUser();
  const cartCount = store.cartTotals().itemsCount;
  const wishlistCount = store.wishlistIds().length;

  const toast = useCallback<Toast>((message, type = 'success') => {
    const id = ++nextNotification.current;
    setNotifications(previous => [...previous.slice(-2), { id, message, type }]);
    timers.current.push(setTimeout(() => setNotifications(previous => previous.filter(item => item.id !== id)), 4300));
  }, []);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => {
    const onHashChange = () => {
      setRoute(readRoute()); setModal(null); setMenuOpen(false); setSearchOpen(false);
      window.scrollTo({ top: 0, behavior: 'instant' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);
  useEffect(() => {
    const names: Record<string, string> = { '/': 'Independent fashion', '/catalog': 'Collection', '/brands': 'Brands', '/cart': 'Bag', '/wishlist': 'Favourites', '/favorites': 'Favourites', '/checkout': 'Checkout', '/account': 'My account', '/about': 'About' };
    const title = route.path.startsWith('/product/') ? store.product(route.path.split('/')[2])?.name : route.path.startsWith('/seller') ? 'Seller dashboard' : route.path.startsWith('/shop/') ? store.seller(route.path.split('/')[2])?.name : route.path.startsWith('/order/') ? 'Your order' : names[route.path];
    document.title = (title || 'Page not found') + ' — FORMA';
  }, [route]);

  const navigate = (path: string) => { setModal(null); setMenuOpen(false); window.location.hash = path; };
  const openAuth = (role: Role = 'buyer', target = '') => { setAuthRole(role); setAuthTarget(target); setModal('auth'); };
  const afterAuth = (account: User) => {
    toast('Hello, ' + account.name + '.');
    navigate(authTarget || (account.role === 'seller' ? '/seller/overview' : '/account'));
  };
  const logout = async () => { try { await store.logout(); setRecentOrder(''); navigate('/'); toast('Signed out.'); } catch (error) { toast(error instanceof Error ? error.message : 'Could not sign out.', 'error'); } };
  const checkout = () => user ? navigate('/checkout') : openAuth('buyer', '/checkout');
  const doSearch = (event: FormEvent) => { event.preventDefault(); navigate('/catalog?' + new URLSearchParams({ q: search.trim() })); setSearchOpen(false); };

  let page: ReactNode;
  const { path, params } = route;
  if (path === '/') page = <main><HomePage toast={toast} /></main>;
  else if (path === '/catalog') page = <main><CatalogPage params={params} toast={toast} /></main>;
  else if (path === '/wishlist' || path === '/favorites') page = <main><CatalogPage params={params} toast={toast} favorites /></main>;
  else if (path === '/brands') page = <main><BrandsPage /></main>;
  else if (path.startsWith('/shop/')) page = <main><CatalogPage params={params} toast={toast} sellerId={path.split('/')[2]} /></main>;
  else if (path.startsWith('/product/')) page = <main><ProductPage key={path.split('/')[2]} id={path.split('/')[2]} toast={toast} onCart={() => setModal('cart')} /></main>;
  else if (path === '/cart') page = <main className="shop-page"><header className="shop-page-heading"><p className="shop-kicker">YOUR SELECTION / {cartCount} PCS.</p><h1>Almost yours.</h1></header><div className={'full-cart-layout ' + (!cartCount ? 'is-empty' : '')}><CartContents toast={toast} />{cartCount > 0 && <CartSummary onCheckout={checkout} />}</div></main>;
  else if (path === '/checkout') page = <CheckoutPage onAuth={() => openAuth('buyer', '/checkout')} onComplete={order => { setRecentOrder(order.id); navigate('/order/' + order.id); }} toast={toast} />;
  else if (path === '/account') page = <AccountPage onAuth={() => openAuth()} onLogout={logout} onSeller={() => navigate('/seller/overview')} toast={toast} />;
  else if (path.startsWith('/order/')) page = <OrderPage id={path.split('/')[2]} recent={recentOrder} toast={toast} />;
  else if (path.startsWith('/seller')) {
    const tab = path.split('/')[2];
    page = <main><SellerDashboard key={user?.id || 'guest'} tab={tab === 'products' || tab === 'orders' ? tab : 'overview'} onAuth={role => openAuth(role, '/seller/overview')} toast={toast} /></main>;
  } else if (path === '/about') page = <main><AboutPage /></main>;
  else page = <main className="container"><EmptyState icon="search" title="Page not found" description="Your next favourite piece may be in the collection." /></main>;

  return <>
    <a className="skip-link" href="#main-content" onClick={event => { event.preventDefault(); document.getElementById('main-content')?.focus(); }}>Skip to content</a>
    <div className="announcement"><span>Independent brands. One wardrobe.</span><span className="demo-marker">Demo store</span></div>
    <header className="site-header">
      <div className="header-main container">
        <div className="header-left"><button className="icon-button mobile-menu-button" type="button" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}><Icon name={menuOpen ? 'close' : 'menu'} size={23} /></button><nav className="desktop-nav" aria-label="Main navigation"><a href="#/catalog" aria-current={path === '/catalog' ? 'page' : undefined}>Collection</a><a href="#/brands" aria-current={path === '/brands' ? 'page' : undefined}>Brands</a><a href="#/catalog?sort=newest">New arrivals</a></nav></div>
        <a className="wordmark" href="#/" aria-label="FORMA — home"><span className="brand-symbol" aria-hidden="true">✳</span>FORMA<span className="wordmark-dot">®</span></a>
        <div className="header-actions">
          <button data-testid="header-search-toggle" className="icon-button" type="button" aria-label={searchOpen ? 'Close search' : 'Search products'} aria-expanded={searchOpen} onClick={() => setSearchOpen(!searchOpen)}><Icon name={searchOpen ? 'close' : 'search'} size={21} /></button>
          <a data-testid="header-wishlist" className="icon-button wishlist-header" href="#/wishlist" aria-label={'Favourites' + (wishlistCount ? ', ' + wishlistCount + ' items' : '')}><Icon name="heart" size={21} />{wishlistCount > 0 && <span className="tiny-count">{wishlistCount}</span>}</a>
          <button data-testid="header-account" className={'icon-button account-header ' + (user ? 'signed-in' : '')} type="button" aria-label={user ? 'Account: ' + user.name : 'Sign in to your account'} onClick={() => user ? setModal('account') : openAuth()}><Icon name="user" size={21} /></button>
          <button data-testid="header-bag" className="cart-header" type="button" aria-label={'Open bag, items: ' + cartCount} onClick={() => setModal('cart')}><Icon name="bag" size={21} /><span className="cart-header-text">Bag</span><span className="cart-count">{cartCount}</span></button>
        </div>
      </div>
      {searchOpen && <form className="header-search container" role="search" onSubmit={doSearch}><label className="sr-only" htmlFor="global-search">Search by name, description or brand</label><Icon name="search" size={22} /><input data-testid="header-search-input" id="global-search" autoFocus placeholder="Find a piece or brand…" value={search} onChange={event => setSearch(event.target.value)} /><button data-testid="header-search-submit" className="button primary" type="submit">Search</button></form>}
      {menuOpen && <nav className="mobile-nav container" aria-label="Mobile navigation"><a href="#/catalog">Collection</a><a href="#/brands">Brands</a><a href="#/catalog?sort=newest">New arrivals</a><a href="#/wishlist">Favourites</a><a href="#/seller/overview">Seller dashboard</a></nav>}
    </header>
    <div id="main-content" className="app-content" tabIndex={-1}>{page}</div>
    <footer className="site-footer"><div className="container footer-main"><div className="footer-about"><a href="#/" className="footer-wordmark">FORMA®</a><p>Clothes with character.<br />The people behind them.</p></div><div className="footer-links"><h2>For buyers</h2><a href="#/catalog">Collection</a><a href="#/brands">Our brands</a><button type="button" onClick={() => setModal('delivery')}>Delivery and payment</button></div><div className="footer-links"><h2>Your account</h2><a href="#/account">My account</a><a href="#/seller/overview">For sellers</a><a href="#/about">About</a></div><div className="footer-note"><span className="eyebrow">EXPLORE FORMA</span><p>Try shopping or running a store.</p><button className="underlined" type="button" onClick={() => openAuth('seller', '/seller/overview')}>Behind the scenes</button></div></div><div className="container footer-bottom"><span>© 2026 FORMA · Demo project</span><button type="button" onClick={() => setModal('reset')}>Reset demo data</button></div></footer>
    {modal && <Dialog key={modal} testId={`dialog-${modal}`} title={modal === 'cart' ? 'Your bag' : modal === 'auth' ? 'Welcome to FORMA' : modal === 'account' ? 'Your account' : modal === 'delivery' ? 'Delivery and payment' : 'Start over?'} onClose={() => setModal(null)} drawer={modal === 'cart'}>
      {modal === 'auth' && <AuthForm initialRole={authRole} onSuccess={afterAuth} />}
      {modal === 'cart' && <><CartContents toast={toast} />{cartCount > 0 && <><CartSummary onCheckout={checkout} /><a data-testid="cart-open-full" className="drawer-cart-link" href="#/cart" onClick={() => setModal(null)}>Open full bag</a></>}</>}
      {modal === 'account' && user && <div className="account-menu"><div className="account-menu-person"><span>{user.name.slice(0, 1)}</span><div><h3>{user.name}</h3><p>{user.email}</p><small>{user.role === 'seller' ? store.seller(user.sellerId || '')?.name : 'Buyer'}</small></div></div><a data-testid="account-menu-orders" href="#/account" onClick={() => setModal(null)}><Icon name="package" />My account and orders<Icon name="chevron-right" size={16} /></a><a href="#/wishlist" onClick={() => setModal(null)}><Icon name="heart" />Favourites<Icon name="chevron-right" size={16} /></a>{user.role === 'seller' && <a href="#/seller/overview" onClick={() => setModal(null)}><Icon name="store" />Seller dashboard<Icon name="chevron-right" size={16} /></a>}<button type="button" onClick={() => openAuth(user.role === 'seller' ? 'buyer' : 'seller')}><Icon name="user" />Switch account</button><button type="button" onClick={logout}><Icon name="logout" />Sign out</button></div>}
      {modal === 'delivery' && <div className="information-dialog"><Icon name="truck" size={34} /><p>Standard delivery costs <strong>5,90 €</strong>. For orders over <strong>120 €</strong> delivery is free. Pickup is always free.</p><h3>Try a purchase</h3><p>Add items to your bag, sign in or register and place an order. Payment and delivery are simulated, so no card details are needed.</p><button className="button primary" type="button" onClick={() => navigate('/catalog')}>Shop collection</button></div>}
      {modal === 'reset' && <div className="information-dialog"><p>This will remove your accounts, products, orders, bags and favourites <strong>in your current demo session</strong>. The original demo shops and orders will be restored.</p><div className="dialog-actions"><button className="button secondary" type="button" onClick={() => setModal(null)}>Keep my data</button><button className="button primary" type="button" onClick={async () => { try { await store.reset(); setRecentOrder(''); navigate('/'); toast('Demo collection restored.'); } catch (error) { toast(error instanceof Error ? error.message : 'Could not reset the demo.', 'error'); } }}>Reset demo</button></div></div>}
      {notifications.length > 0 && <div className="dialog-notifications" aria-live="polite">{notifications.slice(-1).map(item => <p data-testid="dialog-notification" key={item.id} className={'inline-notification ' + item.type}>{item.message}</p>)}</div>}
    </Dialog>}
    <div className="toast-region" aria-live={modal ? 'off' : 'polite'} aria-atomic="false">{!modal && notifications.map(item => <div key={item.id} data-testid={`notification-${item.type}`} className={'toast ' + item.type}><Icon name={item.type === 'error' ? 'close' : 'check'} size={18} /><span data-testid="notification-message">{item.message}</span><button type="button" aria-label="Close notification" onClick={() => setNotifications(previous => previous.filter(notification => notification.id !== item.id))}><Icon name="close" size={15} /></button></div>)}</div>
  </>;
}

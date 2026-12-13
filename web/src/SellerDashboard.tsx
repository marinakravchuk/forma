import { useEffect, useRef, useState, type FormEvent } from 'react';
import { store } from './store';
import { Icon, ProductImage, money } from './ui';
import { CATEGORIES, type Category, type OrderStatus, type Product, type ProductDraft, type SellerOrder, type SellerStats, type StatsPeriod } from './types';
import './seller.css';

type Tab = 'overview' | 'products' | 'orders';
interface Props {
  tab: Tab;
  onAuth: (role: 'buyer' | 'seller') => void;
  toast: (message: string, type?: 'success' | 'error') => void;
}
interface VariantField {
  id?: string;
  size: string;
  color: string;
  colorHex: string;
  stock: string;
}
interface ProductForm {
  id?: string;
  name: string;
  description: string;
  price: string;
  category: Category;
  imageKey: string;
  variants: VariantField[];
}

const STATUS_NAMES: Record<OrderStatus, string> = {
  new: 'New', processing: 'Processing', shipped: 'Shipped', delivered: 'Delivered', cancelled: 'Cancelled',
};
const STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  new: ['new', 'processing', 'cancelled'], processing: ['processing', 'shipped', 'cancelled'],
  shipped: ['shipped', 'delivered'], delivered: ['delivered'], cancelled: ['cancelled'],
};
const PERIOD_NAMES: Record<StatsPeriod, string> = {
  week: 'Last 7 days', month: 'Last 30 days', quarter: 'Last 90 days', all: 'Last year',
};
const IMAGES = [
  ['study','Form Study shirt'],['easy','Easy Day trousers'],['city','City Volume tee'],['cargo','Field Cargo tee'],['layer','Layer shirt'],['soft','Soft Structure shirt'],['ground','Common Ground tee'],['north','North Graphic tee'], ['abstract-shirt','Abstract print shirt'], ['basic-tee', 'Basic tee'],
  ['brown-print-tee', 'Brown graphic tee'], ['racers-tee', 'Racers tee'],
  ['camouflage-tee', 'Camouflage tee'], ['white-outfit', 'Ivory shirt'],
  ['oversized-tee', 'Oversized tee'], ['black-tee', 'Black tee'],
] as const;
const COLORS = [{ name: 'Black', hex: '#171717' }, { name: 'White', hex: '#f5f5f2' }] as const;
const count = (value: number) => value.toLocaleString('en-GB');
const date = (value: string, long = false) => new Date(value).toLocaleDateString('en-GB', {
  day: 'numeric', month: long ? 'long' : 'short', ...(long ? { year: 'numeric' as const } : {}),
});
const stockOf = (product: Product) => product.variants.reduce((total, variant) => total + variant.stock, 0);
const errorMessage = (error: unknown) => error instanceof Error ? error.message : 'Could not save changes. Please try again.';

function makeForm(product?: Product): ProductForm {
  return product ? {
    id: product.id, name: product.name, description: product.description,
    price: (product.price / 100).toFixed(2), category: product.category, imageKey: product.imageKey,
    variants: product.variants.map(variant => ({ ...variant, stock: String(variant.stock) })),
  } : {
    name: '', description: '', price: '', category: 'T-shirts', imageKey: 'black-tee',
    variants: ['S', 'M', 'L'].map(size => ({ size, color: 'Black', colorHex: '#171717', stock: '5' })),
  };
}

function StatusBadge({ status }: { status: OrderStatus }) {
  return <span data-testid="seller-order-badge" className={`seller-status seller-status-${status}`}><i aria-hidden="true" />{STATUS_NAMES[status]}</span>;
}

function RevenueChart({ series }: { series: SellerStats['chart'] }) {
  if (!series.some(point => point.revenue > 0)) {
    return <div data-testid="seller-chart-empty" className="seller-chart-empty"><Icon name="chart" size={28} /><p data-testid="seller-no-sales">No sales yet.</p><span>Revenue for this period will appear here.</span></div>;
  }
  const bucketSize = Math.max(1, Math.ceil(series.length / 14));
  const buckets: Array<{ label: string; last: string; revenue: number }> = [];
  for (let index = 0; index < series.length; index += bucketSize) {
    const bucket = series.slice(index, index + bucketSize);
    buckets.push({ label: bucket[0].label, last: bucket[bucket.length - 1].label, revenue: bucket.reduce((sum, point) => sum + point.revenue, 0) });
  }
  const max = Math.max(...buckets.map(bucket => bucket.revenue), 400);
  const ceiling = Math.ceil(max / 400) * 400;
  const left = 57, top = 20, baseline = 185, graphHeight = baseline - top;
  const step = (560 - left - 12) / buckets.length;
  const barWidth = Math.min(24, step * 0.55);
  return <div className="seller-chart"><svg viewBox="0 0 560 225" role="img" aria-label="Shop revenue chart in euros">
    <title>Revenue for selected period</title>
    <text x="12" y="13">€</text>
    {[0, 1, 2, 3, 4].map(tick => {
      const y = baseline - graphHeight * tick / 4;
      const amount = ceiling * tick / 4 / 100;
      return <g key={tick}><line x1={left} x2="548" y1={y} y2={y} className="seller-chart-grid" /><text x={left - 12} y={y + 4} textAnchor="end">{amount >= 1000 ? `${(amount / 1000).toLocaleString('en-GB', { maximumFractionDigits: 1 })}k` : Math.round(amount)}</text></g>;
    })}
    {buckets.map((bucket, index) => {
      const x = left + index * step + (step - barWidth) / 2;
      const height = bucket.revenue / ceiling * graphHeight;
      const showLabel = buckets.length <= 7 || index % Math.ceil(buckets.length / 5) === 0 || index === buckets.length - 1;
      return <g key={`${bucket.label}-${index}`}><rect data-testid="seller-revenue-bar" className={index === buckets.length - 1 ? 'seller-chart-bar is-latest' : 'seller-chart-bar'} x={x} y={baseline - height} width={barWidth} height={height} rx="2"><title data-testid="seller-revenue-title">{`${bucket.label}${bucket.last !== bucket.label ? ` — ${bucket.last}` : ''}: ${money(bucket.revenue)}`}</title></rect>{showLabel && <text x={x + barWidth / 2} y="211" textAnchor="middle">{bucket.label}</text>}</g>;
    })}
  </svg></div>;
}

interface OrderTableProps {
  orders: SellerOrder[];
  detailed?: boolean;
  expandedId: string | null;
  onExpand: (id: string) => void;
  onStatus: (orderId: string, status: OrderStatus) => void;
}
function OrderTable({ orders, detailed = false, expandedId, onExpand, onStatus }: OrderTableProps) {
  if (!orders.length) return <div className="seller-empty-inline"><Icon name="bag" size={26} /><h3>No orders yet</h3><p>Orders will appear here after your first sale.</p></div>;
  return <div className="seller-table-scroll" tabIndex={0} role="region" aria-label="Orders table"><table className="seller-table"><thead><tr><th>Order</th><th>Buyer</th><th>{detailed ? 'Items' : 'Date'}</th><th>Amount</th><th>Status</th>{detailed && <th><span className="seller-sr-only">Details</span></th>}</tr></thead><tbody>
    {orders.map(order => <OrderRows key={order.id} order={order} detailed={detailed} expanded={expandedId === order.id} onExpand={onExpand} onStatus={onStatus} />)}
  </tbody></table></div>;
}
function OrderRows({ order, detailed, expanded, onExpand, onStatus }: { order: SellerOrder; detailed: boolean; expanded: boolean; onExpand: OrderTableProps['onExpand']; onStatus: OrderTableProps['onStatus'] }) {
  const allowed = STATUS_TRANSITIONS[order.status];
  const paymentLabels = { paid: 'Paid', partially_refunded: 'Partial refund', refunded: 'Refunded' };
  return <>
    <tr data-testid={`seller-order-${order.id}`}><td><strong data-testid="seller-order-number" className="seller-order-number">{order.number}</strong>{detailed && <span className="seller-subtext">{date(order.createdAt)}</span>}</td><td><span>{order.customer.name}</span>{detailed && <span className="seller-subtext">{order.customer.email}</span>}</td><td>{detailed ? <div data-testid="seller-order-items" className="seller-order-items">{order.items.map((item, index) => <div key={`${item.variantId}-${index}`}>{item.name}<span>{item.size} · {item.color} · {item.quantity} pcs.</span></div>)}</div> : date(order.createdAt)}</td><td data-testid="seller-order-amount" className="seller-amount">{money(order.total)}</td><td>{detailed ? <select data-testid="seller-order-status" className="seller-select seller-status-select" value={order.status} disabled={allowed.length === 1} aria-label={`Order status ${order.number}`} onChange={event => onStatus(order.id, event.target.value as OrderStatus)}>{allowed.map(status => <option data-testid="seller-status-option" key={status} value={status}>{STATUS_NAMES[status]}</option>)}</select> : <StatusBadge status={order.status} />}</td>{detailed && <td><button data-testid="seller-order-expand" className="seller-icon-btn" aria-label={`Order details ${order.number}`} aria-expanded={expanded} onClick={() => onExpand(order.id)}><Icon name={expanded ? 'close' : 'eye'} size={18} /></button></td>}</tr>
    {detailed && expanded && <tr><td colSpan={6}><div data-testid={`seller-order-details-${order.id}`} className="seller-order-details"><div><h4>{order.delivery === 'pickup' ? 'Pickup' : 'Delivery address'}</h4><p data-testid="seller-order-recipient">{order.shipping.name || order.customer.name}</p><p data-testid="seller-order-address">{order.delivery === 'pickup' ? 'Customer selected pickup' : [order.shipping.address, order.shipping.city, order.shipping.postalCode].filter(Boolean).join(', ')}</p></div><div><h4>Order information</h4><p>Created: {date(order.createdAt, true)}</p><p data-testid="seller-order-payment">Payment: {paymentLabels[order.paymentStatus]}</p><p>Items from your shop: {money(order.total)}</p></div></div></td></tr>}
  </>;
}

export default function SellerDashboard({ tab, onAuth, toast }: Props) {
  const user = store.currentUser();
  const seller = user?.role === 'seller' && user.sellerId ? store.seller(user.sellerId) : null;
  const [period, setPeriod] = useState<StatsPeriod>('month');
  const [scope, setScope] = useState<'active' | 'archived'>('active');
  const [query, setQuery] = useState('');
  const [orderFilter, setOrderFilter] = useState<'all' | OrderStatus>('all');
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [form, setForm] = useState<ProductForm | null>(null);
  const [formError, setFormError] = useState('');
  const firstInput = useRef<HTMLInputElement>(null);
  useEffect(() => {
    setForm(null); setFormError(''); setScope('active'); setQuery(''); setOrderFilter('all'); setExpandedOrder(null);
  }, [user?.id]);
  useEffect(() => {
    if (form && tab === 'products') firstInput.current?.focus();
  }, [form?.id, form !== null, tab]);

  if (!seller) return <section className="seller-gate"><span className="seller-gate-icon"><Icon name="store" size={32} /></span><p className="seller-eyebrow">FOR INDEPENDENT BRANDS</p><h1>Your collection.<br />Your rules.</h1><p>Open a shop, list your pieces and track sales from one dashboard.</p><div className="seller-gate-actions"><button className="seller-btn seller-btn-dark" onClick={() => onAuth('seller')}>Become a seller</button><a className="seller-btn" href="#/">Browse collection</a></div></section>;

  const allProducts = store.snapshot().products.filter(product => product.sellerId === seller.id);
  const activeCount = allProducts.filter(product => product.active).length;
  const productQuery = query.trim().toLocaleLowerCase('en');
  const filteredProducts = allProducts.filter(product => product.active === (scope === 'active') && (!productQuery || `${product.name} ${product.category}`.toLocaleLowerCase('en').includes(productQuery)));
  const allOrders = store.sellerOrders(seller.id);
  const orders = orderFilter === 'all' ? allOrders : allOrders.filter(order => order.status === orderFilter);
  const stats = store.sellerStats(seller.id, period);
  const heading = { overview: 'Shop overview', products: 'My products', orders: 'Orders' }[tab];
  const description = { overview: 'Your shop at a glance.', products: 'Manage products, sizes and stock.', orders: 'Track orders from checkout to delivery.' }[tab];

  function openProduct(product?: Product) {
    setForm(makeForm(product)); setFormError('');
    if (!product) setScope('active');
    if (window.location.hash !== '#/seller/products') window.location.hash = '#/seller/products';
  }
  async function archiveProduct(product: Product) {
    try {
      if (product.active) await store.deleteProduct(product.id);
      else await store.saveProduct({ id: product.id, active: true });
      if (form?.id === product.id) setForm(null);
      toast(product.active ? 'Product archived. You can restore it later.' : 'Product is back on sale');
    } catch (error) { toast(errorMessage(error), 'error'); }
  }
  async function changeOrderStatus(orderId: string, status: OrderStatus) {
    try { await store.updateOrderStatus(orderId, status); toast('Order status updated'); }
    catch (error) { toast(errorMessage(error), 'error'); }
  }
  async function submitProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form || !event.currentTarget.reportValidity()) return;
    const payload: ProductDraft = {
      ...(form.id ? { id: form.id } : {}), name: form.name.trim(), description: form.description.trim(),
      price: Math.round(Number(form.price) * 100), category: form.category, imageKey: form.imageKey,
      variants: form.variants.map(variant => ({ ...variant, stock: Number(variant.stock) })),
    };
    try {
      await store.saveProduct(payload); setForm(null); setFormError(''); setQuery('');
      if (!form.id) setScope('active');
      toast(form.id ? 'Product changes saved' : 'Product added to your collection');
    } catch (error) { setFormError(errorMessage(error)); }
  }
  function updateForm<K extends keyof ProductForm>(key: K, value: ProductForm[K]) {
    setForm(current => current ? { ...current, [key]: value } : current);
  }
  function updateVariant(index: number, stock: string) {
    setForm(current => current ? { ...current, variants: current.variants.map((variant, item) => item === index ? { ...variant, stock } : variant) } : current);
  }
  function changeColor(name: string) {
    const color = COLORS.find(item => item.name === name);
    if (color) setForm(current => current ? { ...current, variants: current.variants.map(variant => ({ ...variant, color: color.name, colorHex: color.hex })) } : current);
  }
  const orderTableProps = { expandedId: expandedOrder, onExpand: (id: string) => setExpandedOrder(current => current === id ? null : id), onStatus: changeOrderStatus };

  return <div className="seller-shell">
    <aside className="seller-sidebar" aria-label="Seller dashboard"><div className="seller-profile"><span className="seller-avatar">{seller.initials || seller.name.slice(0, 2)}</span><div><h2 data-testid="seller-shop-name">{seller.name}</h2><p data-testid="seller-shop-city">{seller.city || 'Independent brand'}{seller.isDemo ? ' · demo shop' : ''}</p></div></div><p className="seller-nav-label">YOUR SHOP</p><nav className="seller-tabs">{([['overview', 'chart', 'Overview'], ['products', 'grid', 'Items'], ['orders', 'bag', 'Orders']] as const).map(([id, icon, label]) => <a data-testid={`seller-nav-${id}`} key={id} href={`#/seller/${id}`} className={tab === id ? 'is-active' : ''} aria-current={tab === id ? 'page' : undefined}><Icon name={icon} size={19} /><span>{label}</span>{id === 'orders' && allOrders.some(order => order.status === 'new') && <span className="seller-nav-count">{allOrders.filter(order => order.status === 'new').length}</span>}</a>)}</nav><div className="seller-sidebar-bottom"><p>Good pieces<br />find their people.</p><a href={`#/shop/${seller.id}`}><Icon name="store" size={17} />View shop</a></div></aside>
    <section className="seller-workspace" aria-label={heading}>
      <div className="seller-breadcrumb"><a href="#/">Shop</a><span>/</span><span>Seller dashboard</span></div>
      <header data-testid="seller-header" className="seller-header"><div><h1 data-testid="seller-heading">{heading}</h1><p>{description}</p></div><div className="seller-header-actions">{tab === 'overview' && <select data-testid="seller-stats-period" className="seller-select" value={period} onChange={event => setPeriod(event.target.value as StatsPeriod)} aria-label="Reporting period">{Object.entries(PERIOD_NAMES).map(([value, name]) => <option value={value} key={value}>{name}</option>)}</select>}{tab !== 'orders' && <button data-testid="seller-add-product" className="seller-btn seller-btn-dark" onClick={() => openProduct()}><Icon name="plus" size={18} />Add product</button>}</div></header>

      {tab === 'overview' && <>
        <div className="seller-kpis">{[
          { label: 'Revenue', value: money(stats.revenue), note: `${count(stats.soldUnits)} items sold`, icon: 'chart' },
          { label: 'Orders', value: count(stats.ordersCount), note: `${count(stats.customersCount)} customers`, icon: 'bag' },
          { label: 'Average order value', value: money(stats.averageOrder), note: 'Selected period', icon: 'package' },
          { label: 'Active products', value: count(stats.productsCount), note: 'In your catalogue', icon: 'grid' },
        ].map((kpi, index) => <article data-testid={`seller-kpi-${index}`} className="seller-kpi" key={kpi.label}><div className="seller-kpi-label"><span>{kpi.label}</span><Icon name={kpi.icon} size={18} /></div><strong data-testid="seller-kpi-value">{kpi.value}</strong><p><span className="seller-kpi-index">0{index + 1}</span><span data-testid="seller-kpi-note">{kpi.note}</span></p></article>)}</div>
        <div className="seller-overview-grid"><section className="seller-panel"><div className="seller-panel-heading"><div><h2>Sales</h2><p data-testid="seller-sales-period">{PERIOD_NAMES[period]} · paid orders</p></div><span className="seller-chart-legend"><i />Revenue</span></div><RevenueChart series={stats.chart} /></section><section className="seller-panel"><div className="seller-panel-heading"><div><h2>Highlights</h2><p>Top products by revenue</p></div></div>{stats.topProducts.length ? <ol className="seller-top-products">{stats.topProducts.slice(0, 4).map((product, index) => <li data-testid="seller-top-product" key={product.id}><span className="seller-rank">0{index + 1}</span><div className="seller-thumbnail"><ProductImage imageKey={product.imageKey} alt={product.name} className="seller-thumbnail-image" /></div><div className="seller-top-product-info"><strong data-testid="seller-product-name">{product.name}</strong><span data-testid="seller-top-units">Sold: {count(product.units)}</span></div><span data-testid="seller-top-revenue" className="seller-top-product-amount">{money(product.revenue)}</span></li>)}</ol> : <div className="seller-empty-inline"><p>Bestsellers will appear here<br />after your first sales.</p></div>}</section></div>
        <section className="seller-panel"><div className="seller-panel-heading"><div><h2>Recent orders</h2><p>Latest purchases from your shop</p></div><a className="seller-text-link" href="#/seller/orders">All orders</a></div><OrderTable orders={allOrders.slice(0, 5)} {...orderTableProps} /></section>
        {!!stats.lowStock.length && <div className="seller-stock-note"><Icon name="package" size={22} /><p><strong>Some items are running low.</strong> {stats.lowStock.slice(0, 2).map(product => `${product.name} — ${product.stock} pcs.`).join('; ')}{stats.lowStock.length > 2 ? ` and more ${stats.lowStock.length - 2}` : ''}.</p><a href="#/seller/products">Update stock</a></div>}
      </>}

      {tab === 'products' && <>
        {form && <section className="seller-panel seller-form-panel"><div className="seller-form-heading"><div><p className="seller-eyebrow">COLLECTION</p><h2>{form.id ? 'Edit product' : 'New product'}</h2></div><button className="seller-icon-btn" onClick={() => setForm(null)} aria-label="Close product form"><Icon name="close" size={21} /></button></div><form onSubmit={submitProduct} className="seller-product-form">
          <div className="seller-field seller-field-wide"><label htmlFor="seller-name">Product name</label><input ref={firstInput} data-testid="seller-name" id="seller-name" value={form.name} onChange={event => updateForm('name', event.target.value)} placeholder="e.g. Oversized tee" required minLength={3} maxLength={80} autoComplete="off" /></div>
          <div className="seller-field"><label htmlFor="seller-category">Category</label><select id="seller-category" value={form.category} onChange={event => updateForm('category', event.target.value as Category)}>{CATEGORIES.map(category => <option key={category}>{category}</option>)}</select></div>
          <div className="seller-field"><label htmlFor="seller-price">Price, €</label><input data-testid="seller-price" id="seller-price" type="number" min="0.01" max="100000" step="0.01" value={form.price} onChange={event => updateForm('price', event.target.value)} required placeholder="49,00" /></div>
          <div className="seller-field seller-field-wide"><label htmlFor="seller-description">Description</label><textarea data-testid="seller-description" id="seller-description" value={form.description} onChange={event => updateForm('description', event.target.value)} required minLength={10} maxLength={600} rows={3} placeholder="Describe the fabric, fit and details." /></div>
          <div className="seller-field seller-field-wide"><label htmlFor="seller-image">Collection photo</label><div className="seller-image-field"><div className="seller-thumbnail seller-thumbnail-preview"><ProductImage imageKey={form.imageKey} className="seller-thumbnail-image" alt="Selected product photo" /></div><select id="seller-image" value={form.imageKey} onChange={event => updateForm('imageKey', event.target.value)}>{IMAGES.map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></div></div>
          <fieldset className="seller-variants"><legend>Sizes and stock</legend><p>{form.id ? 'Enter the available quantity for each size and colour.' : 'Sizes S, M and L will be added. Enter the colour and stock for each size.'}</p>{!form.id && <div className="seller-new-color seller-field"><label htmlFor="seller-color">Colour</label><select id="seller-color" value={form.variants[0]?.color} onChange={event => changeColor(event.target.value)}>{COLORS.map(color => <option key={color.name}>{color.name}</option>)}</select></div>}<div className="seller-variant-grid">{form.variants.map((variant, index) => <div className="seller-variant-row" key={variant.id || variant.size}><div><strong>{variant.size}</strong><span><i style={{ backgroundColor: variant.colorHex }} />{variant.color}</span></div><label htmlFor={`seller-stock-${index}`}>Quantity<input data-testid={`seller-stock-${index}`} id={`seller-stock-${index}`} type="number" value={variant.stock} onChange={event => updateVariant(index, event.target.value)} min="0" max="9999" step="1" required aria-label={`Stock for size ${variant.size}, ${variant.color}`} /></label></div>)}</div></fieldset>
          {formError && <p className="seller-form-error" role="alert">{formError}</p>}
          <div className="seller-form-footer"><button type="button" className="seller-btn" onClick={() => setForm(null)}>Cancel</button><button data-testid="seller-save-product" type="submit" className="seller-btn seller-btn-dark">{form.id ? 'Save changes' : 'Add to shop'}</button></div>
        </form></section>}
        <section className="seller-panel"><div className="seller-toolbar"><div className="seller-segments" aria-label="Product list"><button className={scope === 'active' ? 'is-active' : ''} onClick={() => setScope('active')} aria-pressed={scope === 'active'}>On sale <span>{activeCount}</span></button><button data-testid="seller-archived-tab" className={scope === 'archived' ? 'is-active' : ''} onClick={() => setScope('archived')} aria-pressed={scope === 'archived'}>Archived <span>{allProducts.length - activeCount}</span></button></div><label className="seller-search"><Icon name="search" size={17} /><input type="search" aria-label="Search my products" placeholder="Find a product" value={query} onChange={event => setQuery(event.target.value)} /></label></div>
          {filteredProducts.length ? <div className="seller-table-scroll" tabIndex={0} role="region" aria-label="Product table"><table className="seller-table"><thead><tr><th>Product</th><th>Price</th><th>Sizes / stock</th><th>Status</th><th><span className="seller-sr-only">Actions</span></th></tr></thead><tbody>{filteredProducts.map(product => <tr data-testid="seller-product-row" key={product.id}><td><div className="seller-product-cell"><div className="seller-thumbnail"><ProductImage imageKey={product.imageKey} alt={product.name} className="seller-thumbnail-image" /></div><div><strong data-testid="seller-product-name">{product.name}</strong><span className="seller-subtext">{product.category}</span></div></div></td><td data-testid="seller-product-price" className="seller-amount">{money(product.price)}</td><td><div className="seller-stock-list">{product.variants.map(variant => <span key={variant.id} className={variant.stock === 0 ? 'is-empty' : ''} title={variant.color}><i style={{ backgroundColor: variant.colorHex }} />{variant.size}: {variant.stock}</span>)}</div><span className="seller-subtext">Total: {stockOf(product)} pcs.</span></td><td><span data-testid="seller-product-status" className={`seller-product-status ${!product.active || stockOf(product) === 0 ? 'is-muted' : ''}`}>{!product.active ? 'Archived' : stockOf(product) > 0 ? 'On sale' : 'Out of stock'}</span></td><td><div className="seller-row-actions"><button data-testid="seller-edit-product" className="seller-icon-btn" aria-label={`Edit ${product.name}`} onClick={() => openProduct(product)}><Icon name="edit" size={18} /></button><button data-testid="seller-archive-product" className="seller-icon-btn" aria-label={`${product.active ? 'Archive' : 'Restore'} ${product.name}`} onClick={() => archiveProduct(product)}><Icon name={product.active ? 'trash' : 'check'} size={18} /></button></div></td></tr>)}</tbody></table></div> : <div className="seller-empty-inline seller-empty-products"><Icon name="grid" size={28} /><h3>{query ? 'Product not found' : scope === 'archived' ? 'Archive is empty' : 'Start your collection'}</h3><p>{query ? 'Try another name or category.' : scope === 'archived' ? 'Products you take off sale will appear here.' : 'Add your first product to the catalogue.'}</p>{!query && scope === 'active' && <button data-testid="seller-add-product" className="seller-btn seller-btn-dark" onClick={() => openProduct()}><Icon name="plus" size={17} />Add product</button>}</div>}
        </section>
      </>}

      {tab === 'orders' && <section className="seller-panel"><div className="seller-toolbar"><div><strong data-testid="seller-order-count">{count(orders.length)} orders</strong><p>Only items from your shop</p></div><select data-testid="seller-order-filter" className="seller-select" value={orderFilter} onChange={event => setOrderFilter(event.target.value as OrderStatus | 'all')} aria-label="Filter orders by status"><option value="all">All statuses</option>{Object.entries(STATUS_NAMES).map(([status, name]) => <option key={status} value={status}>{name}</option>)}</select></div><OrderTable orders={orders} detailed {...orderTableProps} /></section>}
    </section>
  </div>;
}

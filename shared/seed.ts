import type { Category, Order, OrderItem, OrderStatus, Product, Seller, StoreState, StoredUser, Variant } from './types.ts';

export const STORAGE_KEY = 'forma.fashion.en.v1';
export const STORE_VERSION = 1;

type PasswordDigest = (password: string, salt: string) => string;

export function createSeed(digest: PasswordDigest): StoreState {
  const seededAt = new Date().toISOString();
  const ago = (days: number, hours = 0): string =>
    new Date(Date.now() - days * 86_400_000 - hours * 3_600_000).toISOString();

  const sellers: Seller[] = [
    { id: 's1', name: 'STUDIO 04', ownerId: 'u-s1', city: 'Lisbon', initials: '04', color: '#D5D5C9', description: 'Relaxed silhouettes, bold prints and everyday pieces with a distinctive edge.', isDemo: true },
    { id: 's2', name: 'MONO', ownerId: 'u-s2', city: 'Berlin', initials: 'MO', color: '#D7D6D1', description: 'Clean lines and quiet colours in an easy mix of wardrobe staples.', isDemo: true },
    { id: 's3', name: 'COMMON FORM', ownerId: 'u-s3', city: 'Barcelona', initials: 'CF', color: '#DCCBB8', description: 'Small collections for city life, with playful graphics and an easy fit.', isDemo: true },
    { id: 's4', name: 'NORTH LINE', ownerId: 'u-s4', city: 'Copenhagen', initials: 'NL', color: '#C8D1C9', description: 'Loose cuts and practical layers inspired by northern cities.', isDemo: true },
  ];

  const userRows: Array<[string, string, string, 'buyer' | 'seller', string | null]> = [
    ['u-buyer', 'Taylor', 'buyer@forma.demo', 'buyer', null],
    ['u-buyer-2', 'Sofia', 'sofia@forma.demo', 'buyer', null],
    ['u-s1', 'Alina', 'seller@forma.demo', 'seller', 's1'],
    ['u-s2', 'Michael', 'mono@forma.demo', 'seller', 's2'],
    ['u-s3', 'Eva', 'common@forma.demo', 'seller', 's3'],
    ['u-s4', 'Nina', 'north@forma.demo', 'seller', 's4'],
  ];
  const users: StoredUser[] = userRows.map(([id, name, email, role, sellerId]) => ({
    id, name, email, role, sellerId, createdAt: ago(90), isDemo: true,
    passwordSalt: 'seed-' + id,
    passwordHash: digest('Forma2026!', 'seed-' + id),
  }));

  const variants = (id: string, colors: Array<[string, string]>, stock = 7, sizes = ['S', 'M', 'L', 'XL']): Variant[] =>
    colors.flatMap(([color, colorHex], colorIndex) => sizes.map((size, sizeIndex) => ({
      id: `${id}-${colorIndex + 1}-${size.toLowerCase()}`,
      size, color, colorHex,
      stock: Math.max(0, stock - colorIndex - (sizeIndex === 3 ? 3 : sizeIndex === 0 ? 1 : 0)),
    })));

  type ProductRow = [string, string, number, Category, string, string, string, Array<[string, string]>, string?];
  const rows: ProductRow[] = [
    ['p1', 'Abstract Shirt', 7400, 'Shirts', 's1', 'abstract-shirt', 'A soft camp collar shirt with a straight cut and a bold abstract print.', [['Ivory', '#E8E3D8'], ['Graphite', '#545451']], 'NEW'],
    ['p2', 'Core Tee', 3200, 'T-shirts', 's2', 'basic-tee', 'A heavyweight cotton crew neck with an easy everyday fit.', [['White', '#F2EFE8'], ['Black', '#292927']]],
    ['p3', 'Earth Print Tee', 4200, 'T-shirts', 's3', 'brown-print-tee', 'A warm brown graphic tee with longer sleeves and a roomy fit.', [['Chocolate', '#765240'], ['Sand', '#C2AD90']], 'LIMITED'],
    ['p4', 'Racers Club Tee', 4600, 'T-shirts', 's1', 'racers-tee', 'Vintage racing graphics on soft, heavyweight cotton with a straight cut.', [['White', '#EEECE3'], ['Grey', '#9A9993']]],
    ['p5', 'Field Notes Tee', 4800, 'T-shirts', 's4', 'camouflage-tee', 'A relaxed tee in dense cotton jersey with a muted camouflage print.', [['Khaki', '#777D61'], ['Sand', '#B4A087']]],
    ['p6', 'Weekend Shirt', 6800, 'Shirts', 's2', 'white-outfit', 'A lightweight, loose shirt with a chest pocket for slow weekends in the city.', [['Ivory', '#EAE5DC'], ['Light grey', '#C3C2BB']], 'NEW'],
    ['p7', 'Volume Tee', 3900, 'T-shirts', 's3', 'oversized-tee', 'Soft cotton jersey with dropped shoulders and a generous cut.', [['Taupe', '#A99C87'], ['Ivory', '#E7E1D4']]],
    ['p8', 'Night Shift Tee', 3600, 'T-shirts', 's4', 'black-tee', 'A versatile black crew neck for layering.', [['Black', '#282826'], ['Graphite', '#555650']]],
    ['p9', 'Form Study Shirt', 7900, 'Shirts', 's1', 'study', 'A geometric print and loose sleeves. Wear it open over a tee or buttoned up.', [['Sand', '#C7B79A']]],
    ['p10', 'Easy Day Trousers', 8600, 'Trousers', 's2', 'easy', 'Straight-leg cotton trousers with a mid rise and side pockets.', [['Ivory', '#E4DDD0'], ['Black', '#30302C']]],
    ['p11', 'City Volume Tee', 9200, 'T-shirts', 's3', 'city', 'An oversized jersey tee with curved seams and dropped shoulders.', [['Taupe', '#A59680'], ['Graphite', '#595B58']]],
    ['p12', 'Field Cargo Tee', 9800, 'T-shirts', 's4', 'cargo', 'Heavy cotton jersey in woodland camo with a utility pocket.', [['Khaki', '#6E755A']]],
    ['p13', 'Layer Shirt', 11400, 'Shirts', 's1', 'layer', 'A loose abstract print shirt to wear alone or over a tee.', [['Graphite', '#5B5B54']]],
    ['p14', 'Soft Structure Shirt', 12800, 'Shirts', 's2', 'soft', 'A light shirt with a soft silhouette and a neat band collar.', [['Ivory', '#DED8CA']], 'NEW'],
    ['p15', 'Common Ground Tee', 11900, 'T-shirts', 's3', 'ground', 'A relaxed chocolate tee with a mountain print on soft jersey.', [['Chocolate', '#735440']]],
    ['p16', 'North Graphic Tee', 12500, 'T-shirts', 's4', 'north', 'A roomy graphic tee in heavyweight cotton, ideal for layering.', [['Black', '#2D302B'], ['Khaki', '#737A66']]],
  ];
  const products: Product[] = rows.map(([id, name, price, category, sellerId, imageKey, description, colors, badge], index) => ({
    id, name, description, price, category, sellerId, imageKey, badge,
    active: true, isDemo: true, createdAt: ago(40 - index * 2),
    variants: variants(id, colors, index === 11 ? 2 : 7 + index % 4),
  }));

  const orderDays = [0, 0, 1, 2, 3, 5, 6, 8, 10, 12, 14, 17, 20, 23, 26, 29, 33, 37, 42, 48, 54, 60, 67, 74];
  const orders: Order[] = orderDays.map((days, index) => {
    const buyer = users[index % 3 === 0 ? 1 : 0];
    const first = products[index % products.length];
    const selection = index % 3 === 0 ? [first, products[(index + 5) % products.length]] : [first];
    const items: OrderItem[] = selection.map((product, itemIndex) => {
      const variant = product.variants[(index + itemIndex) % product.variants.length];
      return { productId: product.id, variantId: variant.id, name: product.name, price: product.price, quantity: index % 7 === 0 ? 2 : 1, sellerId: product.sellerId, imageKey: product.imageKey, size: variant.size, color: variant.color };
    });
    const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);
    const shippingCost = subtotal >= 12000 ? 0 : 590;
    const status: OrderStatus = index === 6 || index === 17 ? 'cancelled' : days < 1 ? 'new' : days < 3 ? 'processing' : days < 6 ? 'shipped' : 'delivered';
    return {
      id: `order-demo-${index + 1}`, number: `FM-${1042 + index}`, userId: buyer.id, createdAt: ago(days, index % 3),
      customer: { name: buyer.name, email: buyer.email },
      shipping: { name: buyer.name, address: '12 Demo Street', city: 'Madrid', postalCode: '28001' },
      delivery: 'standard', payment: 'card', paymentStatus: status === 'cancelled' ? 'refunded' : 'paid',
      items, subtotal, shippingCost, total: subtotal + shippingCost, status,
      sellerStatuses: Object.fromEntries(items.map(item => [item.sellerId, status])),
      refundAmount: status === 'cancelled' ? subtotal + shippingCost : 0, isDemo: true,
    };
  });

  return { version: STORE_VERSION, seededAt, currentUserId: null, users, sellers, products, orders, carts: { guest: [] }, wishlists: { guest: [] } };
}

export const Routes = {
  home: '/#/',
  catalog: '/#/catalog',
  account: '/#/account',
  wishlist: '/#/wishlist',
  sellerProducts: '/#/seller/products',
  sellerOrders: '/#/seller/orders',
  sellerOverview: '/#/seller/overview',
  order: (id: string) => '/#/order/' + encodeURIComponent(id),
  cart: '/#/cart',
  checkout: '/#/checkout',
  product: (id: string) => '/#/product/' + encodeURIComponent(id),
} as const;

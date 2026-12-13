import type { Page } from '@playwright/test';

export class SellerPage {
  constructor(private readonly page: Page) {}

  get ordersTab() { return this.page.getByTestId('seller-nav-orders').describe('open seller orders'); }
  get overviewTab() { return this.page.getByTestId('seller-nav-overview').describe('open shop overview'); }
  orderBadge(id: string) { return this.order(id).getByTestId('seller-order-badge').describe('recent order status'); }
  orderAmount(id: string) { return this.order(id).getByTestId('seller-order-amount').describe('order item subtotal'); }
  orderRecipient(id: string) { return this.orderDetails(id).getByTestId('seller-order-recipient').describe('order delivery recipient'); }
  orderAddress(id: string) { return this.orderDetails(id).getByTestId('seller-order-address').describe('order delivery address'); }


  get name() { return this.page.getByTestId('seller-name').describe('product name'); }

  get price() { return this.page.getByTestId('seller-price').describe('product price'); }

  get description() { return this.page.getByTestId('seller-description').describe('product description'); }

  get save() { return this.page.getByTestId('seller-save-product').describe('save product'); }

  get productNames() { return this.page.getByTestId('seller-product-name').describe('seller product names'); }

  get productPrices() { return this.page.getByTestId('seller-product-price').describe('seller product prices'); }

  get productStatuses() { return this.page.getByTestId('seller-product-status').describe('seller product statuses'); }

  get edit() { return this.page.getByTestId('seller-edit-product').describe('edit product'); }

  get archive() { return this.page.getByTestId('seller-archive-product').describe('archive or restore product'); }

  get archived() { return this.page.getByTestId('seller-archived-tab').describe('archived products'); }

  get add() { return this.page.getByTestId('seller-header').getByTestId('seller-add-product').describe('add product'); }
  stock(index: number) { return this.page.getByTestId('seller-stock-' + index).describe(`stock for variant ${index + 1}`); }

  get heading() { return this.page.getByTestId('seller-heading').describe('seller dashboard heading'); }
  get shopName() { return this.page.getByTestId('seller-shop-name').describe('registered shop name'); }
  get shopCity() { return this.page.getByTestId('seller-shop-city').describe('registered shop city'); }
  get orderFilter() { return this.page.getByTestId('seller-order-filter').describe('order status filter'); }
  get orderCount() { return this.page.getByTestId('seller-order-count').describe('filtered order count'); }
  get orderNumbers() { return this.page.getByTestId('seller-order-number').describe('listed order numbers'); }
  get period() { return this.page.getByTestId('seller-stats-period').describe('statistics period'); }
  get salesPeriod() { return this.page.getByTestId('seller-sales-period').describe('sales chart period'); }
  get noSales() { return this.page.getByTestId('seller-no-sales').describe('empty sales chart message'); }
  get topProducts() { return this.page.getByTestId('seller-top-product').describe('bestselling product rows'); }
  get revenueTitles() { return this.page.getByTestId('seller-revenue-title').describe('daily chart revenue'); }
  metric(index: number) { return this.page.getByTestId('seller-kpi-' + index).getByTestId('seller-kpi-value').describe(`dashboard metric ${index + 1}`); }
  metricNote(index: number) { return this.page.getByTestId('seller-kpi-' + index).getByTestId('seller-kpi-note').describe(`dashboard metric ${index + 1} detail`); }
  order(id: string) { return this.page.getByTestId('seller-order-' + id).describe('prepared seller order'); }
  orderStatus(id: string) { return this.order(id).getByTestId('seller-order-status').describe('order status'); }
  orderOptions(id: string) { return this.orderStatus(id).getByTestId('seller-status-option').describe('allowed order statuses'); }
  orderItems(id: string) { return this.order(id).getByTestId('seller-order-items').describe('items from this shop'); }
  expandOrder(id: string) { return this.order(id).getByTestId('seller-order-expand').describe('show order details'); }
  orderDetails(id: string) { return this.page.getByTestId('seller-order-details-' + id).describe('delivery and payment details'); }
  orderPayment(id: string) { return this.orderDetails(id).getByTestId('seller-order-payment').describe('order payment status'); }

  get topProductNames() { return this.topProducts.getByTestId('seller-product-name').describe('bestselling product names'); }
  get topProductUnits() { return this.topProducts.getByTestId('seller-top-units').describe('bestselling product units'); }
  get topProductRevenue() { return this.topProducts.getByTestId('seller-top-revenue').describe('bestselling product revenue'); }
}

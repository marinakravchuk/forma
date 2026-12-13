import type { ContactDetails } from './checkout';

export type DisplayedOrderItem = {
  name: string;
  variant: string;
  quantityAndPrice: string;
};

export type DisplayedOrder = {
  number: string;
  bagLabel: string | null;
  items: DisplayedOrderItem[];
  delivery: ContactDetails & { addressLines: string[] };
  total: string;
};

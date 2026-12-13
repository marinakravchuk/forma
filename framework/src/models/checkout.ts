export type CheckoutFormValues = {
  recipientName: string;
  accountEmail: string;
  street: string;
  city: string;
  postcode: string;
};

export type EditableCheckoutValues = Omit<CheckoutFormValues, 'accountEmail'>;

export type ContactDetails = Pick<EditableCheckoutValues, 'recipientName'>;
export type ShippingAddress = Pick<EditableCheckoutValues, 'street' | 'city' | 'postcode'>;

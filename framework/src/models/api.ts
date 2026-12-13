import type { StoreSnapshot, RegisterInput, ProductDraft } from '../../../shared/types';

export type CheckoutState = Pick<StoreSnapshot, 'orders' | 'carts' | 'products'>;

export type RegistrationData = Omit<RegisterInput, 'role'> & { role: string };
export type ProductSetupData = Omit<ProductDraft, 'category'> & { category: string };

export type ApiError = { error: string };
export type ApiRequestOptions = { headers?: Record<string, string> };

type ApiReplyMetadata = {
  status: number;
  headers: Record<string, string>;
  body: unknown;
};

export type ApiReply<T> = ApiReplyMetadata & (
  | { ok: true; data: T; error: null }
  | { ok: false; data: null; error: ApiError }
);

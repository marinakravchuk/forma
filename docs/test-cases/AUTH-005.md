# AUTH-005 — Register a seller and open the new shop

[Automated test](../../tests/ui/auth/AUTH-005/AUTH-005.spec.ts) · [Case data](../../tests/ui/auth/AUTH-005/AUTH-005.data.json)

**Tags:** @ui, @auth, @screenshots

**Objective:** Register a seller and open the new shop.

## Preconditions

An anonymous visitor registers as Alex Seller with a unique email, password Coverage2026!, shop Atlas Studio and city Madrid.

## Entry point

Entry point: open account

| Steps | Expected result |
| --- | --- |
| 1. Register the seller account and shop. | Registration should greet Alex Seller and open Shop overview for Atlas Studio in Madrid, with revenue €0, zero orders, average €0 and zero active products. |

# SELLER-003 — Archive a product and inspect the archive

[Automated test](../../tests/ui/seller/SELLER-003/SELLER-003.spec.ts) · [Case data](../../tests/ui/seller/SELLER-003/SELLER-003.data.json)

**Tags:** @ui, @seller

**Objective:** Archive a product and inspect the archive.

## Preconditions

The seller owns one active Coverage Tee.

## Entry point

Entry point: open seller products

| Steps | Expected result |
| --- | --- |
| 1. Archive Coverage Tee. | The dashboard should display Product archived. You can restore it later.<br>The active product list should be empty after archiving its only product. |
| 2. Open archived products. | The archived product should display status Archived. |
| 3. Inspect the archived product name and status. | The archive should contain Coverage Tee with status Archived. |

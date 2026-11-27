# API Contract

Base URL: `http://localhost:3000`

All endpoints are `POST`, JSON body, JSON response, no authentication in this exercise.

## Response envelope

```json
{ "statusCode": 1, "message": "text or array of text", "data": {} }
```

- `statusCode: 1` success, `statusCode: 0` error.
- It is a business status. The HTTP status stays 200 for handled results.
- `message` is always human readable.

## Formula document

```json
{
  "company_id": "TEST_COMPANY",
  "site": "MAIN",
  "formula_number": "FRM-202611-0001",
  "formula_type": 0,
  "description": "Chocolate Cake",
  "remark": "",
  "pic": "Test Engineer",
  "status": 1,
  "created_time": "2026-11-05T03:00:00.000Z",
  "products":  [{ "sku": "CAKE-01", "description": "Chocolate Cake", "qty": 1,   "uom": "pcs" }],
  "materials": [{ "sku": "FLOUR",   "description": "Flour",          "qty": 0.5, "uom": "kg"  }]
}
```

`status`: `0` deleted, `1` active. `formula_type`: always `0` in this exercise.

---

## POST /core/bill-of-material/create-formula

Request:

```json
{
  "company_id": "TEST_COMPANY",
  "site": "MAIN",
  "formula_type": 0,
  "description": "Chocolate Cake",
  "remark": "",
  "pic": "Test Engineer",
  "products":  [{ "sku": "CAKE-01", "description": "Chocolate Cake", "qty": 1, "uom": "pcs" }],
  "materials": [{ "sku": "FLOUR", "description": "Flour", "qty": 0.5, "uom": "kg" }]
}
```

Rules:

- `company_id`, `site`, `description` are required.
- `products` and `materials` need at least one row each.
- Each row needs `sku`, `description`, `uom`, and `qty` greater than 0.
- The server generates `formula_number`, sets `status: 1` and `created_time`.

Success:

```json
{ "statusCode": 1, "formula_number": "FRM-202611-0001", "message": "Formula FRM-202611-0001 created!" }
```

Error example:

```json
{ "statusCode": 0, "message": "Description is required" }
```

---

## POST /core/bill-of-material/get-formula-list

Request:

```json
{
  "condition": {
    "company_id": "TEST_COMPANY",
    "site": "MAIN",
    "formula_number": "frm",
    "description": "cake"
  },
  "skip": 0,
  "limit": 10
}
```

Rules:

- `condition.company_id` and `condition.site` are required.
- `formula_number` and `description` are optional, partial and case-insensitive.
- Only `status: 1` formulas are returned.
- Newest first (`created_time` descending).
- `skip` defaults to 0. `limit` defaults to 10 and has a maximum of 100.

Success:

```json
{ "statusCode": 1, "data": [ { "...formula document..." } ], "total": 25 }
```

`total` counts all matches, not only the current page.

---

## POST /core/bill-of-material/get-formula-detail

Request:

```json
{ "company_id": "TEST_COMPANY", "site": "MAIN", "formula_number": "FRM-202611-0001" }
```

Success:

```json
{ "statusCode": 1, "data": { "...formula document..." } }
```

Not found (or deleted):

```json
{ "statusCode": 0, "message": "Formula not found" }
```

---

## POST /core/bill-of-material/update-formula

Update fields:

```json
{
  "condition": { "company_id": "TEST_COMPANY", "site": "MAIN", "formula_number": "FRM-202611-0001" },
  "update": {
    "description": "Chocolate Cake Large",
    "remark": "",
    "pic": "Test Engineer",
    "products":  [{ "sku": "CAKE-01", "description": "Chocolate Cake", "qty": 1, "uom": "pcs" }],
    "materials": [{ "sku": "FLOUR", "description": "Flour", "qty": 1, "uom": "kg" }]
  }
}
```

Delete (soft):

```json
{
  "condition": { "company_id": "TEST_COMPANY", "site": "MAIN", "formula_number": "FRM-202611-0001" },
  "update": { "status": 0 }
}
```

Rules:

- `condition` needs `company_id`, `site`, `formula_number`.
- `update` may only contain `description`, `remark`, `pic`, `products`, `materials`, `status`.
- Any other key returns `statusCode: 0`.
- A formula that does not exist, or is already deleted, returns `statusCode: 0`.
- When `products` or `materials` is sent, apply the same row rules as create.

Success:

```json
{ "statusCode": 1, "formula_number": "FRM-202611-0001", "message": "Formula FRM-202611-0001 updated!" }
```

---

## Quick curl example (PowerShell friendly)

```
curl.exe -X POST http://localhost:3000/core/bill-of-material/get-formula-list ^
  -H "Content-Type: application/json" ^
  -d "{\"condition\":{\"company_id\":\"TEST_COMPANY\",\"site\":\"MAIN\"},\"skip\":0,\"limit\":10}"
```

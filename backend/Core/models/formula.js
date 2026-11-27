'use strict';
// Step B2 in docs/ENGINEER_TASK.md. Nothing here is implemented yet.
//
// Mongoose schema and model for collection 'formula'. Export the model.
//
// Fields:
//   company_id, site, formula_number   String
//   formula_type                       Number, default 0 (0 = production)
//   description, remark, pic           String
//   status                             Number, default 1 (0 = deleted, 1 = active)
//   created_time                       Date
//   products[]                         { sku, description, qty (Number), uom }
//   materials[]                        { sku, description, qty (Number), uom }
//
// Add a unique index on company_id + site + formula_type + formula_number.
// Reuse the model if it is already registered (mongoose.models.formula).

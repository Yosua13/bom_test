'use strict';
// Step B3 in docs/ENGINEER_TASK.md. Nothing here is implemented yet.
//
// Function layer: business logic and MongoDB queries, no req/res here.
// Use the formula model from ../models/formula.
//
// Functions to write:
//   - generateFormulaNumber({ company_id, site }): unique per company and site
//   - createFormula(data): number, defaults (status 1, created_time), save
//   - getFormulaList({ condition, skip, limit }): filters, paging, newest first,
//     returns { data, total }
//   - getFormulaDetail({ company_id, site, formula_number }): one doc or null
//   - updateFormula({ condition, update }): only allowed fields,
//     { status: 0 } is the soft delete
//
// Never trust the client: build the Mongo filter yourself and escape regex input.

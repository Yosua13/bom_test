'use strict';
// Step B3 in docs/ENGINEER_TASK.md. Nothing here is implemented yet.
//
// Controller layer: HTTP only, no database code here.
// Export one async handler (req, res) per action:
//   createFormula, getFormulaList, getFormulaDetail, updateFormula
//
// Each handler:
//   - validates req.body, reject bad input with statusCode 0 and a message
//   - calls the matching function in ../functions/bill_of_material
//   - answers with res.json, using the envelope in docs/API_CONTRACT.md
//   - wraps everything in try/catch and returns { statusCode: 0, message }

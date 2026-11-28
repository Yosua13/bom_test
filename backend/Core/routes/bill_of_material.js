'use strict';
const express = require('express');
const router = express.Router();
const controller = require('../controllers/bill_of_material');

// Log action name and execution duration in ms (Optional Extra #3)
router.use((req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
        const action = req.path.replace(/^\//, '') || req.originalUrl;
        console.log(`[BOM] action=${action} duration=${Date.now() - start}ms`);
    });
    next();
});

router.post('/create-formula', controller.createFormula);
router.post('/get-formula-list', controller.getFormulaList);
router.post('/get-formula-detail', controller.getFormulaDetail);
router.post('/update-formula', controller.updateFormula);

module.exports = router;
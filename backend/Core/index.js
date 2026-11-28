'use strict';
const express = require('express');
const router = express.Router();
const billOfMaterialRoutes = require('./routes/bill_of_material');

router.use('/bill-of-material', billOfMaterialRoutes);

module.exports = router;

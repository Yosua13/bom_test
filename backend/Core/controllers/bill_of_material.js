'use strict';
const bomFn = require('../functions/bill_of_material');

const ALLOWED_UPDATE_FIELDS = new Set([
    'description',
    'remark',
    'pic',
    'products',
    'materials',
    'status',
]);

function isNonEmptyString(val) {
    return typeof val === 'string' && val.trim().length > 0;
}

function validateItemRows(rows, label) {
    if (!Array.isArray(rows) || rows.length === 0) {
        return { valid: false, message: `At least one ${label.toLowerCase()} row is required` };
    }

    const seenSkus = new Set();
    const normalized = [];

    for (let i = 0; i < rows.length; i++) {
        const row = rows[i] || {};
        const rowNum = i + 1;

        if (!isNonEmptyString(row.sku)) {
            return { valid: false, message: `${label} row ${rowNum}: SKU is required` };
        }
        if (!isNonEmptyString(row.description)) {
            return { valid: false, message: `${label} row ${rowNum}: description is required` };
        }
        if (!isNonEmptyString(row.uom)) {
            return { valid: false, message: `${label} row ${rowNum}: UoM is required` };
        }

        const qty = Number(row.qty);
        if (row.qty === '' || row.qty === null || row.qty === undefined || !Number.isFinite(qty) || qty <= 0) {
            return { valid: false, message: `${label} row ${rowNum}: qty must be greater than 0` };
        }

        const skuKey = row.sku.trim().toUpperCase();
        if (seenSkus.has(skuKey)) {
            return { valid: false, message: `Duplicate ${label.toLowerCase()} SKU: ${row.sku.trim()}` };
        }
        seenSkus.add(skuKey);

        normalized.push({
            sku: row.sku.trim(),
            description: row.description.trim(),
            qty,
            uom: row.uom.trim(),
        });
    }

    return { valid: true, rows: normalized };
}

async function createFormula(req, res) {
    try {
        const body = req.body || {};

        if (!isNonEmptyString(body.company_id)) {
            return res.json({ statusCode: 0, message: 'company_id is required' });
        }
        if (!isNonEmptyString(body.site)) {
            return res.json({ statusCode: 0, message: 'site is required' });
        }
        if (!isNonEmptyString(body.description)) {
            return res.json({ statusCode: 0, message: 'Description is required' });
        }

        const productsCheck = validateItemRows(body.products, 'Product');
        if (!productsCheck.valid) {
            return res.json({ statusCode: 0, message: productsCheck.message });
        }

        const materialsCheck = validateItemRows(body.materials, 'Material');
        if (!materialsCheck.valid) {
            return res.json({ statusCode: 0, message: materialsCheck.message });
        }

        const created = await bomFn.createFormula({
            company_id: body.company_id,
            site: body.site,
            description: body.description,
            remark: body.remark,
            pic: body.pic,
            products: productsCheck.rows,
            materials: materialsCheck.rows,
        });

        return res.json({
            statusCode: 1,
            formula_number: created.formula_number,
            message: `Formula ${created.formula_number} created!`,
        });
    } catch (err) {
        return res.json({
            statusCode: 0,
            message: err && err.message ? err.message : 'Failed to create formula',
        });
    }
}

async function getFormulaList(req, res) {
    try {
        const { condition, skip, limit } = req.body || {};

        if (!condition || typeof condition !== 'object') {
            return res.json({ statusCode: 0, message: 'condition is required' });
        }
        if (!isNonEmptyString(condition.company_id) || !isNonEmptyString(condition.site)) {
            return res.json({ statusCode: 0, message: 'condition.company_id and condition.site are required' });
        }

        const result = await bomFn.getFormulaList({ condition, skip, limit });

        return res.json({
            statusCode: 1,
            data: result.data,
            total: result.total,
        });
    } catch (err) {
        return res.json({
            statusCode: 0,
            message: err && err.message ? err.message : 'Failed to fetch formula list',
        });
    }
}

async function getFormulaDetail(req, res) {
    try {
        const { company_id, site, formula_number } = req.body || {};

        if (!isNonEmptyString(company_id) || !isNonEmptyString(site) || !isNonEmptyString(formula_number)) {
            return res.json({ statusCode: 0, message: 'company_id, site, and formula_number are required' });
        }

        const doc = await bomFn.getFormulaDetail({
            company_id: company_id.trim(),
            site: site.trim(),
            formula_number: formula_number.trim(),
        });

        if (!doc) {
            return res.json({ statusCode: 0, message: 'Formula not found' });
        }

        return res.json({
            statusCode: 1,
            data: doc,
        });
    } catch (err) {
        return res.json({
            statusCode: 0,
            message: err && err.message ? err.message : 'Failed to fetch formula detail',
        });
    }
}

async function updateFormula(req, res) {
    try {
        const { condition, update } = req.body || {};

        if (
            !condition ||
            typeof condition !== 'object' ||
            !isNonEmptyString(condition.company_id) ||
            !isNonEmptyString(condition.site) ||
            !isNonEmptyString(condition.formula_number)
        ) {
            return res.json({
                statusCode: 0,
                message: 'condition with company_id, site, and formula_number is required',
            });
        }

        if (!update || typeof update !== 'object' || Array.isArray(update)) {
            return res.json({ statusCode: 0, message: 'update object is required' });
        }

        const updateKeys = Object.keys(update);
        if (updateKeys.length === 0) {
            return res.json({ statusCode: 0, message: 'update object cannot be empty' });
        }

        for (const key of updateKeys) {
            if (!ALLOWED_UPDATE_FIELDS.has(key)) {
                return res.json({ statusCode: 0, message: `Field "${key}" is not allowed to be updated` });
            }
        }

        const safeUpdate = {};

        if ('description' in update) {
            if (!isNonEmptyString(update.description)) {
                return res.json({ statusCode: 0, message: 'Description is required' });
            }
            safeUpdate.description = update.description.trim();
        }

        if ('remark' in update) {
            safeUpdate.remark = typeof update.remark === 'string' ? update.remark.trim() : '';
        }

        if ('pic' in update) {
            safeUpdate.pic = typeof update.pic === 'string' ? update.pic.trim() : '';
        }

        if ('products' in update) {
            const productsCheck = validateItemRows(update.products, 'Product');
            if (!productsCheck.valid) {
                return res.json({ statusCode: 0, message: productsCheck.message });
            }
            safeUpdate.products = productsCheck.rows;
        }

        if ('materials' in update) {
            const materialsCheck = validateItemRows(update.materials, 'Material');
            if (!materialsCheck.valid) {
                return res.json({ statusCode: 0, message: materialsCheck.message });
            }
            safeUpdate.materials = materialsCheck.rows;
        }

        if ('status' in update) {
            if (update.status !== 0 && update.status !== 1) {
                return res.json({ statusCode: 0, message: 'status must be 0 or 1' });
            }
            safeUpdate.status = update.status;
        }

        const updated = await bomFn.updateFormula({
            condition: {
                company_id: condition.company_id.trim(),
                site: condition.site.trim(),
                formula_number: condition.formula_number.trim(),
            },
            update: safeUpdate,
        });

        if (!updated) {
            return res.json({ statusCode: 0, message: 'Formula not found' });
        }

        return res.json({
            statusCode: 1,
            formula_number: updated.formula_number,
            message: `Formula ${updated.formula_number} updated!`,
        });
    } catch (err) {
        return res.json({
            statusCode: 0,
            message: err && err.message ? err.message : 'Failed to update formula',
        });
    }
}

module.exports = {
    createFormula,
    getFormulaList,
    getFormulaDetail,
    updateFormula,
};
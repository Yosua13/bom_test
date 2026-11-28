'use strict';
const mongoose = require('mongoose');
const Formula = require('../models/formula');

function ensureDbConnected() {
    // Fail immediately when MongoDB is stopped so the UI never freezes waiting for Mongoose buffer timeout (E2E #11)
    if (mongoose.connection.readyState !== 1) {
        throw new Error('Database connection is not active');
    }
}

function escapeRegex(text) {
    // Prevent broken RegExp crashes when searching special characters like '(' or '*'
    return String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function generateFormulaNumber({ company_id, site }) {
    ensureDbConnected();

    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const prefix = `FRM-${year}${month}-`;

    // Include soft-deleted records so generated sequence numbers never collide with the unique index
    const latest = await Formula.findOne({
        company_id,
        site,
        formula_number: { $regex: `^${escapeRegex(prefix)}` },
    })
        .sort({ formula_number: -1 })
        .select({ formula_number: 1 })
        .lean();

    let nextSeq = 1;
    if (latest && latest.formula_number) {
        const suffix = latest.formula_number.slice(prefix.length);
        const parsed = parseInt(suffix, 10);
        if (!Number.isNaN(parsed)) {
            nextSeq = parsed + 1;
        }
    }

    return `${prefix}${String(nextSeq).padStart(4, '0')}`;
}

async function createFormula(data) {
    ensureDbConnected();

    const formula_number = await generateFormulaNumber({
        company_id: data.company_id,
        site: data.site,
    });

    const doc = await Formula.create({
        company_id: data.company_id.trim(),
        site: data.site.trim(),
        formula_number,
        formula_type: 0,
        description: data.description.trim(),
        remark: typeof data.remark === 'string' ? data.remark.trim() : '',
        pic: typeof data.pic === 'string' ? data.pic.trim() : '',
        status: 1,
        created_time: new Date(),
        products: data.products,
        materials: data.materials,
    });

    return doc.toObject();
}

async function getFormulaList({ condition = {}, skip = 0, limit = 10 }) {
    ensureDbConnected();

    const filter = {
        company_id: condition.company_id,
        site: condition.site,
        status: 1,
    };

    if (typeof condition.formula_number === 'string' && condition.formula_number.trim() !== '') {
        filter.formula_number = {
            $regex: escapeRegex(condition.formula_number.trim()),
            $options: 'i',
        };
    }

    if (typeof condition.description === 'string' && condition.description.trim() !== '') {
        filter.description = {
            $regex: escapeRegex(condition.description.trim()),
            $options: 'i',
        };
    }

    const safeSkip = Math.max(0, parseInt(skip, 10) || 0);
    const parsedLimit = parseInt(limit, 10);
    const safeLimit = Math.min(100, Math.max(1, Number.isNaN(parsedLimit) ? 10 : parsedLimit));

    const [data, total] = await Promise.all([
        Formula.find(filter).sort({ created_time: -1 }).skip(safeSkip).limit(safeLimit).lean(),
        Formula.countDocuments(filter),
    ]);

    return { data, total };
}

async function getFormulaDetail({ company_id, site, formula_number }) {
    ensureDbConnected();

    return Formula.findOne({
        company_id,
        site,
        formula_number,
        status: 1,
    }).lean();
}

async function updateFormula({ condition, update }) {
    ensureDbConnected();

    return Formula.findOneAndUpdate(
        {
            company_id: condition.company_id,
            site: condition.site,
            formula_number: condition.formula_number,
            status: 1,
        },
        { $set: update },
        { new: true }
    ).lean();
}

module.exports = {
    generateFormulaNumber,
    createFormula,
    getFormulaList,
    getFormulaDetail,
    updateFormula,
};
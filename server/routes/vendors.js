const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { queryAll, queryOne, runStmt } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const { auditLog } = require('../middleware/audit');

const router = express.Router();

// GET /api/vendors
router.get('/', authenticateToken, (req, res) => {
  try {
    const { status, classification, search, page = 1, limit = 25 } = req.query;
    let sql = 'SELECT * FROM vendors WHERE 1=1';
    const params = [];

    if (status) { sql += ' AND status = ?'; params.push(status); }
    if (classification) { sql += ' AND classification = ?'; params.push(classification); }
    if (search) {
      sql += ' AND (company_name LIKE ? OR vendor_code LIKE ? OR cage_code LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY company_name ASC';
    const offset = (parseInt(page) - 1) * parseInt(limit);
    sql += ` LIMIT ${parseInt(limit)} OFFSET ${offset}`;

    const vendors = queryAll(sql, params);

    let countSql = 'SELECT COUNT(*) as total FROM vendors WHERE 1=1';
    const countParams = [];
    if (status) { countSql += ' AND status = ?'; countParams.push(status); }
    if (classification) { countSql += ' AND classification = ?'; countParams.push(classification); }
    if (search) {
      countSql += ' AND (company_name LIKE ? OR vendor_code LIKE ? OR cage_code LIKE ?)';
      countParams.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    const countResult = queryOne(countSql, countParams);

    res.json({
      vendors,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: countResult?.total || 0,
        pages: Math.ceil((countResult?.total || 0) / parseInt(limit))
      }
    });
  } catch (err) {
    console.error('List vendors error:', err);
    res.status(500).json({ error: 'Failed to fetch vendors' });
  }
});

// GET /api/vendors/:id
router.get('/:id', authenticateToken, (req, res) => {
  try {
    const vendor = queryOne('SELECT * FROM vendors WHERE id = ?', [req.params.id]);
    if (!vendor) return res.status(404).json({ error: 'Vendor not found' });

    const contracts = queryAll('SELECT * FROM contracts WHERE vendor_id = ? ORDER BY created_at DESC', [req.params.id]);
    const evaluations = queryAll(
      `SELECT ve.*, u.full_name as evaluator_name
       FROM vendor_evaluations ve
       LEFT JOIN users u ON ve.evaluator_id = u.id
       WHERE ve.vendor_id = ?
       ORDER BY ve.created_at DESC`,
      [req.params.id]
    );

    res.json({ ...vendor, contracts, evaluations });
  } catch (err) {
    console.error('Get vendor error:', err);
    res.status(500).json({ error: 'Failed to fetch vendor' });
  }
});

// POST /api/vendors
router.post('/', authenticateToken, (req, res) => {
  try {
    const {
      vendor_code, company_name, contact_name, email, phone,
      address, city, state, zip_code, cage_code, duns_number,
      classification, capabilities, notes
    } = req.body;

    if (!vendor_code || !company_name) {
      return res.status(400).json({ error: 'Vendor code and company name are required' });
    }

    const existing = queryOne('SELECT id FROM vendors WHERE vendor_code = ?', [vendor_code]);
    if (existing) {
      return res.status(409).json({ error: 'Vendor code already exists' });
    }

    const id = uuidv4();
    runStmt(
      `INSERT INTO vendors (id, vendor_code, company_name, contact_name, email, phone,
        address, city, state, zip_code, cage_code, duns_number, classification, capabilities, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, vendor_code, company_name, contact_name || null, email || null,
       phone || null, address || null, city || null, state || null,
       zip_code || null, cage_code || null, duns_number || null,
       classification || 'small_business', capabilities || null, notes || null]
    );

    auditLog(req, 'CREATE', 'vendor', id, null, { vendor_code, company_name }, `Created vendor ${company_name}`);

    const vendor = queryOne('SELECT * FROM vendors WHERE id = ?', [id]);
    res.status(201).json(vendor);
  } catch (err) {
    console.error('Create vendor error:', err);
    res.status(500).json({ error: 'Failed to create vendor' });
  }
});

// PUT /api/vendors/:id
router.put('/:id', authenticateToken, (req, res) => {
  try {
    const existing = queryOne('SELECT * FROM vendors WHERE id = ?', [req.params.id]);
    if (!existing) return res.status(404).json({ error: 'Vendor not found' });

    const {
      company_name, contact_name, email, phone, address, city, state,
      zip_code, cage_code, duns_number, classification, status, capabilities, notes
    } = req.body;

    runStmt(
      `UPDATE vendors SET
        company_name = ?, contact_name = ?, email = ?, phone = ?, address = ?,
        city = ?, state = ?, zip_code = ?, cage_code = ?, duns_number = ?,
        classification = ?, status = ?, capabilities = ?, notes = ?,
        updated_at = datetime('now')
       WHERE id = ?`,
      [
        company_name || existing.company_name, contact_name ?? existing.contact_name,
        email ?? existing.email, phone ?? existing.phone, address ?? existing.address,
        city ?? existing.city, state ?? existing.state, zip_code ?? existing.zip_code,
        cage_code ?? existing.cage_code, duns_number ?? existing.duns_number,
        classification || existing.classification, status || existing.status,
        capabilities ?? existing.capabilities, notes ?? existing.notes,
        req.params.id
      ]
    );

    auditLog(req, 'UPDATE', 'vendor', req.params.id, existing, req.body, `Updated vendor ${existing.company_name}`);

    const updated = queryOne('SELECT * FROM vendors WHERE id = ?', [req.params.id]);
    res.json(updated);
  } catch (err) {
    console.error('Update vendor error:', err);
    res.status(500).json({ error: 'Failed to update vendor' });
  }
});

// DELETE /api/vendors/:id
router.delete('/:id', authenticateToken, (req, res) => {
  try {
    const existing = queryOne('SELECT * FROM vendors WHERE id = ?', [req.params.id]);
    if (!existing) return res.status(404).json({ error: 'Vendor not found' });

    const contracts = queryOne('SELECT COUNT(*) as count FROM contracts WHERE vendor_id = ?', [req.params.id]);
    if (contracts && contracts.count > 0) {
      return res.status(400).json({ error: 'Cannot delete vendor with active contracts' });
    }

    runStmt('DELETE FROM vendors WHERE id = ?', [req.params.id]);
    auditLog(req, 'DELETE', 'vendor', req.params.id, existing, null, `Deleted vendor ${existing.company_name}`);

    res.json({ message: 'Vendor deleted successfully' });
  } catch (err) {
    console.error('Delete vendor error:', err);
    res.status(500).json({ error: 'Failed to delete vendor' });
  }
});

// POST /api/vendors/:id/evaluate
router.post('/:id/evaluate', authenticateToken, (req, res) => {
  try {
    const vendor = queryOne('SELECT * FROM vendors WHERE id = ?', [req.params.id]);
    if (!vendor) return res.status(404).json({ error: 'Vendor not found' });

    const {
      contract_id, evaluation_period, technical_score, cost_score,
      schedule_score, quality_score, management_score, strengths,
      weaknesses, comments, recommendation
    } = req.body;

    const overall_score = ((technical_score || 0) + (cost_score || 0) + (schedule_score || 0) +
                          (quality_score || 0) + (management_score || 0)) / 5;

    const id = uuidv4();
    runStmt(
      `INSERT INTO vendor_evaluations (id, vendor_id, contract_id, evaluator_id, evaluation_period,
        technical_score, cost_score, schedule_score, quality_score, management_score,
        overall_score, strengths, weaknesses, comments, recommendation)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, req.params.id, contract_id || null, req.user.id, evaluation_period || null,
       technical_score || 0, cost_score || 0, schedule_score || 0,
       quality_score || 0, management_score || 0, overall_score,
       strengths || null, weaknesses || null, comments || null, recommendation || null]
    );

    // Update vendor's average rating
    const avgResult = queryOne(
      'SELECT AVG(overall_score) as avg_score FROM vendor_evaluations WHERE vendor_id = ?',
      [req.params.id]
    );
    if (avgResult) {
      runStmt('UPDATE vendors SET rating = ?, past_performance_score = ?, updated_at = datetime(\'now\') WHERE id = ?',
        [avgResult.avg_score, avgResult.avg_score, req.params.id]);
    }

    auditLog(req, 'CREATE', 'evaluation', id, null, { vendor_id: req.params.id, overall_score }, `Evaluated vendor ${vendor.company_name}`);

    res.status(201).json({ id, overall_score, message: 'Evaluation submitted successfully' });
  } catch (err) {
    console.error('Evaluate vendor error:', err);
    res.status(500).json({ error: 'Failed to submit evaluation' });
  }
});

// GET /api/vendors/:id/evaluations
router.get('/:id/evaluations', authenticateToken, (req, res) => {
  try {
    const evaluations = queryAll(
      `SELECT ve.*, u.full_name as evaluator_name
       FROM vendor_evaluations ve
       LEFT JOIN users u ON ve.evaluator_id = u.id
       WHERE ve.vendor_id = ?
       ORDER BY ve.created_at DESC`,
      [req.params.id]
    );
    res.json(evaluations);
  } catch (err) {
    console.error('Get evaluations error:', err);
    res.status(500).json({ error: 'Failed to fetch evaluations' });
  }
});

module.exports = router;

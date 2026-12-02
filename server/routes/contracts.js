const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { queryAll, queryOne, runStmt } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const { auditLog } = require('../middleware/audit');

const router = express.Router();

// GET /api/contracts - List all contracts with filtering
router.get('/', authenticateToken, (req, res) => {
  try {
    const { status, vendor_id, contract_type, priority, search, page = 1, limit = 25 } = req.query;
    let sql = `SELECT c.*, v.company_name as vendor_name, u.full_name as assigned_to_name
               FROM contracts c
               LEFT JOIN vendors v ON c.vendor_id = v.id
               LEFT JOIN users u ON c.assigned_to = u.id
               WHERE 1=1`;
    const params = [];

    if (status) { sql += ' AND c.status = ?'; params.push(status); }
    if (vendor_id) { sql += ' AND c.vendor_id = ?'; params.push(vendor_id); }
    if (contract_type) { sql += ' AND c.contract_type = ?'; params.push(contract_type); }
    if (priority) { sql += ' AND c.priority = ?'; params.push(priority); }
    if (search) {
      sql += ' AND (c.contract_number LIKE ? OR c.title LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY c.created_at DESC';

    const offset = (parseInt(page) - 1) * parseInt(limit);
    sql += ` LIMIT ${parseInt(limit)} OFFSET ${offset}`;

    const contracts = queryAll(sql, params);

    // Get total count
    let countSql = 'SELECT COUNT(*) as total FROM contracts WHERE 1=1';
    const countParams = [];
    if (status) { countSql += ' AND status = ?'; countParams.push(status); }
    if (vendor_id) { countSql += ' AND vendor_id = ?'; countParams.push(vendor_id); }
    if (contract_type) { countSql += ' AND contract_type = ?'; countParams.push(contract_type); }
    if (priority) { countSql += ' AND priority = ?'; countParams.push(priority); }
    if (search) {
      countSql += ' AND (contract_number LIKE ? OR title LIKE ?)';
      countParams.push(`%${search}%`, `%${search}%`);
    }

    const countResult = queryOne(countSql, countParams);

    res.json({
      contracts,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: countResult ? countResult.total : 0,
        pages: Math.ceil((countResult ? countResult.total : 0) / parseInt(limit))
      }
    });
  } catch (err) {
    console.error('List contracts error:', err);
    res.status(500).json({ error: 'Failed to fetch contracts' });
  }
});

// GET /api/contracts/stats/summary - Dashboard statistics
router.get('/stats/summary', authenticateToken, (req, res) => {
  try {
    const stats = {
      total: queryOne('SELECT COUNT(*) as count FROM contracts')?.count || 0,
      active: queryOne("SELECT COUNT(*) as count FROM contracts WHERE status = 'active'")?.count || 0,
      draft: queryOne("SELECT COUNT(*) as count FROM contracts WHERE status = 'draft'")?.count || 0,
      pending: queryOne("SELECT COUNT(*) as count FROM contracts WHERE status = 'pending_approval'")?.count || 0,
      completed: queryOne("SELECT COUNT(*) as count FROM contracts WHERE status = 'completed'")?.count || 0,
      totalValue: queryOne('SELECT COALESCE(SUM(value), 0) as total FROM contracts')?.total || 0,
      activeValue: queryOne("SELECT COALESCE(SUM(value), 0) as total FROM contracts WHERE status = 'active'")?.total || 0,
      byStatus: queryAll("SELECT status, COUNT(*) as count, COALESCE(SUM(value), 0) as value FROM contracts GROUP BY status"),
      byType: queryAll("SELECT contract_type, COUNT(*) as count FROM contracts GROUP BY contract_type"),
      byPriority: queryAll("SELECT priority, COUNT(*) as count FROM contracts GROUP BY priority"),
      recentContracts: queryAll(`SELECT c.*, v.company_name as vendor_name
                                 FROM contracts c
                                 LEFT JOIN vendors v ON c.vendor_id = v.id
                                 ORDER BY c.created_at DESC LIMIT 5`)
    };
    res.json(stats);
  } catch (err) {
    console.error('Contract stats error:', err);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

// GET /api/contracts/:id - Get single contract
router.get('/:id', authenticateToken, (req, res) => {
  try {
    const contract = queryOne(
      `SELECT c.*, v.company_name as vendor_name, v.vendor_code, u.full_name as assigned_to_name
       FROM contracts c
       LEFT JOIN vendors v ON c.vendor_id = v.id
       LEFT JOIN users u ON c.assigned_to = u.id
       WHERE c.id = ?`,
      [req.params.id]
    );

    if (!contract) {
      return res.status(404).json({ error: 'Contract not found' });
    }

    // Get related invoices
    const invoices = queryAll('SELECT * FROM invoices WHERE contract_id = ? ORDER BY created_at DESC', [req.params.id]);

    res.json({ ...contract, invoices });
  } catch (err) {
    console.error('Get contract error:', err);
    res.status(500).json({ error: 'Failed to fetch contract' });
  }
});

// POST /api/contracts - Create new contract
router.post('/', authenticateToken, (req, res) => {
  try {
    const {
      contract_number, title, description, vendor_id, contract_type,
      status, value, funded_amount, start_date, end_date, pop_start,
      pop_end, priority, classification, funding_source, program_office,
      contracting_officer, naics_code, psc_code, set_aside, notes
    } = req.body;

    if (!contract_number || !title) {
      return res.status(400).json({ error: 'Contract number and title are required' });
    }

    const existing = queryOne('SELECT id FROM contracts WHERE contract_number = ?', [contract_number]);
    if (existing) {
      return res.status(409).json({ error: 'Contract number already exists' });
    }

    const id = uuidv4();
    runStmt(
      `INSERT INTO contracts (id, contract_number, title, description, vendor_id, contract_type,
        status, value, funded_amount, start_date, end_date, pop_start, pop_end, priority,
        classification, funding_source, program_office, contracting_officer, assigned_to,
        naics_code, psc_code, set_aside, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id, contract_number, title, description || null, vendor_id || null,
        contract_type || 'firm_fixed_price', status || 'draft',
        value || 0, funded_amount || 0, start_date || null, end_date || null,
        pop_start || null, pop_end || null, priority || 'medium',
        classification || 'unclassified', funding_source || null,
        program_office || null, contracting_officer || null, req.user.id,
        naics_code || null, psc_code || null, set_aside || null, notes || null
      ]
    );

    auditLog(req, 'CREATE', 'contract', id, null, { contract_number, title }, `Created contract ${contract_number}`);

    const contract = queryOne('SELECT * FROM contracts WHERE id = ?', [id]);
    res.status(201).json(contract);
  } catch (err) {
    console.error('Create contract error:', err);
    res.status(500).json({ error: 'Failed to create contract' });
  }
});

// PUT /api/contracts/:id - Update contract
router.put('/:id', authenticateToken, (req, res) => {
  try {
    const existing = queryOne('SELECT * FROM contracts WHERE id = ?', [req.params.id]);
    if (!existing) {
      return res.status(404).json({ error: 'Contract not found' });
    }

    const {
      title, description, vendor_id, contract_type, status, value,
      funded_amount, start_date, end_date, pop_start, pop_end, priority,
      classification, funding_source, program_office, contracting_officer,
      naics_code, psc_code, set_aside, notes
    } = req.body;

    runStmt(
      `UPDATE contracts SET
        title = ?, description = ?, vendor_id = ?, contract_type = ?, status = ?,
        value = ?, funded_amount = ?, start_date = ?, end_date = ?, pop_start = ?,
        pop_end = ?, priority = ?, classification = ?, funding_source = ?,
        program_office = ?, contracting_officer = ?, naics_code = ?, psc_code = ?,
        set_aside = ?, notes = ?, updated_at = datetime('now')
       WHERE id = ?`,
      [
        title || existing.title, description ?? existing.description,
        vendor_id ?? existing.vendor_id, contract_type || existing.contract_type,
        status || existing.status, value ?? existing.value,
        funded_amount ?? existing.funded_amount, start_date ?? existing.start_date,
        end_date ?? existing.end_date, pop_start ?? existing.pop_start,
        pop_end ?? existing.pop_end, priority || existing.priority,
        classification || existing.classification, funding_source ?? existing.funding_source,
        program_office ?? existing.program_office, contracting_officer ?? existing.contracting_officer,
        naics_code ?? existing.naics_code, psc_code ?? existing.psc_code,
        set_aside ?? existing.set_aside, notes ?? existing.notes,
        req.params.id
      ]
    );

    auditLog(req, 'UPDATE', 'contract', req.params.id, existing, req.body, `Updated contract ${existing.contract_number}`);

    const updated = queryOne(
      `SELECT c.*, v.company_name as vendor_name FROM contracts c LEFT JOIN vendors v ON c.vendor_id = v.id WHERE c.id = ?`,
      [req.params.id]
    );
    res.json(updated);
  } catch (err) {
    console.error('Update contract error:', err);
    res.status(500).json({ error: 'Failed to update contract' });
  }
});

// DELETE /api/contracts/:id
router.delete('/:id', authenticateToken, (req, res) => {
  try {
    const existing = queryOne('SELECT * FROM contracts WHERE id = ?', [req.params.id]);
    if (!existing) {
      return res.status(404).json({ error: 'Contract not found' });
    }

    runStmt('DELETE FROM contracts WHERE id = ?', [req.params.id]);
    auditLog(req, 'DELETE', 'contract', req.params.id, existing, null, `Deleted contract ${existing.contract_number}`);

    res.json({ message: 'Contract deleted successfully' });
  } catch (err) {
    console.error('Delete contract error:', err);
    res.status(500).json({ error: 'Failed to delete contract' });
  }
});

module.exports = router;

const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { queryAll, queryOne, runStmt } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const { auditLog } = require('../middleware/audit');

const router = express.Router();

// GET /api/invoices
router.get('/', authenticateToken, (req, res) => {
  try {
    const { status, contract_id, vendor_id, search, page = 1, limit = 25 } = req.query;
    let sql = `SELECT i.*, c.contract_number, c.title as contract_title,
               v.company_name as vendor_name
               FROM invoices i
               LEFT JOIN contracts c ON i.contract_id = c.id
               LEFT JOIN vendors v ON i.vendor_id = v.id
               WHERE 1=1`;
    const params = [];

    if (status) { sql += ' AND i.status = ?'; params.push(status); }
    if (contract_id) { sql += ' AND i.contract_id = ?'; params.push(contract_id); }
    if (vendor_id) { sql += ' AND i.vendor_id = ?'; params.push(vendor_id); }
    if (search) {
      sql += ' AND (i.invoice_number LIKE ? OR i.description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY i.created_at DESC';
    const offset = (parseInt(page) - 1) * parseInt(limit);
    sql += ` LIMIT ${parseInt(limit)} OFFSET ${offset}`;

    const invoices = queryAll(sql, params);

    let countSql = 'SELECT COUNT(*) as total FROM invoices WHERE 1=1';
    const countParams = [];
    if (status) { countSql += ' AND status = ?'; countParams.push(status); }
    if (contract_id) { countSql += ' AND contract_id = ?'; countParams.push(contract_id); }
    if (vendor_id) { countSql += ' AND vendor_id = ?'; countParams.push(vendor_id); }
    const countResult = queryOne(countSql, countParams);

    // Financial summary
    const summary = {
      totalAmount: queryOne('SELECT COALESCE(SUM(total_amount), 0) as total FROM invoices')?.total || 0,
      pendingAmount: queryOne("SELECT COALESCE(SUM(total_amount), 0) as total FROM invoices WHERE status IN ('pending','under_review')")?.total || 0,
      approvedAmount: queryOne("SELECT COALESCE(SUM(total_amount), 0) as total FROM invoices WHERE status = 'approved'")?.total || 0,
      paidAmount: queryOne("SELECT COALESCE(SUM(total_amount), 0) as total FROM invoices WHERE status = 'paid'")?.total || 0,
      overdueCount: queryOne("SELECT COUNT(*) as count FROM invoices WHERE status = 'overdue'")?.count || 0,
    };

    res.json({
      invoices,
      summary,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: countResult?.total || 0,
        pages: Math.ceil((countResult?.total || 0) / parseInt(limit))
      }
    });
  } catch (err) {
    console.error('List invoices error:', err);
    res.status(500).json({ error: 'Failed to fetch invoices' });
  }
});

// GET /api/invoices/:id
router.get('/:id', authenticateToken, (req, res) => {
  try {
    const invoice = queryOne(
      `SELECT i.*, c.contract_number, c.title as contract_title,
       v.company_name as vendor_name, u.full_name as approved_by_name
       FROM invoices i
       LEFT JOIN contracts c ON i.contract_id = c.id
       LEFT JOIN vendors v ON i.vendor_id = v.id
       LEFT JOIN users u ON i.approved_by = u.id
       WHERE i.id = ?`,
      [req.params.id]
    );

    if (!invoice) return res.status(404).json({ error: 'Invoice not found' });

    const payments = queryAll(
      `SELECT p.*, u.full_name as processed_by_name
       FROM payments p
       LEFT JOIN users u ON p.processed_by = u.id
       WHERE p.invoice_id = ?
       ORDER BY p.created_at DESC`,
      [req.params.id]
    );

    res.json({ ...invoice, payments });
  } catch (err) {
    console.error('Get invoice error:', err);
    res.status(500).json({ error: 'Failed to fetch invoice' });
  }
});

// POST /api/invoices
router.post('/', authenticateToken, (req, res) => {
  try {
    const {
      invoice_number, contract_id, vendor_id, amount, tax_amount,
      issue_date, due_date, description, line_items, notes
    } = req.body;

    if (!invoice_number || !amount || !issue_date || !due_date) {
      return res.status(400).json({ error: 'Invoice number, amount, issue date, and due date are required' });
    }

    const existing = queryOne('SELECT id FROM invoices WHERE invoice_number = ?', [invoice_number]);
    if (existing) {
      return res.status(409).json({ error: 'Invoice number already exists' });
    }

    const total_amount = (parseFloat(amount) || 0) + (parseFloat(tax_amount) || 0);
    const id = uuidv4();

    runStmt(
      `INSERT INTO invoices (id, invoice_number, contract_id, vendor_id, amount, tax_amount,
        total_amount, issue_date, due_date, description, line_items, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, invoice_number, contract_id || null, vendor_id || null,
       parseFloat(amount), parseFloat(tax_amount) || 0, total_amount,
       issue_date, due_date, description || null,
       line_items ? JSON.stringify(line_items) : null, notes || null]
    );

    auditLog(req, 'CREATE', 'invoice', id, null, { invoice_number, total_amount }, `Created invoice ${invoice_number}`);

    const invoice = queryOne('SELECT * FROM invoices WHERE id = ?', [id]);
    res.status(201).json(invoice);
  } catch (err) {
    console.error('Create invoice error:', err);
    res.status(500).json({ error: 'Failed to create invoice' });
  }
});

// PUT /api/invoices/:id
router.put('/:id', authenticateToken, (req, res) => {
  try {
    const existing = queryOne('SELECT * FROM invoices WHERE id = ?', [req.params.id]);
    if (!existing) return res.status(404).json({ error: 'Invoice not found' });

    const {
      contract_id, vendor_id, amount, tax_amount, issue_date,
      due_date, status, description, line_items, notes
    } = req.body;

    const newAmount = amount !== undefined ? parseFloat(amount) : existing.amount;
    const newTax = tax_amount !== undefined ? parseFloat(tax_amount) : existing.tax_amount;
    const total_amount = newAmount + newTax;

    runStmt(
      `UPDATE invoices SET
        contract_id = ?, vendor_id = ?, amount = ?, tax_amount = ?, total_amount = ?,
        issue_date = ?, due_date = ?, status = ?, description = ?,
        line_items = ?, notes = ?, updated_at = datetime('now')
       WHERE id = ?`,
      [
        contract_id ?? existing.contract_id, vendor_id ?? existing.vendor_id,
        newAmount, newTax, total_amount,
        issue_date || existing.issue_date, due_date || existing.due_date,
        status || existing.status, description ?? existing.description,
        line_items ? JSON.stringify(line_items) : existing.line_items,
        notes ?? existing.notes, req.params.id
      ]
    );

    auditLog(req, 'UPDATE', 'invoice', req.params.id, existing, req.body, `Updated invoice ${existing.invoice_number}`);

    const updated = queryOne(
      `SELECT i.*, c.contract_number, v.company_name as vendor_name
       FROM invoices i
       LEFT JOIN contracts c ON i.contract_id = c.id
       LEFT JOIN vendors v ON i.vendor_id = v.id
       WHERE i.id = ?`,
      [req.params.id]
    );
    res.json(updated);
  } catch (err) {
    console.error('Update invoice error:', err);
    res.status(500).json({ error: 'Failed to update invoice' });
  }
});

// PUT /api/invoices/:id/approve
router.put('/:id/approve', authenticateToken, (req, res) => {
  try {
    const invoice = queryOne('SELECT * FROM invoices WHERE id = ?', [req.params.id]);
    if (!invoice) return res.status(404).json({ error: 'Invoice not found' });

    const { action } = req.body; // 'approve' or 'reject'
    const newStatus = action === 'reject' ? 'rejected' : 'approved';

    runStmt(
      `UPDATE invoices SET status = ?, approved_by = ?, approved_date = datetime('now'),
       updated_at = datetime('now') WHERE id = ?`,
      [newStatus, req.user.id, req.params.id]
    );

    auditLog(req, action === 'reject' ? 'REJECT' : 'APPROVE', 'invoice', req.params.id, { status: invoice.status }, { status: newStatus },
      `${action === 'reject' ? 'Rejected' : 'Approved'} invoice ${invoice.invoice_number}`);

    const updated = queryOne('SELECT * FROM invoices WHERE id = ?', [req.params.id]);
    res.json(updated);
  } catch (err) {
    console.error('Approve invoice error:', err);
    res.status(500).json({ error: 'Failed to approve invoice' });
  }
});

// PUT /api/invoices/:id/pay
router.put('/:id/pay', authenticateToken, (req, res) => {
  try {
    const invoice = queryOne('SELECT * FROM invoices WHERE id = ?', [req.params.id]);
    if (!invoice) return res.status(404).json({ error: 'Invoice not found' });

    if (invoice.status !== 'approved') {
      return res.status(400).json({ error: 'Invoice must be approved before payment' });
    }

    const { payment_method, reference_number, notes } = req.body;
    const paymentId = uuidv4();

    // Create payment record
    runStmt(
      `INSERT INTO payments (id, invoice_id, amount, payment_date, payment_method, reference_number, status, processed_by, notes)
       VALUES (?, ?, ?, datetime('now'), ?, ?, 'completed', ?, ?)`,
      [paymentId, req.params.id, invoice.total_amount, payment_method || 'ach',
       reference_number || null, req.user.id, notes || null]
    );

    // Update invoice status
    runStmt(
      `UPDATE invoices SET status = 'paid', paid_date = datetime('now'), payment_method = ?,
       reference_number = ?, updated_at = datetime('now') WHERE id = ?`,
      [payment_method || 'ach', reference_number || null, req.params.id]
    );

    auditLog(req, 'STATUS_CHANGE', 'invoice', req.params.id, { status: 'approved' }, { status: 'paid' },
      `Payment processed for invoice ${invoice.invoice_number}`);

    const updated = queryOne('SELECT * FROM invoices WHERE id = ?', [req.params.id]);
    res.json(updated);
  } catch (err) {
    console.error('Pay invoice error:', err);
    res.status(500).json({ error: 'Failed to process payment' });
  }
});

module.exports = router;

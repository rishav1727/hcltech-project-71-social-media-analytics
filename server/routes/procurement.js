const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { queryAll, queryOne, runStmt } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const { auditLog } = require('../middleware/audit');

const router = express.Router();

// GET /api/procurement
router.get('/', authenticateToken, (req, res) => {
  try {
    const { status, fiscal_year, priority, search, page = 1, limit = 25 } = req.query;
    let sql = `SELECT pp.*, u.full_name as approver_name
               FROM procurement_plans pp
               LEFT JOIN users u ON pp.approver_id = u.id
               WHERE 1=1`;
    const params = [];

    if (status) { sql += ' AND pp.status = ?'; params.push(status); }
    if (fiscal_year) { sql += ' AND pp.fiscal_year = ?'; params.push(parseInt(fiscal_year)); }
    if (priority) { sql += ' AND pp.priority = ?'; params.push(priority); }
    if (search) {
      sql += ' AND (pp.plan_number LIKE ? OR pp.title LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY pp.created_at DESC';
    const offset = (parseInt(page) - 1) * parseInt(limit);
    sql += ` LIMIT ${parseInt(limit)} OFFSET ${offset}`;

    const plans = queryAll(sql, params);

    let countSql = 'SELECT COUNT(*) as total FROM procurement_plans WHERE 1=1';
    const countParams = [];
    if (status) { countSql += ' AND status = ?'; countParams.push(status); }
    if (fiscal_year) { countSql += ' AND fiscal_year = ?'; countParams.push(parseInt(fiscal_year)); }
    const countResult = queryOne(countSql, countParams);

    // Budget summary
    const summary = {
      totalBudget: queryOne('SELECT COALESCE(SUM(total_budget), 0) as total FROM procurement_plans')?.total || 0,
      totalAllocated: queryOne('SELECT COALESCE(SUM(allocated_amount), 0) as total FROM procurement_plans')?.total || 0,
      totalSpent: queryOne('SELECT COALESCE(SUM(spent_amount), 0) as total FROM procurement_plans')?.total || 0,
      activePlans: queryOne("SELECT COUNT(*) as count FROM procurement_plans WHERE status IN ('active','approved')")?.count || 0,
    };

    res.json({
      plans,
      summary,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: countResult?.total || 0,
        pages: Math.ceil((countResult?.total || 0) / parseInt(limit))
      }
    });
  } catch (err) {
    console.error('List procurement error:', err);
    res.status(500).json({ error: 'Failed to fetch procurement plans' });
  }
});

// GET /api/procurement/:id
router.get('/:id', authenticateToken, (req, res) => {
  try {
    const plan = queryOne(
      `SELECT pp.*, u.full_name as approver_name
       FROM procurement_plans pp
       LEFT JOIN users u ON pp.approver_id = u.id
       WHERE pp.id = ?`,
      [req.params.id]
    );
    if (!plan) return res.status(404).json({ error: 'Procurement plan not found' });
    res.json(plan);
  } catch (err) {
    console.error('Get procurement error:', err);
    res.status(500).json({ error: 'Failed to fetch procurement plan' });
  }
});

// POST /api/procurement
router.post('/', authenticateToken, (req, res) => {
  try {
    const {
      plan_number, title, description, fiscal_year, department,
      total_budget, acquisition_method, justification, milestones,
      priority, target_award_date
    } = req.body;

    if (!plan_number || !title || !fiscal_year) {
      return res.status(400).json({ error: 'Plan number, title, and fiscal year are required' });
    }

    const existing = queryOne('SELECT id FROM procurement_plans WHERE plan_number = ?', [plan_number]);
    if (existing) return res.status(409).json({ error: 'Plan number already exists' });

    const id = uuidv4();
    runStmt(
      `INSERT INTO procurement_plans (id, plan_number, title, description, fiscal_year, department,
        total_budget, priority, acquisition_method, justification, milestones, target_award_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, plan_number, title, description || null, fiscal_year,
       department || null, total_budget || 0, priority || 'medium',
       acquisition_method || null, justification || null,
       milestones ? JSON.stringify(milestones) : null, target_award_date || null]
    );

    auditLog(req, 'CREATE', 'procurement_plan', id, null, { plan_number, title }, `Created procurement plan ${plan_number}`);

    const plan = queryOne('SELECT * FROM procurement_plans WHERE id = ?', [id]);
    res.status(201).json(plan);
  } catch (err) {
    console.error('Create procurement error:', err);
    res.status(500).json({ error: 'Failed to create procurement plan' });
  }
});

// PUT /api/procurement/:id
router.put('/:id', authenticateToken, (req, res) => {
  try {
    const existing = queryOne('SELECT * FROM procurement_plans WHERE id = ?', [req.params.id]);
    if (!existing) return res.status(404).json({ error: 'Procurement plan not found' });

    const {
      title, description, fiscal_year, department, total_budget,
      allocated_amount, spent_amount, status, priority,
      acquisition_method, justification, milestones, target_award_date
    } = req.body;

    runStmt(
      `UPDATE procurement_plans SET
        title = ?, description = ?, fiscal_year = ?, department = ?,
        total_budget = ?, allocated_amount = ?, spent_amount = ?,
        status = ?, priority = ?, acquisition_method = ?, justification = ?,
        milestones = ?, target_award_date = ?, updated_at = datetime('now')
       WHERE id = ?`,
      [
        title || existing.title, description ?? existing.description,
        fiscal_year || existing.fiscal_year, department ?? existing.department,
        total_budget ?? existing.total_budget, allocated_amount ?? existing.allocated_amount,
        spent_amount ?? existing.spent_amount, status || existing.status,
        priority || existing.priority, acquisition_method ?? existing.acquisition_method,
        justification ?? existing.justification,
        milestones ? JSON.stringify(milestones) : existing.milestones,
        target_award_date ?? existing.target_award_date, req.params.id
      ]
    );

    auditLog(req, 'UPDATE', 'procurement_plan', req.params.id, existing, req.body, `Updated procurement plan ${existing.plan_number}`);

    const updated = queryOne('SELECT * FROM procurement_plans WHERE id = ?', [req.params.id]);
    res.json(updated);
  } catch (err) {
    console.error('Update procurement error:', err);
    res.status(500).json({ error: 'Failed to update procurement plan' });
  }
});

// PUT /api/procurement/:id/approve
router.put('/:id/approve', authenticateToken, (req, res) => {
  try {
    const plan = queryOne('SELECT * FROM procurement_plans WHERE id = ?', [req.params.id]);
    if (!plan) return res.status(404).json({ error: 'Procurement plan not found' });

    const { action } = req.body;
    const newStatus = action === 'reject' ? 'cancelled' : 'approved';

    runStmt(
      `UPDATE procurement_plans SET status = ?, approver_id = ?, approved_date = datetime('now'),
       updated_at = datetime('now') WHERE id = ?`,
      [newStatus, req.user.id, req.params.id]
    );

    auditLog(req, action === 'reject' ? 'REJECT' : 'APPROVE', 'procurement_plan', req.params.id,
      { status: plan.status }, { status: newStatus },
      `${action === 'reject' ? 'Rejected' : 'Approved'} procurement plan ${plan.plan_number}`);

    const updated = queryOne('SELECT * FROM procurement_plans WHERE id = ?', [req.params.id]);
    res.json(updated);
  } catch (err) {
    console.error('Approve procurement error:', err);
    res.status(500).json({ error: 'Failed to approve procurement plan' });
  }
});

// DELETE /api/procurement/:id
router.delete('/:id', authenticateToken, (req, res) => {
  try {
    const existing = queryOne('SELECT * FROM procurement_plans WHERE id = ?', [req.params.id]);
    if (!existing) return res.status(404).json({ error: 'Procurement plan not found' });

    runStmt('DELETE FROM procurement_plans WHERE id = ?', [req.params.id]);
    auditLog(req, 'DELETE', 'procurement_plan', req.params.id, existing, null, `Deleted procurement plan ${existing.plan_number}`);

    res.json({ message: 'Procurement plan deleted successfully' });
  } catch (err) {
    console.error('Delete procurement error:', err);
    res.status(500).json({ error: 'Failed to delete procurement plan' });
  }
});

module.exports = router;

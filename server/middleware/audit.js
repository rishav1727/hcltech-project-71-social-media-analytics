const { runStmt } = require('../config/database');
const { v4: uuidv4 } = require('uuid');

function auditLog(req, action, entityType, entityId, oldValue = null, newValue = null, description = '') {
  try {
    runStmt(
      `INSERT INTO audit_logs (id, user_id, username, action, entity_type, entity_id, old_value, new_value, description, ip_address)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        uuidv4(),
        req.user ? req.user.id : null,
        req.user ? req.user.username : 'system',
        action,
        entityType,
        entityId,
        oldValue ? JSON.stringify(oldValue) : null,
        newValue ? JSON.stringify(newValue) : null,
        description,
        req.ip || req.connection?.remoteAddress || 'unknown'
      ]
    );
  } catch (err) {
    console.error('Audit log error:', err.message);
  }
}

module.exports = { auditLog };

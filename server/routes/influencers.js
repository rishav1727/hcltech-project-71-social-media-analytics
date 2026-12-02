const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { queryAll, queryOne, runStmt } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// GET /api/influencers
router.get('/', authenticateToken, (req, res) => {
  try {
    const { platform, search, tier } = req.query;
    let sql = 'SELECT * FROM influencers WHERE 1=1';
    const params = [];

    if (platform && platform !== 'All') {
      sql += ' AND platform = ?';
      params.push(platform);
    }

    if (tier && tier !== 'All') {
      sql += ' AND tier = ?';
      params.push(tier);
    }

    if (search) {
      sql += ' AND (name LIKE ? OR username LIKE ? OR category LIKE ?)';
      const term = `%${search}%`;
      params.push(term, term, term);
    }

    sql += ' ORDER BY followers DESC';
    const influencers = queryAll(sql, params);
    res.json({ influencers, total: influencers.length });
  } catch (err) {
    console.error('Fetch influencers error:', err);
    res.status(500).json({ error: 'Failed to fetch influencers' });
  }
});

// POST /api/influencers
router.post('/', authenticateToken, (req, res) => {
  try {
    const { username, name, platform, followers = 1000, avg_engagement_rate = 3.5, tier = 'Micro', category = 'Tech', bio = '' } = req.body;

    if (!username || !name || !platform) {
      return res.status(400).json({ error: 'Username, name, and platform are required' });
    }

    const id = uuidv4();
    runStmt(
      `INSERT INTO influencers (id, username, name, platform, followers, avg_engagement_rate, tier, verified, category, bio)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
      [id, username, name, platform, parseInt(followers), parseFloat(avg_engagement_rate), tier, category, bio]
    );

    res.status(201).json({ message: 'Influencer registered', id });
  } catch (err) {
    console.error('Create influencer error:', err);
    res.status(500).json({ error: 'Failed to register influencer' });
  }
});

module.exports = router;

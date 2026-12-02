const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { queryAll, queryOne, runStmt } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// GET /api/posts
router.get('/', authenticateToken, (req, res) => {
  try {
    const { search, platform, sentiment, sort_by = 'recent', page = 1, limit = 20 } = req.query;

    let sql = 'SELECT * FROM social_posts WHERE 1=1';
    const params = [];

    if (search) {
      sql += ' AND (content LIKE ? OR author_name LIKE ? OR author_username LIKE ? OR hashtags LIKE ?)';
      const term = `%${search}%`;
      params.push(term, term, term, term);
    }

    if (platform && platform !== 'All') {
      sql += ' AND platform = ?';
      params.push(platform);
    }

    if (sentiment && sentiment !== 'All') {
      sql += ' AND sentiment_label = ?';
      params.push(sentiment);
    }

    // Sorting
    switch (sort_by) {
      case 'engagement':
        sql += ' ORDER BY engagement_rate DESC';
        break;
      case 'likes':
        sql += ' ORDER BY likes_count DESC';
        break;
      case 'views':
        sql += ' ORDER BY views_count DESC';
        break;
      case 'recent':
      default:
        sql += ' ORDER BY published_at DESC';
        break;
    }

    const countSql = sql.replace('SELECT *', 'SELECT COUNT(*) as total');
    const totalRow = queryOne(countSql, params);
    const total = totalRow ? totalRow.total : 0;

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.max(1, Math.min(100, parseInt(limit)));
    const offset = (pageNum - 1) * limitNum;

    sql += ` LIMIT ${limitNum} OFFSET ${offset}`;

    const posts = queryAll(sql, params);

    res.json({
      posts,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum)
    });
  } catch (err) {
    console.error('Fetch posts error:', err);
    res.status(500).json({ error: 'Failed to fetch posts' });
  }
});

// GET /api/posts/:id
router.get('/:id', authenticateToken, (req, res) => {
  try {
    const post = queryOne('SELECT * FROM social_posts WHERE id = ? OR post_id = ?', [req.params.id, req.params.id]);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }
    res.json(post);
  } catch (err) {
    console.error('Fetch post error:', err);
    res.status(500).json({ error: 'Failed to fetch post' });
  }
});

// POST /api/posts
router.post('/', authenticateToken, (req, res) => {
  try {
    const {
      platform, author_username, author_name, author_followers = 1000,
      content, media_type = 'text', hashtags = '', likes_count = 0,
      shares_count = 0, comments_count = 0, views_count = 1000
    } = req.body;

    if (!platform || !content) {
      return res.status(400).json({ error: 'Platform and content are required' });
    }

    const likes = parseInt(likes_count) || 0;
    const shares = parseInt(shares_count) || 0;
    const comments = parseInt(comments_count) || 0;
    const views = Math.max(1, parseInt(views_count) || (likes + shares + comments) * 10);
    const er = parseFloat((((likes + shares + comments) / views) * 100).toFixed(2));

    // Simple NLP heuristic for sentiment
    const posWords = ['great', 'amazing', 'love', 'best', 'super', 'awesome', 'breakthrough', 'innovative', 'good', 'fast'];
    const negWords = ['bad', 'worst', 'fail', 'broken', 'slow', 'crash', 'terrible', 'disaster', 'issue', 'scam'];
    const textLower = content.toLowerCase();
    const posScore = posWords.filter(w => textLower.includes(w)).length;
    const negScore = negWords.filter(w => textLower.includes(w)).length;
    let score = (posScore - negScore) * 0.35;
    score = Math.max(-1.0, Math.min(1.0, parseFloat(score.toFixed(2))));
    const label = score > 0.1 ? 'Positive' : (score < -0.1 ? 'Negative' : 'Neutral');

    const id = uuidv4();
    const prefix = platform.substring(0, 2).toUpperCase();
    const postId = `${prefix}-${Math.floor(100000 + Math.random() * 900000)}`;
    const now = new Date().toISOString();

    runStmt(
      `INSERT INTO social_posts
       (id, post_id, platform, author_username, author_name, author_followers, content, media_type, hashtags, likes_count, shares_count, comments_count, views_count, engagement_rate, sentiment_score, sentiment_label, published_at, scraped_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`,
      [
        id, postId, platform, author_username || 'anonymous_user', author_name || 'Anonymous Creator',
        author_followers, content, media_type, hashtags, likes, shares, comments, views, er, score, label, now
      ]
    );

    // Audit log
    runStmt(
      `INSERT INTO activity_logs (id, user_id, username, user_name, action, entity_type, entity_id, description)
       VALUES (?, ?, ?, ?, 'POST_CREATE', 'social_post', ?, ?)`,
      [uuidv4(), req.user.id, req.user.username, req.user.full_name, id, `Added manual post on ${platform} (${postId})`]
    );

    res.status(201).json({
      message: 'Post created successfully',
      post_id: postId,
      id
    });
  } catch (err) {
    console.error('Create post error:', err);
    res.status(500).json({ error: 'Failed to create post' });
  }
});

// DELETE /api/posts/:id
router.delete('/:id', authenticateToken, (req, res) => {
  try {
    const post = queryOne('SELECT post_id, platform FROM social_posts WHERE id = ?', [req.params.id]);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    runStmt('DELETE FROM social_posts WHERE id = ?', [req.params.id]);

    runStmt(
      `INSERT INTO activity_logs (id, user_id, username, user_name, action, entity_type, entity_id, description)
       VALUES (?, ?, ?, ?, 'POST_DELETE', 'social_post', ?, ?)`,
      [uuidv4(), req.user.id, req.user.username, req.user.full_name, req.params.id, `Deleted post ${post.post_id} from ${post.platform}`]
    );

    res.json({ message: 'Post deleted successfully' });
  } catch (err) {
    console.error('Delete post error:', err);
    res.status(500).json({ error: 'Failed to delete post' });
  }
});

module.exports = router;

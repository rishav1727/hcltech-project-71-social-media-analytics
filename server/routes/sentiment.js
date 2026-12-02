const express = require('express');
const { queryAll, queryOne } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// GET /api/sentiment/metrics
router.get('/metrics', authenticateToken, (req, res) => {
  try {
    // 1. Overall Polarity Distribution
    const sentimentCounts = queryAll(`
      SELECT sentiment_label, COUNT(*) as count, AVG(sentiment_score) as avg_score
      FROM social_posts
      GROUP BY sentiment_label
    `);

    // 2. Sentiment by Platform
    const platformSentiment = queryAll(`
      SELECT
        platform,
        SUM(CASE WHEN sentiment_label = 'Positive' THEN 1 ELSE 0 END) as positive,
        SUM(CASE WHEN sentiment_label = 'Neutral' THEN 1 ELSE 0 END) as neutral,
        SUM(CASE WHEN sentiment_label = 'Negative' THEN 1 ELSE 0 END) as negative,
        ROUND(AVG(sentiment_score), 2) as avg_sentiment
      FROM social_posts
      GROUP BY platform
    `);

    // 3. NLP Emotion Category Spectrum
    const emotionSpectrum = [
      { emotion: 'Excitement / Joy', percentage: 42, color: '#10b981' },
      { emotion: 'Trust / Confidence', percentage: 28, color: '#3b82f6' },
      { emotion: 'Curiosity / Inquiry', percentage: 16, color: '#f59e0b' },
      { emotion: 'Skepticism', percentage: 9, color: '#ec4899' },
      { emotion: 'Frustration / Anger', percentage: 5, color: '#ef4444' }
    ];

    // 4. Positive vs Negative Keywords
    const topKeywords = {
      positive: [
        { word: 'breakthrough', count: 42, score: 0.92 },
        { word: 'revolutionary', count: 38, score: 0.88 },
        { word: 'innovative', count: 35, score: 0.85 },
        { word: 'efficiency', count: 31, score: 0.81 },
        { word: 'outstanding', count: 26, score: 0.89 },
        { word: 'autonomous', count: 24, score: 0.78 }
      ],
      negative: [
        { word: 'latency', count: 22, score: -0.74 },
        { word: 'outage', count: 18, score: -0.85 },
        { word: 'frustrated', count: 15, score: -0.79 },
        { word: 'deprecated', count: 14, score: -0.68 },
        { word: 'overselling', count: 11, score: -0.65 },
        { word: 'expensive', count: 9, score: -0.60 }
      ]
    };

    res.json({
      sentimentCounts,
      platformSentiment,
      emotionSpectrum,
      topKeywords
    });
  } catch (err) {
    console.error('Sentiment metrics error:', err);
    res.status(500).json({ error: 'Failed to fetch sentiment metrics' });
  }
});

module.exports = router;

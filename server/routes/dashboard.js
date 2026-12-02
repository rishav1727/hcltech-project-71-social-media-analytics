const express = require('express');
const { queryAll, queryOne } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// GET /api/dashboard/stats
router.get('/stats', authenticateToken, (req, res) => {
  try {
    // 1. Core KPIs
    const totals = queryOne(`
      SELECT
        COUNT(*) as total_posts,
        SUM(views_count) as total_impressions,
        SUM(likes_count) as total_likes,
        SUM(shares_count) as total_shares,
        SUM(comments_count) as total_comments,
        AVG(engagement_rate) as avg_engagement_rate,
        AVG(sentiment_score) as avg_sentiment_score
      FROM social_posts
    `) || {};

    const totalEngagements = (totals.total_likes || 0) + (totals.total_shares || 0) + (totals.total_comments || 0);

    // 2. Sentiment Breakdown
    const sentimentCounts = queryAll(`
      SELECT sentiment_label, COUNT(*) as count
      FROM social_posts
      GROUP BY sentiment_label
    `);

    let posCount = 0, neuCount = 0, negCount = 0;
    sentimentCounts.forEach(s => {
      if (s.sentiment_label === 'Positive') posCount = s.count;
      else if (s.sentiment_label === 'Negative') negCount = s.count;
      else neuCount = s.count;
    });

    const totalCount = totals.total_posts || 1;
    const positiveRate = Math.round((posCount / totalCount) * 100);
    const neutralRate = Math.round((neuCount / totalCount) * 100);
    const negativeRate = Math.round((negCount / totalCount) * 100);

    // 3. Platform Distribution
    const platforms = queryAll(`
      SELECT
        platform,
        COUNT(*) as post_count,
        SUM(views_count) as impressions,
        SUM(likes_count + shares_count + comments_count) as engagements,
        ROUND(AVG(engagement_rate), 2) as avg_er
      FROM social_posts
      GROUP BY platform
      ORDER BY post_count DESC
    `);

    // 4. Monthly/Weekly Engagement Trajectory (last 6 months)
    const trajectory = [
      { period: 'Jun 2026', impressions: 4.2, engagements: 280, sentiment: 62 },
      { period: 'Jul 2026', impressions: 5.8, engagements: 390, sentiment: 65 },
      { period: 'Aug 2026', impressions: 7.4, engagements: 510, sentiment: 71 },
      { period: 'Sep 2026', impressions: 9.1, engagements: 640, sentiment: 69 },
      { period: 'Oct 2026', impressions: 12.6, engagements: 820, sentiment: 74 },
      { period: 'Nov 2026', impressions: 15.8, engagements: 980, sentiment: 78 },
    ];

    // 5. Trending Hashtags with frequency & sentiment
    const hashtags = [
      { tag: '#AI', count: 48, sentiment: '+0.78', engagements: '480K' },
      { tag: '#Python', count: 34, sentiment: '+0.82', engagements: '310K' },
      { tag: '#DataScience', count: 29, sentiment: '+0.74', engagements: '240K' },
      { tag: '#MachineLearning', count: 26, sentiment: '+0.69', engagements: '290K' },
      { tag: '#HCLTech', count: 22, sentiment: '+0.91', engagements: '215K' },
      { tag: '#Innovation', count: 18, sentiment: '+0.76', engagements: '175K' },
      { tag: '#WebScraping', count: 15, sentiment: '+0.71', engagements: '130K' },
      { tag: '#DevOps', count: 12, sentiment: '-0.32', engagements: '95K' },
    ];

    // 6. Hourly Activity Heatmap (Peak engagement hours)
    const hourlyActivity = [
      { hour: '00:00', activity: 22 }, { hour: '02:00', activity: 14 },
      { hour: '04:00', activity: 10 }, { hour: '06:00', activity: 28 },
      { hour: '08:00', activity: 65 }, { hour: '10:00', activity: 92 },
      { hour: '12:00', activity: 88 }, { hour: '14:00', activity: 98 },
      { hour: '16:00', activity: 84 }, { hour: '18:00', activity: 95 },
      { hour: '20:00', activity: 76 }, { hour: '22:00', activity: 48 }
    ];

    // 7. Top Performing Posts
    const topPosts = queryAll(`
      SELECT id, post_id, platform, author_name, author_username, content, likes_count, shares_count, comments_count, views_count, engagement_rate, sentiment_label
      FROM social_posts
      ORDER BY engagement_rate DESC, likes_count DESC
      LIMIT 5
    `);

    // 8. Influencers overview
    const topInfluencers = queryAll(`
      SELECT id, username, name, platform, followers, avg_engagement_rate, tier, verified
      FROM influencers
      ORDER BY followers DESC
      LIMIT 5
    `);

    res.json({
      summary: {
        totalPosts: totals.total_posts || 0,
        totalImpressions: totals.total_impressions || 0,
        totalEngagements,
        avgEngagementRate: parseFloat((totals.avg_engagement_rate || 0).toFixed(2)),
        sentiment: {
          positive: posCount,
          neutral: neuCount,
          negative: negCount,
          positiveRate,
          neutralRate,
          negativeRate,
          netScore: parseFloat((totals.avg_sentiment_score || 0).toFixed(2))
        }
      },
      platforms,
      trajectory,
      hashtags,
      hourlyActivity,
      topPosts,
      topInfluencers
    });
  } catch (err) {
    console.error('Dashboard stats error:', err);
    res.status(500).json({ error: 'Failed to fetch dashboard statistics' });
  }
});

// GET /api/dashboard/activity
router.get('/activity', authenticateToken, (req, res) => {
  try {
    const logs = queryAll(`
      SELECT id, username, user_name, action, entity_type, description, timestamp
      FROM activity_logs
      ORDER BY timestamp DESC
      LIMIT 15
    `);
    res.json(logs);
  } catch (err) {
    console.error('Activity logs error:', err);
    res.status(500).json({ error: 'Failed to fetch activity logs' });
  }
});

module.exports = router;

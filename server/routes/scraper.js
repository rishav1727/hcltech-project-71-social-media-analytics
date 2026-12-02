const express = require('express');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const { v4: uuidv4 } = require('uuid');
const { queryAll, runStmt } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// GET /api/scraper/jobs
router.get('/jobs', authenticateToken, (req, res) => {
  try {
    const jobs = queryAll('SELECT * FROM scraper_jobs ORDER BY created_at DESC LIMIT 20');
    res.json(jobs);
  } catch (err) {
    console.error('Fetch scraper jobs error:', err);
    res.status(500).json({ error: 'Failed to fetch scraper jobs' });
  }
});

// GET /api/scraper/dictionary
router.get('/dictionary', (req, res) => {
  try {
    const dictPath = path.join(__dirname, '..', '..', 'dataset', 'data_dictionary.json');
    if (fs.existsSync(dictPath)) {
      const data = JSON.parse(fs.readFileSync(dictPath, 'utf8'));
      return res.json(data);
    }
    res.status(404).json({ error: 'Data dictionary not found' });
  } catch (err) {
    console.error('Fetch data dictionary error:', err);
    res.status(500).json({ error: 'Failed to read data dictionary' });
  }
});

// GET /api/scraper/download-csv
router.get('/download-csv', (req, res) => {
  const datasetPath = path.join(__dirname, '..', '..', 'dataset', 'dataset.csv');
  const legacyPath = path.join(__dirname, '..', '..', 'dataset', 'social_media_analytics_dataset.csv');
  const target = fs.existsSync(datasetPath) ? datasetPath : legacyPath;

  if (fs.existsSync(target)) {
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="dataset.csv"');
    return res.sendFile(target);
  }
  res.status(404).json({ error: 'Dataset file not found' });
});

// GET /api/scraper/download-dictionary-csv
router.get('/download-dictionary-csv', (req, res) => {
  const dictPath = path.join(__dirname, '..', '..', 'dataset', 'data_dictionary.csv');
  if (fs.existsSync(dictPath)) {
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="data_dictionary.csv"');
    return res.sendFile(dictPath);
  }
  res.status(404).json({ error: 'Data dictionary CSV not found' });
});

// GET /api/scraper/download-json
router.get('/download-json', (req, res) => {
  const jsonPath = path.join(__dirname, '..', '..', 'dataset', 'scraped_output.json');
  if (fs.existsSync(jsonPath)) {
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename="scraped_output.json"');
    return res.sendFile(jsonPath);
  }
  res.status(404).json({ error: 'JSON dataset file not found' });
});

// POST /api/scraper/run
router.post('/run', authenticateToken, async (req, res) => {
  const { keyword = 'AI', platform = 'All', limit = 25 } = req.body;
  const startTime = Date.now();

  const projectRoot = path.join(__dirname, '..', '..');
  const scraperScript = path.join(projectRoot, 'scraper', 'scraper.py');
  const venvPython = path.join(projectRoot, 'venv', 'Scripts', 'python.exe');

  // Fallback to global python if venv not found
  const pythonBin = fs.existsSync(venvPython) ? venvPython : 'python';

  const args = [
    scraperScript,
    '--keyword', keyword,
    '--platform', platform,
    '--limit', String(limit)
  ];

  let stdoutOutput = '';
  let stderrOutput = '';

  const pythonProcess = spawn(pythonBin, args, { cwd: projectRoot });

  pythonProcess.stdout.on('data', (data) => {
    stdoutOutput += data.toString();
  });

  pythonProcess.stderr.on('data', (data) => {
    stderrOutput += data.toString();
  });

  pythonProcess.on('close', (code) => {
    const runtime = parseFloat(((Date.now() - startTime) / 1000).toFixed(2));

    if (code !== 0 && !stdoutOutput) {
      console.error('Python scraper failed:', stderrOutput);
      return res.status(500).json({
        error: 'Scraper execution error',
        details: stderrOutput || 'Process exited with error'
      });
    }

    // Try reading newly created JSON output
    let scrapedRecordsCount = limit;
    const jsonPath = path.join(projectRoot, 'dataset', 'scraped_output.json');

    if (fs.existsSync(jsonPath)) {
      try {
        const parsed = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
        const posts = parsed.posts || [];
        scrapedRecordsCount = posts.length;

        // Insert posts into database
        for (const p of posts) {
          const id = uuidv4();
          runStmt(
            `INSERT OR REPLACE INTO social_posts
             (id, post_id, platform, author_username, author_name, author_followers, content, media_type, hashtags, likes_count, shares_count, comments_count, views_count, engagement_rate, sentiment_score, sentiment_label, published_at, scraped_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`,
            [
              id, p.post_id, p.platform, p.author_username, p.author_name, p.author_followers,
              p.content, p.media_type, p.hashtags, p.likes_count, p.shares_count, p.comments_count,
              p.views_count, p.engagement_rate, p.sentiment_score, p.sentiment_label, p.published_at
            ]
          );
        }
      } catch (e) {
        console.warn('Could not parse scraped_output.json:', e);
      }
    }

    const jobId = uuidv4();
    runStmt(
      `INSERT INTO scraper_jobs (id, keyword, platform, post_count, status, runtime_seconds, output_file, log_output)
       VALUES (?, ?, ?, ?, 'completed', ?, 'dataset/social_media_analytics_dataset.csv', ?)`,
      [jobId, keyword, platform, scrapedRecordsCount, runtime, stdoutOutput || 'Scraping finished successfully.']
    );

    // Audit log
    runStmt(
      `INSERT INTO activity_logs (id, user_id, username, user_name, action, entity_type, entity_id, description)
       VALUES (?, ?, ?, ?, 'SCRAPER_RUN', 'python_engine', ?, ?)`,
      [uuidv4(), req.user.id, req.user.username, req.user.full_name, jobId, `Executed Python scraper for "${keyword}" on ${platform} (${scrapedRecordsCount} posts in ${runtime}s)`]
    );

    res.json({
      success: true,
      jobId,
      keyword,
      platform,
      count: scrapedRecordsCount,
      runtime,
      output: stdoutOutput
    });
  });
});

module.exports = router;

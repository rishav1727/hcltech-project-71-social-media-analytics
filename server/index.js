const express = require('express');
const cors = require('cors');
const path = require('path');
const { initializeDatabase } = require('./config/database');

const authRoutes = require('./routes/auth');
const dashboardRoutes = require('./routes/dashboard');
const postsRoutes = require('./routes/posts');
const scraperRoutes = require('./routes/scraper');
const sentimentRoutes = require('./routes/sentiment');
const influencersRoutes = require('./routes/influencers');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true }));

// Serve static frontend
app.use(express.static(path.join(__dirname, '..', 'public')));

// Serve raw dataset folder statically
app.use('/dataset', express.static(path.join(__dirname, '..', 'dataset')));
app.use('/deliverables', express.static(path.join(__dirname, '..', 'deliverables')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/posts', postsRoutes);
app.use('/api/scraper', scraperRoutes);
app.use('/api/sentiment', sentimentRoutes);
app.use('/api/influencers', influencersRoutes);

// SPA fallback for HTML5 history API
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

// Global error handling
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({ error: 'Internal server error', details: err.message });
});

// Start server
async function start() {
  try {
    await initializeDatabase();
    app.listen(PORT, () => {
      console.log(`
╔═══════════════════════════════════════════════════════════════╗
║                                                               ║
║  📊  06_Social_Media_Analytics_Dashboard_with_Python_Scrap   ║
║      Real-time Multi-Platform Scraping & Sentiment Engine     ║
║                                                               ║
║  🌐  Web App : http://localhost:${PORT}                         ║
║  📡  API Base: http://localhost:${PORT}/api                     ║
║  📖  Dataset : http://localhost:${PORT}/dataset                 ║
║                                                               ║
╚═══════════════════════════════════════════════════════════════╝
      `);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();

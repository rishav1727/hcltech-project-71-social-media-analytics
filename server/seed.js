const { getDatabase, initializeDatabase, saveDatabase, queryOne, runStmt } = require('./config/database');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

async function seed() {
  await initializeDatabase();
  const db = await getDatabase();

  console.log('🌱 Seeding Social Media Analytics Database...');

  // Check if already seeded
  const postCount = queryOne('SELECT COUNT(*) as count FROM social_posts');
  if (postCount && postCount.count > 0) {
    console.log('⚠️  Database already contains social media records. Re-seeding...');
    db.run('DELETE FROM social_posts');
    db.run('DELETE FROM scraper_jobs');
    db.run('DELETE FROM influencers');
    db.run('DELETE FROM users');
    db.run('DELETE FROM activity_logs');
  }

  // ─── 1. USERS ───────────────────────────────────
  const users = [
    { id: uuidv4(), username: 'admin', email: 'admin@socialpulse.ai', password: 'Admin@123', full_name: 'Dr. Evelyn Vance', role: 'admin', department: 'Data Science & NLP Group' },
    { id: uuidv4(), username: 'analyst', email: 'analyst@socialpulse.ai', password: 'Analyst@123', full_name: 'Alex Rivera', role: 'analyst', department: 'Digital Intelligence' },
    { id: uuidv4(), username: 'researcher', email: 'research@socialpulse.ai', password: 'Research@123', full_name: 'Priya Sharma', role: 'researcher', department: 'Computational Linguistics' },
    { id: uuidv4(), username: 'viewer', email: 'demo@socialpulse.ai', password: 'Viewer@123', full_name: 'Guest Observer', role: 'viewer', department: 'Marketing Operations' },
  ];

  for (const user of users) {
    const hash = await bcrypt.hash(user.password, 10);
    runStmt(
      'INSERT INTO users (id, username, email, password_hash, full_name, role, department) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [user.id, user.username, user.email, hash, user.full_name, user.role, user.department]
    );
  }
  console.log(`  ✅ Created ${users.length} users`);

  // ─── 2. INFLUENCERS ─────────────────────────────
  const influencers = [
    { id: uuidv4(), username: 'tech_insider', name: 'Tech Insider Global', platform: 'Twitter', followers: 420000, avg_engagement_rate: 6.8, tier: 'Mega', verified: 1, category: 'AI & Enterprise Tech', bio: 'Covering emerging AI, robotics, and transformative technology breakthroughs.' },
    { id: uuidv4(), username: 'TechReviewDaily', name: 'Tech Review Daily HD', platform: 'YouTube', followers: 1250000, avg_engagement_rate: 7.4, tier: 'Mega', verified: 1, category: 'Hardware & AI Benchmarks', bio: 'In-depth reviews and multi-modal AI hardware stress tests.' },
    { id: uuidv4(), username: 'ai.creators', name: 'AI Creators Studio', platform: 'Instagram', followers: 340000, avg_engagement_rate: 5.9, tier: 'Macro', verified: 1, category: 'Generative AI & Design', bio: 'Curating the cleanest AI workflows, prompt design, and visual models.' },
    { id: uuidv4(), username: 'hcl_tech', name: 'HCLTech Enterprise', platform: 'LinkedIn', followers: 2900000, avg_engagement_rate: 4.8, tier: 'Mega', verified: 1, category: 'IT Services & Cloud', bio: 'Supercharging progress through innovation, enterprise cloud, and agentic AI.' },
    { id: uuidv4(), username: 'u_data_wizard', name: 'Data Wizard (r/MachineLearning)', platform: 'Reddit', followers: 120000, avg_engagement_rate: 8.2, tier: 'Macro', verified: 0, category: 'Data Science & Research', bio: 'Deep-dive paper breakdowns and statistical ML architecture discussions.' },
    { id: uuidv4(), username: 'code_aesthetic', name: 'Code & Aesthetic', platform: 'Instagram', followers: 210000, avg_engagement_rate: 6.2, tier: 'Macro', verified: 1, category: 'Software Engineering', bio: 'Clean architecture, Python engineering, and modern dev setups.' },
    { id: uuidv4(), username: 'cloud_native', name: 'Cloud Native Weekly', platform: 'Twitter', followers: 78000, avg_engagement_rate: 5.1, tier: 'Micro', verified: 1, category: 'DevOps & Kubernetes', bio: 'Everything cloud-native, microservices, and distributed pipelines.' },
    { id: uuidv4(), username: 'NextGenAI', name: 'NextGen AI Lab', platform: 'YouTube', followers: 640000, avg_engagement_rate: 6.9, tier: 'Macro', verified: 1, category: 'Autonomous Agents', bio: 'Building and benchmarking next-gen multi-agent collaborative networks.' },
  ];

  for (const inf of influencers) {
    runStmt(
      'INSERT INTO influencers (id, username, name, platform, followers, avg_engagement_rate, tier, verified, category, bio) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [inf.id, inf.username, inf.name, inf.platform, inf.followers, inf.avg_engagement_rate, inf.tier, inf.verified, inf.category, inf.bio]
    );
  }
  console.log(`  ✅ Created ${influencers.length} influencers`);

  // ─── 3. SOCIAL MEDIA POSTS ──────────────────────
  const samplePosts = [
    // Twitter / X
    {
      platform: 'Twitter',
      author_username: 'tech_insider',
      author_name: 'Tech Insider Global',
      author_followers: 420000,
      content: 'Breakthrough announcement: Multi-agent autonomous frameworks are showing 4.2x efficiency in real-time pipeline automation. The benchmark improvements are genuinely revolutionary! #AI #Tech #Innovation',
      media_type: 'video',
      hashtags: '#AI, #Tech, #Innovation',
      likes_count: 14200,
      shares_count: 3840,
      comments_count: 942,
      views_count: 320500,
      sentiment_score: 0.88,
      sentiment_label: 'Positive',
      published_at: '2026-11-01T14:22:00Z'
    },
    {
      platform: 'Twitter',
      author_username: 'ai_frontier',
      author_name: 'AI Frontier Research',
      author_followers: 185000,
      content: 'Comparing open-weights local models vs commercial cloud APIs. Latency is outstanding on dedicated GPUs, but cost is where open architectures dominate. Full benchmark report live now! #AI #Python #DataScience',
      media_type: 'carousel',
      hashtags: '#AI, #Python, #DataScience',
      likes_count: 8920,
      shares_count: 1950,
      comments_count: 610,
      views_count: 184000,
      sentiment_score: 0.72,
      sentiment_label: 'Positive',
      published_at: '2026-11-01T11:45:00Z'
    },
    {
      platform: 'Twitter',
      author_username: 'cloud_native',
      author_name: 'Cloud Native Daily',
      author_followers: 78000,
      content: 'Major outage report: Several cloud provider regions experienced high latency and 504 gateway timeouts for 42 minutes today. Impacted multiple streaming analytics pipelines. #Cloud #DevOps #Outage',
      media_type: 'text',
      hashtags: '#Cloud, #DevOps, #Outage',
      likes_count: 1450,
      shares_count: 820,
      comments_count: 310,
      views_count: 62000,
      sentiment_score: -0.68,
      sentiment_label: 'Negative',
      published_at: '2026-10-31T18:10:00Z'
    },
    {
      platform: 'Twitter',
      author_username: 'dev_community',
      author_name: 'Dev Community Hub',
      author_followers: 92000,
      content: 'Which Python web framework are you utilizing for your high-throughput analytics microservices in 2026? FastAPI vs Django Ninja vs Express Node backends? Drop your setup below! #Python #WebDev #DataEngineering',
      media_type: 'poll',
      hashtags: '#Python, #WebDev, #DataEngineering',
      likes_count: 3410,
      shares_count: 480,
      comments_count: 1240,
      views_count: 88500,
      sentiment_score: 0.15,
      sentiment_label: 'Neutral',
      published_at: '2026-10-31T09:30:00Z'
    },
    {
      platform: 'Twitter',
      author_username: 'data_geek',
      author_name: 'Data Science Weekly',
      author_followers: 310000,
      content: 'Tutorial release: Building automated Python scrapers with sentiment polarity classification and Chart.js dashboards. Step-by-step repository linked in thread! #DataScience #Python #NLP',
      media_type: 'thread',
      hashtags: '#DataScience, #Python, #NLP',
      likes_count: 11200,
      shares_count: 2890,
      comments_count: 420,
      views_count: 245000,
      sentiment_score: 0.81,
      sentiment_label: 'Positive',
      published_at: '2026-10-30T16:15:00Z'
    },

    // YouTube
    {
      platform: 'YouTube',
      author_username: 'TechReviewDaily',
      author_name: 'Tech Review Daily HD',
      author_followers: 1250000,
      content: 'The Ultimate Social Media Analytics & Python Web Scraping Masterclass! In this 45-minute breakdown, we scrape live feeds, parse DOM with BeautifulSoup, run VADER sentiment, and visualize with Chart.js. #Python #Scraping #Analytics',
      media_type: 'video',
      hashtags: '#Python, #Scraping, #Analytics',
      likes_count: 48500,
      shares_count: 7600,
      comments_count: 3420,
      views_count: 890000,
      sentiment_score: 0.91,
      sentiment_label: 'Positive',
      published_at: '2026-10-29T12:00:00Z'
    },
    {
      platform: 'YouTube',
      author_username: 'NextGenAI',
      author_name: 'NextGen AI Lab',
      author_followers: 640000,
      content: 'Why most Enterprise AI pilots fail in production: Overhyped benchmarks, fragile APIs, and lack of real ground truth evaluation. Here is what we learned from auditing 50 companies. #ArtificialIntelligence #TechCritique',
      media_type: 'video',
      hashtags: '#ArtificialIntelligence, #TechCritique',
      likes_count: 22100,
      shares_count: 4300,
      comments_count: 2150,
      views_count: 410000,
      sentiment_score: -0.42,
      sentiment_label: 'Negative',
      published_at: '2026-10-28T14:30:00Z'
    },
    {
      platform: 'YouTube',
      author_username: 'CodeWithPython',
      author_name: 'Code With Python Official',
      author_followers: 890000,
      content: 'Complete Guide: Extracting Structured JSON from Dynamic Single-Page Apps using Python and Headless Browsers. Clean code and rate-limiting safeguards included. #Python #Tutorial #WebScraping',
      media_type: 'video',
      hashtags: '#Python, #Tutorial, #WebScraping',
      likes_count: 36400,
      shares_count: 5120,
      comments_count: 1890,
      views_count: 670000,
      sentiment_score: 0.85,
      sentiment_label: 'Positive',
      published_at: '2026-10-27T10:00:00Z'
    },

    // Reddit
    {
      platform: 'Reddit',
      author_username: 'u_data_wizard',
      author_name: 'Reddit r/MachineLearning',
      author_followers: 120000,
      content: '[R] We open-sourced our real-time social sentiment extraction framework. Achieves 94.6% accuracy on Twitter/Reddit sarcasm and negations using distilled transformer heads. Benchmark notebook in comments! #MachineLearning #NLP',
      media_type: 'text',
      hashtags: '#MachineLearning, #NLP',
      likes_count: 5420,
      shares_count: 1240,
      comments_count: 840,
      views_count: 98000,
      sentiment_score: 0.79,
      sentiment_label: 'Positive',
      published_at: '2026-11-01T08:15:00Z'
    },
    {
      platform: 'Reddit',
      author_username: 'u_future_tech',
      author_name: 'Reddit r/artificial',
      author_followers: 88000,
      content: 'Is anyone else frustrated by social media API pricing changes? It feels like individual researchers and independent data analysts are completely priced out of academic data collection. #OpenData #Research #API',
      media_type: 'text',
      hashtags: '#OpenData, #Research, #API',
      likes_count: 4180,
      shares_count: 620,
      comments_count: 790,
      views_count: 75000,
      sentiment_score: -0.65,
      sentiment_label: 'Negative',
      published_at: '2026-10-31T20:40:00Z'
    },
    {
      platform: 'Reddit',
      author_username: 'u_open_dev',
      author_name: 'Reddit r/programming',
      author_followers: 154000,
      content: 'Weekly Discussion: Best practices for parsing unstructured social media feeds into normalized SQL schemas. Handling emojis, truncated text, and multi-lingual content efficiently. #Programming #Database #SQL',
      media_type: 'text',
      hashtags: '#Programming, #Database, #SQL',
      likes_count: 2890,
      shares_count: 310,
      comments_count: 630,
      views_count: 64000,
      sentiment_score: 0.08,
      sentiment_label: 'Neutral',
      published_at: '2026-10-30T11:20:00Z'
    },

    // Instagram
    {
      platform: 'Instagram',
      author_username: 'ai.creators',
      author_name: 'AI Creators Studio',
      author_followers: 340000,
      content: 'The aesthetic of clean data analytics: 5 dashboard layouts that transform raw telemetry into high-impact decision intelligence. Swipe through for design inspiration! ✨📊 #DataDesign #UIUX #Dashboard #Analytics',
      media_type: 'carousel',
      hashtags: '#DataDesign, #UIUX, #Dashboard, #Analytics',
      likes_count: 18400,
      shares_count: 3200,
      comments_count: 512,
      views_count: 290000,
      sentiment_score: 0.86,
      sentiment_label: 'Positive',
      published_at: '2026-11-01T15:00:00Z'
    },
    {
      platform: 'Instagram',
      author_username: 'tech.trends.daily',
      author_name: 'Tech Trends Today',
      author_followers: 520000,
      content: 'Infographic: How social media algorithms rank content in 2026. Watch time, save-to-share ratio, and early engagement velocity are the top 3 ranking factors! Save this for your next campaign! 📱⚡ #TechTrends #SocialMediaMarketing',
      media_type: 'image',
      hashtags: '#TechTrends, #SocialMediaMarketing',
      likes_count: 24600,
      shares_count: 5800,
      comments_count: 890,
      views_count: 430000,
      sentiment_score: 0.74,
      sentiment_label: 'Positive',
      published_at: '2026-10-31T17:30:00Z'
    },
    {
      platform: 'Instagram',
      author_username: 'code_aesthetic',
      author_name: 'Code & Aesthetic',
      author_followers: 210000,
      content: 'Desk setup for late-night data scraping and sentiment analysis visualization. Python scripts running, Chart.js refreshing in real time. Coffee counter: 3 ☕ #DevLife #Setup #Python #Coding',
      media_type: 'image',
      hashtags: '#DevLife, #Setup, #Python, #Coding',
      likes_count: 12900,
      shares_count: 1400,
      comments_count: 380,
      views_count: 195000,
      sentiment_score: 0.60,
      sentiment_label: 'Positive',
      published_at: '2026-10-30T21:10:00Z'
    },

    // LinkedIn
    {
      platform: 'LinkedIn',
      author_username: 'hcl_tech',
      author_name: 'HCLTech Enterprise',
      author_followers: 2900000,
      content: 'Thrilled to share how our Enterprise AI and Analytics engineering teams leveraged automated Python data extraction and intelligent sentiment mining to accelerate customer intelligence by 300%. Supercharging progress together! #HCLTech #Innovation #Analytics #EnterpriseAI',
      media_type: 'image',
      hashtags: '#HCLTech, #Innovation, #Analytics, #EnterpriseAI',
      likes_count: 16800,
      shares_count: 2450,
      comments_count: 480,
      views_count: 385000,
      sentiment_score: 0.94,
      sentiment_label: 'Positive',
      published_at: '2026-11-01T09:00:00Z'
    },
    {
      platform: 'LinkedIn',
      author_username: 'enterprise_ai',
      author_name: 'Enterprise AI Solutions',
      author_followers: 340000,
      content: 'In 2026, social listening is no longer just tracking brand mentions—it is predictive market sensing. Organizations combining real-time web scraping with natural language emotion modeling detect customer churn 60 days before quarterly reports. #ExecutiveInsights #DataStrategy',
      media_type: 'article',
      hashtags: '#ExecutiveInsights, #DataStrategy',
      likes_count: 7850,
      shares_count: 1420,
      comments_count: 360,
      views_count: 172000,
      sentiment_score: 0.68,
      sentiment_label: 'Positive',
      published_at: '2026-10-31T13:40:00Z'
    },
    {
      platform: 'LinkedIn',
      author_username: 'digital_trans',
      author_name: 'Digital Transformation Insights',
      author_followers: 190000,
      content: 'Why data quality matters more than model size: Garbage in, garbage out remains undefeated. If your web scraping pipeline captures noisy, truncated, or mislabeled social records, even the largest language model will produce misleading analytics. #DataEngineering #QualityFirst',
      media_type: 'text',
      hashtags: '#DataEngineering, #QualityFirst',
      likes_count: 4920,
      shares_count: 890,
      comments_count: 245,
      views_count: 115000,
      sentiment_score: -0.18,
      sentiment_label: 'Negative',
      published_at: '2026-10-30T10:15:00Z'
    },
  ];

  // Insert base curated posts
  for (const p of samplePosts) {
    const er = parseFloat((((p.likes_count + p.shares_count + p.comments_count) / p.views_count) * 100).toFixed(2));
    const prefix = p.platform.substring(0, 2).toUpperCase();
    const postId = `${prefix}-${Math.floor(100000 + Math.random() * 900000)}`;

    runStmt(
      `INSERT INTO social_posts
       (id, post_id, platform, author_username, author_name, author_followers, content, media_type, hashtags, likes_count, shares_count, comments_count, views_count, engagement_rate, sentiment_score, sentiment_label, published_at, scraped_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`,
      [
        uuidv4(), postId, p.platform, p.author_username, p.author_name, p.author_followers,
        p.content, p.media_type, p.hashtags, p.likes_count, p.shares_count, p.comments_count,
        p.views_count, er, p.sentiment_score, p.sentiment_label, p.published_at
      ]
    );
  }

  // Generate 40 additional realistic simulated posts across the last 30 days
  const extraKeywords = ['AI', 'Python', 'MachineLearning', 'DataAnalytics', 'HCL', 'CloudComputing', 'Innovation', 'NLP'];
  const platforms = ['Twitter', 'Reddit', 'YouTube', 'Instagram', 'LinkedIn'];
  const mediaTypes = ['text', 'image', 'video', 'carousel'];

  for (let i = 1; i <= 40; i++) {
    const platform = platforms[i % platforms.length];
    const kw = extraKeywords[i % extraKeywords.length];
    const inf = influencers[i % influencers.length];
    const views = Math.floor(15000 + Math.random() * 250000);
    const er = parseFloat((2.5 + Math.random() * 6.5).toFixed(2));
    const totalInteractions = Math.floor(views * (er / 100));
    const likes = Math.floor(totalInteractions * 0.72);
    const shares = Math.floor(totalInteractions * 0.18);
    const comments = Math.max(1, totalInteractions - likes - shares);

    const isPositive = Math.random() > 0.35;
    const isNegative = !isPositive && Math.random() > 0.5;
    const score = isPositive
      ? parseFloat((0.2 + Math.random() * 0.75).toFixed(2))
      : (isNegative ? parseFloat((-0.2 - Math.random() * 0.65).toFixed(2)) : 0.04);
    const label = score > 0.1 ? 'Positive' : (score < -0.1 ? 'Negative' : 'Neutral');

    const dayOffset = Math.floor(Math.random() * 28);
    const pubDate = new Date(Date.now() - dayOffset * 86400000).toISOString();
    const prefix = platform.substring(0, 2).toUpperCase();
    const postId = `${prefix}-${Math.floor(100000 + Math.random() * 900000)}`;

    const textVariants = [
      `Deep analysis into ${kw} performance benchmarks. Key takeaway: architectural modularity beats monolithic complexity every single time. #${kw} #Analytics`,
      `Just finished our automated Python scraping pipeline for ${kw} telemetry. Processing 100k events/sec with zero drops! #${kw} #DataEngineering`,
      `Critical issue observed with recent ${kw} production update. Memory leak identified in the worker threads. Rollback advised. #${kw} #DevOps`,
      `How our analytics dashboard leverages Chart.js and Python to track sentiment shifts across global social media feeds. #${kw} #Python #Dashboards`,
      `New research whitepaper on ${kw} and autonomous intelligence released today. Must-read for technical leaders! #${kw} #Research`
    ];

    const content = textVariants[i % textVariants.length];

    runStmt(
      `INSERT INTO social_posts
       (id, post_id, platform, author_username, author_name, author_followers, content, media_type, hashtags, likes_count, shares_count, comments_count, views_count, engagement_rate, sentiment_score, sentiment_label, published_at, scraped_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`,
      [
        uuidv4(), postId, platform, inf.username, inf.name, inf.followers,
        content, mediaTypes[i % mediaTypes.length], `#${kw}, #Tech`,
        likes, shares, comments, views, er, score, label, pubDate
      ]
    );
  }
  console.log(`  ✅ Inserted ${samplePosts.length + 40} social media records`);

  // ─── 4. SCRAPER JOBS HISTORY ────────────────────
  const jobs = [
    { id: uuidv4(), keyword: 'AI', platform: 'All', post_count: 50, status: 'completed', runtime_seconds: 1.42, output_file: 'dataset/social_media_analytics_dataset.csv', log_output: 'Successfully extracted 50 posts across Twitter, Reddit, YouTube, Instagram, LinkedIn. Output saved to dataset/social_media_analytics_dataset.csv.' },
    { id: uuidv4(), keyword: 'Python', platform: 'Twitter', post_count: 25, status: 'completed', runtime_seconds: 0.88, output_file: 'dataset/scraped_output.json', log_output: 'Extracted 25 Twitter posts matching #Python with sentiment polarity scores.' },
    { id: uuidv4(), keyword: 'HCL', platform: 'LinkedIn', post_count: 30, status: 'completed', runtime_seconds: 1.05, output_file: 'dataset/social_media_analytics_dataset.csv', log_output: 'LinkedIn enterprise mention scraping completed. Average ER: 5.4%.' },
    { id: uuidv4(), keyword: 'DataScience', platform: 'Reddit', post_count: 40, status: 'completed', runtime_seconds: 1.18, output_file: 'dataset/social_media_analytics_dataset.csv', log_output: 'Subreddit parsing completed for r/MachineLearning and r/DataScience.' },
  ];

  for (const j of jobs) {
    runStmt(
      'INSERT INTO scraper_jobs (id, keyword, platform, post_count, status, runtime_seconds, output_file, log_output) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [j.id, j.keyword, j.platform, j.post_count, j.status, j.runtime_seconds, j.output_file, j.log_output]
    );
  }
  console.log(`  ✅ Created ${jobs.length} scraper execution logs`);

  // ─── 5. ACTIVITY LOGS ───────────────────────────
  const logs = [
    { id: uuidv4(), username: 'admin', user_name: 'Dr. Evelyn Vance', action: 'SCRAPE_EXECUTE', entity_type: 'PYTHON_SCRAPER', description: 'Executed Python scraper for keyword "#AI" across All platforms (50 posts)' },
    { id: uuidv4(), username: 'analyst', user_name: 'Alex Rivera', action: 'REPORT_EXPORT', entity_type: 'DATASET', description: 'Exported social_media_analytics_dataset.csv with 57 records' },
    { id: uuidv4(), username: 'admin', user_name: 'Dr. Evelyn Vance', action: 'SENTIMENT_ANALYSIS', entity_type: 'NLP_PIPELINE', description: 'Re-indexed sentiment polarity scores; positive sentiment at +68.4%' },
    { id: uuidv4(), username: 'researcher', user_name: 'Priya Sharma', action: 'INFLUENCER_AUDIT', entity_type: 'CREATOR_TRACKER', description: 'Updated follower metrics for TechReviewDaily and HCLTech Enterprise' },
  ];

  for (const l of logs) {
    runStmt(
      'INSERT INTO activity_logs (id, username, user_name, action, entity_type, description) VALUES (?, ?, ?, ?, ?, ?)',
      [l.id, l.username, l.user_name, l.action, l.entity_type, l.description]
    );
  }
  console.log(`  ✅ Created ${logs.length} audit logs`);

  saveDatabase();
  console.log('\n🎉 Social Media Analytics Database seeded successfully!\n');
  console.log('📋 Default Credentials:');
  console.log('   Admin:      admin / Admin@123');
  console.log('   Analyst:    analyst / Analyst@123');
  console.log('   Researcher: researcher / Research@123');
  console.log('   Viewer:     viewer / Viewer@123\n');
}

if (require.main === module) {
  seed()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seeding failed:', err);
      process.exit(1);
    });
}

module.exports = { seed };

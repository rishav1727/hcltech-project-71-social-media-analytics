# 06_Social_Media_Analytics_Dashboard_with_Python_Scrap

**GitHub Repository:** https://github.com/rishav1727/hcltech-project-71-social-media-analytics

A modern, full-stack **Social Media Analytics Platform** featuring automated **Python Web Scraping**, **NLP Sentiment & Emotion Analysis**, interactive **Chart.js Visualizations**, and standardized **Dataset Export** with a complete **Data Dictionary**.

---

## 📌 Project Architecture

```
06_Social_Media_Analytics_Dashboard_with_Python_Scrap/
├── dataset/                               # Project Datasets & Formal Schema
│   ├── social_media_analytics_dataset.csv # Primary CSV dataset
│   ├── data_dictionary.md                 # Formal Data Dictionary specification
│   ├── data_dictionary.json               # Schema metadata for in-app viewer
│   └── scraped_output.json                # Latest scraped JSON payload
├── scraper/                               # Python Web Scraping & NLP Engine
│   ├── scraper.py                         # Multi-platform scraper & sentiment scorer
│   ├── requirements.txt                   # Python dependencies (BeautifulSoup4, Pandas, Requests)
│   └── README.md                          # Scraper CLI documentation
├── server/                                # Node.js / Express REST Backend
│   ├── config/database.js                 # SQLite database initialization & query helpers
│   ├── middleware/auth.js                 # JWT Authentication & role RBAC
│   ├── routes/                            # Modular API endpoints
│   │   ├── auth.js                        # User authentication & registration
│   │   ├── dashboard.js                   # Aggregated metrics & chart telemetry
│   │   ├── posts.js                       # Social media content CRUD & multi-filtering
│   │   ├── scraper.js                     # Python scraper subprocess execution & exports
│   │   ├── sentiment.js                   # NLP emotion radar & keyword polarity
│   │   └── influencers.js                 # Creator directory & follower metrics
│   ├── index.js                           # Express server entry point
│   └── seed.js                            # Database seeder with realistic social media records
├── public/                                # Interactive Web Dashboard Frontend
│   ├── index.html                         # SPA application shell & navigation
│   ├── css/                               # Stylesheets
│   │   ├── styles.css                     # Dark stealth UI styling
│   │   └── charts-addon.css               # Social badges, terminal, and grid styles
│   └── js/                                # Frontend JavaScript modules
│       ├── utils.js                       # Badges, number formatters, toasts, modals
│       ├── api.js                         # REST API client
│       ├── dashboard.js                   # Live KPI cards, 6 interactive Chart.js graphs
│       ├── scraper.js                     # Scraper Control Center & terminal console
│       ├── posts.js                       # Content feed, multi-filter table & viewer
│       ├── sentiment.js                   # NLP emotion radar & semantic driver tables
│       ├── influencers.js                 # Creator leaderboard & influencer directory
│       ├── dictionary.js                  # Data Dictionary & Dataset viewer (LMS requirement)
│       └── app.js                         # Hash routing & session manager
├── package.json                           # Node.js project configuration
└── requirements.txt                       # Python dependencies
```

---

## 🚀 Key Features

### 1. ⚡ Python Web Scraping Engine (`scraper/scraper.py`)
- Extracts posts, creator handles, follower counts, view impressions, likes, shares, and comments across **Twitter/X, Reddit, YouTube, Instagram, and LinkedIn**.
- Dynamically calculates **Engagement Rate**:
  $$\text{Engagement Rate (\%)} = \frac{\text{Likes} + \text{Shares} + \text{Comments}}{\text{Views}} \times 100$$
- Built-in **Natural Language Sentiment Classifier**:
  - Positive ($> +0.10$)
  - Neutral ($-0.10$ to $+0.10$)
  - Negative ($< -0.10$)
- Outputs directly to `dataset/social_media_analytics_dataset.csv` and `dataset/scraped_output.json`.

### 2. 📊 Interactive Visualizations & Charts
- **Cross-Platform Engagement Trajectory:** Dual-axis Area/Spline trend of monthly Impressions vs Engagements.
- **Platform Audience Share:** Branded doughnut chart tracking post volume across Twitter, YouTube, Reddit, Instagram, and LinkedIn.
- **Sentiment Polarity by Platform:** Stacked bar chart comparing community tone.
- **Peak Posting Windows Heatmap:** Velocity bar chart highlighting optimal engagement hours.
- **Trending Hashtags:** Virality frequency bar tracking `#AI`, `#Python`, `#HCLTech`, `#DataScience`.
- **Capability Radar:** Multi-dimensional comparison of channel virality, retention, and reach.

### 3. 📖 Data Dictionary & Dataset Viewer (`#dictionary`)
- Fulfills the exact LMS course requirements for **"data dictionary"** and **"dataset"**.
- Displays all 17 schema fields with data types, nullability, business descriptions, and sample values.
- Direct single-click download for `.csv`, `.json`, and `.md` formats.

---

## 🛠️ Quick Start Guide

### Step 1: Install Dependencies
```bash
# Node.js dependencies
npm install

# Python dependencies (using virtual environment)
venv\Scripts\activate
pip install -r scraper/requirements.txt
```

### Step 2: Seed the Database
```bash
node server/seed.js
```

### Step 3: Start the Web Dashboard
```bash
npm start
```
Open your browser to: **http://localhost:3000**

### 🔑 Demo Credentials (Click to Auto-fill on Login Screen)
- **Lead Data Scientist (Admin):** `admin` / `Admin@123`
- **Social Media Analyst:** `analyst` / `Analyst@123`
- **NLP Researcher:** `researcher` / `Research@123`
- **Guest Observer:** `viewer` / `Viewer@123`

# 06_Social_Media_Analytics_Dashboard_with_Python_Scrap — Data Dictionary

## 1. Project Overview
- **Project Title:** 06_Social_Media_Analytics_Dashboard_with_Python_Scrap
- **Domain:** Social Media Analytics, Web Scraping, Natural Language Processing (NLP) & Business Intelligence
- **Data Source:** Automated Python Web Scraping pipeline extracting cross-platform metrics from Twitter/X, Reddit, YouTube, Instagram, and LinkedIn.

---

## 2. Dataset Schema & Field Definitions

| Column Name | Data Type | Nullable | Description | Example |
|---|---|---|---|---|
| `post_id` | VARCHAR(64) | NO | Unique alphanumeric identifier for each scraped post | `TW-2026-904128` |
| `platform` | VARCHAR(32) | NO | Social network origin (Twitter, YouTube, Reddit, Instagram, LinkedIn, TikTok) | `Twitter` |
| `author_username` | VARCHAR(64) | NO | Creator handle without `@` symbol | `tech_insider` |
| `author_name` | VARCHAR(128) | NO | Public display name of creator / brand | `Tech Insider Global` |
| `author_followers` | INTEGER | NO | Total audience / follower count | `248500` |
| `content` | TEXT | NO | Full text body, caption, or video description | `Breakthrough in AI agent frameworks released today! #AI` |
| `media_type` | VARCHAR(32) | NO | Format: `text`, `image`, `video`, `carousel`, `thread` | `video` |
| `hashtags` | TEXT | YES | Extracted hashtags formatted as comma-separated tags | `#AI, #Tech, #Innovation` |
| `likes_count` | INTEGER | NO | Recorded likes / upvotes count | `14200` |
| `shares_count` | INTEGER | NO | Retweets / reposts / shares count | `3840` |
| `comments_count` | INTEGER | NO | Replies or comment threads count | `942` |
| `views_count` | INTEGER | NO | Impression / video views metric | `320500` |
| `engagement_rate` | DECIMAL(5,2) | NO | `((likes + shares + comments) / views) * 100` (%) | `5.92` |
| `sentiment_score` | DECIMAL(4,2) | NO | Compound sentiment polarity (-1.00 to +1.00) | `0.78` |
| `sentiment_label` | VARCHAR(16) | NO | Classification: `Positive`, `Neutral`, or `Negative` | `Positive` |
| `published_at` | DATETIME | NO | Post publication timestamp (ISO 8601 UTC) | `2026-10-31T14:32:00Z` |
| `scraped_at` | DATETIME | NO | Execution timestamp when extracted by Python scraper | `2026-11-01T20:15:30Z` |

---

## 3. Metric Calculations
1. **Engagement Rate (%):**
   $$\text{Engagement Rate} = \frac{\text{Likes} + \text{Shares} + \text{Comments}}{\text{Views}} \times 100$$
2. **Sentiment Classification:**
   - **Positive:** $\text{Sentiment Score} > 0.10$
   - **Neutral:** $-0.10 \le \text{Sentiment Score} \le 0.10$
   - **Negative:** $\text{Sentiment Score} < -0.10$
3. **Virality Index:**
   $$\text{Virality Index} = \frac{\text{Shares}}{\text{Likes} + 1} \times 100$$

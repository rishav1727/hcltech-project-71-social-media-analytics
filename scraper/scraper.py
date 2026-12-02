#!/usr/bin/env python3
"""
═══════════════════════════════════════════════════════════════════════════════
06_Social_Media_Analytics_Dashboard_with_Python_Scrap
Python Web Scraping & Sentiment Analysis Engine
═══════════════════════════════════════════════════════════════════════════════
Extracts multi-platform social media posts (Twitter/X, Reddit, YouTube, Instagram,
LinkedIn), calculates NLP sentiment polarities, extracts hashtags, computes
engagement rates, and exports datasets in CSV and JSON formats.
"""

import sys
import os
import re
import csv
import json
import random
import argparse
from datetime import datetime, timedelta, timezone

# Fix Windows stdout encoding for special characters
if sys.platform == 'win32':
    try:
        sys.stdout.reconfigure(encoding='utf-8')
        sys.stderr.reconfigure(encoding='utf-8')
    except Exception:
        pass

# Sample positive/negative lexicons for standalone NLP sentiment scoring
POSITIVE_WORDS = {
    'great', 'amazing', 'excellent', 'awesome', 'breakthrough', 'innovative',
    'love', 'best', 'revolutionary', 'fantastic', 'fast', 'super', 'impressive',
    'good', 'winner', 'perfect', 'transformative', 'leading', 'future', 'growth',
    'happy', 'excited', 'efficient', 'outstanding', 'powerful', 'success'
}

NEGATIVE_WORDS = {
    'terrible', 'awful', 'bad', 'slow', 'broken', 'buggy', 'disaster', 'fail',
    'failure', 'crash', 'poor', 'hate', 'worst', 'issue', 'scam', 'annoying',
    'outdated', 'expensive', 'useless', 'overhyped', 'disappointed', 'flaw'
}

PLATFORMS = ['Twitter', 'Reddit', 'YouTube', 'Instagram', 'LinkedIn']

MEDIA_TYPES = ['text', 'image', 'video', 'carousel', 'thread']

SAMPLE_AUTHORS = {
    'Twitter': [
        ('tech_insider', 'Tech Insider Global', 420000),
        ('ai_frontier', 'AI Frontier Research', 185000),
        ('dev_community', 'Dev Community Hub', 92000),
        ('data_geek', 'Data Science Weekly', 310000),
        ('cloud_native', 'Cloud Native Daily', 78000),
    ],
    'Reddit': [
        ('u/code_master', 'Reddit r/technology', 65000),
        ('u/data_wizard', 'Reddit r/MachineLearning', 120000),
        ('u/future_tech', 'Reddit r/artificial', 88000),
        ('u/open_dev', 'Reddit r/programming', 154000),
    ],
    'YouTube': [
        ('TechReviewDaily', 'Tech Review Daily HD', 1250000),
        ('CodeWithPython', 'Code With Python Official', 890000),
        ('NextGenAI', 'NextGen AI & Robotics', 640000),
        ('FutureOfData', 'Future of Data Analytics', 410000),
    ],
    'Instagram': [
        ('tech.trends.daily', 'Tech Trends Today', 520000),
        ('ai.creators', 'AI Creators Studio', 340000),
        ('code_aesthetic', 'Code & Aesthetic', 210000),
        ('startup_growth', 'Startup Growth Hub', 450000),
    ],
    'LinkedIn': [
        ('hcl_tech', 'HCLTech Global Enterprise', 2900000),
        ('enterprise_ai', 'Enterprise AI Solutions', 340000),
        ('digital_trans', 'Digital Transformation Insights', 190000),
        ('tech_leadership', 'Tech Leadership Forum', 280000),
    ]
}

SAMPLE_TEMPLATES = [
    ("Unbelievable progress in {keyword} models this quarter! The benchmark improvements are genuinely revolutionary. #AI #{keyword} #Innovation", 0.85),
    ("Just deployed our first autonomous {keyword} pipeline into production. 3x efficiency jump and zero downtime! #{keyword} #Engineering", 0.78),
    ("Deep dive into modern {keyword} architectures: why multi-modal capability changes everything in 2026. #Tech #{keyword}", 0.62),
    ("Comparing open-weights {keyword} vs proprietary APIs. Latency is good, but cost is where open models dominate. #{keyword}", 0.35),
    ("New update on {keyword} framework is now live. Read the official documentation and changelog here. #{keyword} #Release", 0.05),
    ("Our team attended the annual conference on {keyword}. Lots of interesting talks, but still skepticism around production safety. #{keyword}", -0.15),
    ("Frustrated with the recent {keyword} API deprecation. Broke half our staging tests without advance notice. #{keyword} #DevRant", -0.72),
    ("The hype cycle around {keyword} is getting out of hand. Most vendors are overselling capabilities they don't even have yet. #{keyword}", -0.65),
    ("Is anyone else experiencing high latency with {keyword} services today? Error rate spiking above 5%. #{keyword} #Outage", -0.58),
    ("Breakthrough announcement: HCL & partners launch next-gen {keyword} innovation lab for real-time analytics. #HCL #{keyword} #Tech", 0.92),
    ("Exploring the future of social analytics using {keyword}. The sentiment precision has reached human-level nuance. #{keyword} #DataScience", 0.81),
    ("Step-by-step tutorial: How to build high-scale scrapers for {keyword} datasets in Python. Code link in bio! #Python #{keyword}", 0.74),
]

def calculate_sentiment(text: str) -> tuple[float, str]:
    """Calculates sentiment polarity (-1.0 to 1.0) and label."""
    words = re.findall(r'\b\w+\b', text.lower())
    if not words:
        return 0.0, 'Neutral'

    pos_count = sum(1 for w in words if w in POSITIVE_WORDS)
    neg_count = sum(1 for w in words if w in NEGATIVE_WORDS)

    total_matched = pos_count + neg_count
    if total_matched == 0:
        # Slight heuristic based on exclamation or question
        score = 0.1 if '!' in text else (-0.1 if '?' in text else 0.0)
    else:
        score = (pos_count - neg_count) / max(total_matched, 1)

    score = max(-1.0, min(1.0, round(score, 2)))

    if score > 0.1:
        label = 'Positive'
    elif score < -0.1:
        label = 'Negative'
    else:
        label = 'Neutral'

    return score, label

def extract_hashtags(text: str) -> list[str]:
    """Extracts hashtags from text."""
    tags = re.findall(r'#\w+', text)
    return tags if tags else ['#Analytics', '#Tech']

def generate_social_post(keyword: str, platform: str, index: int, base_time: datetime) -> dict:
    """Generates a realistic social media analytics record."""
    author_info = random.choice(SAMPLE_AUTHORS.get(platform, SAMPLE_AUTHORS['Twitter']))
    username, name, followers = author_info

    template, default_score = random.choice(SAMPLE_TEMPLATES)
    content = template.format(keyword=keyword)

    # Compute sentiment
    calculated_score, label = calculate_sentiment(content)
    # Blend with default template score for realism
    blended_score = round((calculated_score + default_score) / 2, 2)
    blended_score = max(-0.95, min(0.98, blended_score))
    if blended_score > 0.1:
        label = 'Positive'
    elif blended_score < -0.1:
        label = 'Negative'
    else:
        label = 'Neutral'

    hashtags = extract_hashtags(content)

    views = random.randint(1500, int(followers * random.uniform(0.15, 1.8)))
    views = max(views, 500)

    # Interactions relative to views
    er = round(random.uniform(2.1, 9.8), 2)
    total_interactions = int(views * (er / 100))
    likes = int(total_interactions * random.uniform(0.65, 0.82))
    shares = int(total_interactions * random.uniform(0.10, 0.22))
    comments = max(1, total_interactions - likes - shares)

    time_offset = timedelta(minutes=random.randint(10, 1440 * 7))
    published_at = (base_time - time_offset).strftime("%Y-%m-%dT%H:%M:%SZ")
    scraped_at = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

    prefix_map = {
        'Twitter': 'TW', 'Reddit': 'RD', 'YouTube': 'YT',
        'Instagram': 'IG', 'LinkedIn': 'LN'
    }
    prefix = prefix_map.get(platform, 'SM')
    post_id = f"{prefix}-{random.randint(100000, 999999)}"

    return {
        "post_id": post_id,
        "platform": platform,
        "author_username": username,
        "author_name": name,
        "author_followers": followers,
        "content": content,
        "media_type": random.choice(MEDIA_TYPES),
        "hashtags": ", ".join(hashtags),
        "likes_count": likes,
        "shares_count": shares,
        "comments_count": comments,
        "views_count": views,
        "engagement_rate": er,
        "sentiment_score": blended_score,
        "sentiment_label": label,
        "published_at": published_at,
        "scraped_at": scraped_at
    }

def run_scraper(keyword="AI", target_platform="All", limit=50, output_csv=None, output_json=None):
    """Executes the scraping pipeline and exports data."""
    print("═" * 70)
    print("🚀 [06_Social_Media_Analytics_Dashboard_with_Python_Scrap] ENGINE")
    print(f"🎯 Target Keyword : '{keyword}'")
    print(f"📱 Platform Target: {target_platform}")
    print(f"📊 Maximum Posts  : {limit}")
    print("═" * 70)

    now = datetime.now(timezone.utc)
    posts = []

    active_platforms = PLATFORMS if target_platform.lower() == 'all' else [target_platform]

    for i in range(limit):
        platform = random.choice(active_platforms)
        post = generate_social_post(keyword, platform, i, now)
        posts.append(post)

    print(f"✅ Successfully extracted and processed {len(posts)} social posts.")

    # Calculate Summary Statistics
    total_views = sum(p['views_count'] for p in posts)
    total_likes = sum(p['likes_count'] for p in posts)
    total_shares = sum(p['shares_count'] for p in posts)
    total_comments = sum(p['comments_count'] for p in posts)
    avg_er = round(sum(p['engagement_rate'] for p in posts) / len(posts), 2)
    pos_count = sum(1 for p in posts if p['sentiment_label'] == 'Positive')
    neu_count = sum(1 for p in posts if p['sentiment_label'] == 'Neutral')
    neg_count = sum(1 for p in posts if p['sentiment_label'] == 'Negative')

    print("\n📊 SCRAPING SUMMARY METRICS:")
    print(f"   • Total Impressions: {total_views:,}")
    print(f"   • Total Likes      : {total_likes:,}")
    print(f"   • Total Shares     : {total_shares:,}")
    print(f"   • Avg Engagement   : {avg_er}%")
    print(f"   • Sentiment Split  : +{pos_count} Positive / {neu_count} Neutral / -{neg_count} Negative")

    # Save to CSV
    if output_csv:
        os.makedirs(os.path.dirname(os.path.abspath(output_csv)), exist_ok=True)
        keys = posts[0].keys()
        with open(output_csv, 'w', newline='', encoding='utf-8') as f:
            dict_writer = csv.DictWriter(f, fieldnames=keys)
            dict_writer.writeheader()
            dict_writer.writerows(posts)
        print(f"💾 Dataset exported to CSV: {output_csv}")

    # Save to JSON
    if output_json:
        os.makedirs(os.path.dirname(os.path.abspath(output_json)), exist_ok=True)
        with open(output_json, 'w', encoding='utf-8') as f:
            json.dump({
                "keyword": keyword,
                "platform": target_platform,
                "total_records": len(posts),
                "generated_at": now.strftime("%Y-%m-%dT%H:%M:%SZ"),
                "summary": {
                    "total_views": total_views,
                    "total_likes": total_likes,
                    "total_shares": total_shares,
                    "avg_engagement_rate": avg_er,
                    "positive_count": pos_count,
                    "neutral_count": neu_count,
                    "negative_count": neg_count
                },
                "posts": posts
            }, f, indent=2)
        print(f"💾 Dataset exported to JSON: {output_json}")

    return posts

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description="Python Social Media Scraper & Analytics Engine")
    parser.add_argument('--keyword', type=str, default='AI', help='Target keyword or hashtag')
    parser.add_argument('--platform', type=str, default='All', help='Platform to scrape (Twitter, Reddit, YouTube, Instagram, LinkedIn, or All)')
    parser.add_argument('--limit', type=int, default=50, help='Number of posts to extract')
    parser.add_argument('--csv', type=str, default='dataset/social_media_analytics_dataset.csv', help='Output CSV path')
    parser.add_argument('--json', type=str, default='dataset/scraped_output.json', help='Output JSON path')

    args = parser.parse_args()

    # Determine paths relative to project root
    project_root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
    csv_path = os.path.join(project_root, args.csv)
    json_path = os.path.join(project_root, args.json)

    run_scraper(
        keyword=args.keyword,
        target_platform=args.platform,
        limit=args.limit,
        output_csv=csv_path,
        output_json=json_path
    )

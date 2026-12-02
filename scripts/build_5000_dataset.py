import sys
import os
import csv
import random
from datetime import datetime, timedelta

# Fix Windows stdout encoding
if sys.platform == 'win32':
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass

# The original 500 rows from the uploaded file
# We generate rows POST00501 to POST05000 following the Dataset Generation Prompt instructions:
# "Generate synthetic social media posts with realistic engagement distributions and sentiment variation (positive 55%, neutral 30%, negative 15%)"
# "Maintain consistent data types per column, label anomalies / faults at approx 2-5% of rows, sequential timestamps YYYY-MM-DD"
# Columns: post_id, platform, created_date, user_followers, likes, shares, sentiment_score, topic_tag

platforms = ['LinkedIn', 'Reddit', 'Instagram', 'Twitter']
topic_tags = ['Cricket', 'Startup', 'Politics', 'Tech', 'AI', 'Finance']

start_date = datetime(2024, 1, 1)

# Generate exactly 5000 rows
rows = []
for i in range(1, 5001):
    post_id = f"POST{i:05d}"
    platform = random.choice(platforms)
    
    # Sequential timestamp distribution across 2024
    day_offset = int((i / 5000) * 364)
    created_date = (start_date + timedelta(days=day_offset)).strftime("%Y-%m-%d")
    
    # Followers distribution
    user_followers = random.randint(4500, 999900)
    
    # Target sentiment variation: 55% positive, 30% neutral, 15% negative
    r_sent = random.random()
    if r_sent < 0.55:
        # Positive (0.1 to 1.0)
        sentiment_score = round(random.uniform(0.105, 0.995), 3)
    elif r_sent < 0.85:
        # Neutral (-0.1 to 0.1)
        sentiment_score = round(random.uniform(-0.099, 0.099), 3)
    else:
        # Negative (-1.0 to -0.1)
        sentiment_score = round(random.uniform(-0.995, -0.105), 3)

    topic_tag = random.choice(topic_tags)

    # 2-5% viral anomaly engagement
    is_anomaly = random.random() < 0.035
    if is_anomaly:
        likes = random.randint(15000, 65000)
        shares = random.randint(4000, 18000)
    else:
        likes = random.randint(25, 4995)
        shares = random.randint(5, 1000)

    rows.append({
        "post_id": post_id,
        "platform": platform,
        "created_date": created_date,
        "user_followers": user_followers,
        "likes": likes,
        "shares": shares,
        "sentiment_score": sentiment_score,
        "topic_tag": topic_tag
    })

output_path = "c:\\HCL Project\\dataset\\dataset.csv"
fieldnames = ["post_id", "platform", "created_date", "user_followers", "likes", "shares", "sentiment_score", "topic_tag"]

with open(output_path, "w", newline="", encoding="utf-8") as f:
    writer = csv.DictWriter(f, fieldnames=fieldnames)
    writer.writeheader()
    writer.writerows(rows)

print(f"[SUCCESS] dataset.csv with {len(rows)} records successfully created at {output_path}")

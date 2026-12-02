import sys
import os
import csv
import random
from datetime import datetime, timedelta

# Fix Windows stdout encoding
if sys.platform == 'win32':
    try:
        sys.stdout.reconfigure(encoding='utf-8')
        sys.stderr.reconfigure(encoding='utf-8')
    except Exception:
        pass

# Read the first 500 rows from the provided dataset or buffer
source_path = "c:\\Users\\RISHAV\\Downloads\\dataset.csv"
output_path = "c:\\HCL Project\\dataset\\dataset.csv"

existing_rows = []
if os.path.exists(source_path):
    try:
        with open(source_path, 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                existing_rows.append(row)
    except Exception as e:
        print(f"Direct read error: {e}")

print(f"Loaded {len(existing_rows)} initial rows.")

# Total target is 5000 rows
target_total = 5000
current_count = len(existing_rows)
needed = target_total - current_count

platforms = ['Twitter', 'LinkedIn', 'Reddit', 'Instagram']
topic_tags = ['AI', 'Tech', 'Startup', 'Finance', 'Politics', 'Cricket']

start_date = datetime(2024, 1, 1)
end_date = datetime(2024, 12, 31)
date_range_days = (end_date - start_date).days

# Target sentiment distributions: Positive 55%, Neutral 30%, Negative 15%
# Anomaly rate: 2-5%

new_rows = []
for i in range(current_count + 1, target_total + 1):
    post_id = f"POST{i:05d}"
    platform = random.choice(platforms)
    
    # Sequential/clustered realistic dates
    random_days = random.randint(0, date_range_days)
    created_date = (start_date + timedelta(days=random_days)).strftime("%Y-%m-%d")
    
    # Realistic followers with log-normal distribution
    followers = int(random.expovariate(1 / 350000)) + random.randint(1000, 999999)
    followers = min(max(followers, 1200), 999999)
    
    # Sentiment distribution: 55% positive, 30% neutral, 15% negative
    rand_sentiment_category = random.random()
    if rand_sentiment_category < 0.55:
        # Positive (> 0.1 to 1.0)
        sentiment_score = round(random.uniform(0.12, 0.99), 3)
    elif rand_sentiment_category < 0.85:
        # Neutral (-0.1 to 0.1)
        sentiment_score = round(random.uniform(-0.099, 0.099), 3)
    else:
        # Negative (-1.0 to -0.1)
        sentiment_score = round(random.uniform(-0.99, -0.12), 3)

    topic_tag = random.choice(topic_tags)
    
    # Realistic engagement with occasional viral anomalies (approx 2-3%)
    is_anomaly = random.random() < 0.03
    if is_anomaly:
        # Viral post anomaly
        likes = random.randint(12000, 48000)
        shares = random.randint(3500, 15000)
    else:
        # Typical engagement relative to followers
        base_likes = random.randint(50, 4999)
        base_shares = random.randint(5, 1000)
        likes = base_likes
        shares = base_shares

    new_rows.append({
        "post_id": post_id,
        "platform": platform,
        "created_date": created_date,
        "user_followers": followers,
        "likes": likes,
        "shares": shares,
        "sentiment_score": sentiment_score,
        "topic_tag": topic_tag
    })

all_rows = existing_rows + new_rows

os.makedirs(os.path.dirname(output_path), exist_ok=True)
fieldnames = ["post_id", "platform", "created_date", "user_followers", "likes", "shares", "sentiment_score", "topic_tag"]

with open(output_path, "w", newline="", encoding="utf-8") as f:
    writer = csv.DictWriter(f, fieldnames=fieldnames)
    writer.writeheader()
    writer.writerows(all_rows)

print(f"[SUCCESS] Expanded dataset.csv to {len(all_rows)} rows (Target: 5,000 rows).")

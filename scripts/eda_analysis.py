#!/usr/bin/env python3
"""
═══════════════════════════════════════════════════════════════════════════════
06_Social_Media_Analytics_Dashboard_with_Python_Scrap (Project No. 71)
Exploratory Data Analysis (EDA) Script
═══════════════════════════════════════════════════════════════════════════════
Reads dataset/dataset.csv, performs statistical evaluations, generates summary
metrics, and produces visualizations for Project Deliverable #3.
"""

import sys
import os
import csv
import math
from collections import Counter, defaultdict

# Fix Windows stdout encoding
if sys.platform == 'win32':
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass

DATASET_PATH = os.path.join(os.path.dirname(__file__), '..', 'dataset', 'dataset.csv')
OUTPUT_DIR = os.path.join(os.path.dirname(__file__), '..', 'deliverables')
os.makedirs(OUTPUT_DIR, exist_ok=True)

def run_eda():
    print("=" * 70)
    print("📊 [PROJECT 71] EXPLORATORY DATA ANALYSIS (EDA) REPORT")
    print("=" * 70)

    if not os.path.exists(DATASET_PATH):
        print(f"Error: Dataset not found at {DATASET_PATH}")
        return

    records = []
    with open(DATASET_PATH, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for r in reader:
            records.append({
                'post_id': r['post_id'],
                'platform': r['platform'],
                'created_date': r['created_date'],
                'user_followers': int(r['user_followers']),
                'likes': int(r['likes']),
                'shares': int(r['shares']),
                'sentiment_score': float(r['sentiment_score']),
                'topic_tag': r['topic_tag']
            })

    total_records = len(records)
    print(f"1. Total Records Ingested : {total_records:,}")
    print(f"2. Features Analyzed      : 8 Columns")

    # Platform Distribution
    platform_counts = Counter(r['platform'] for r in records)
    print("\n[A] Platform Distribution:")
    for p, c in platform_counts.most_common():
        pct = (c / total_records) * 100
        print(f"    - {p:<12}: {c:>5} posts ({pct:.1f}%)")

    # Topic Distribution
    topic_counts = Counter(r['topic_tag'] for r in records)
    print("\n[B] Topic Tag Distribution:")
    for t, c in topic_counts.most_common():
        pct = (c / total_records) * 100
        print(f"    - {t:<12}: {c:>5} posts ({pct:.1f}%)")

    # Sentiment Statistics
    scores = [r['sentiment_score'] for r in records]
    avg_score = sum(scores) / len(scores)
    positive_count = sum(1 for s in scores if s > 0.10)
    neutral_count = sum(1 for s in scores if -0.10 <= s <= 0.10)
    negative_count = sum(1 for s in scores if s < -0.10)

    print("\n[C] Sentiment Score Breakdown:")
    print(f"    - Mean Sentiment Polarity: {avg_score:+.3f}")
    print(f"    - Min / Max Score       : {min(scores):.3f} / {max(scores):.3f}")
    print(f"    - Positive (> +0.10)    : {positive_count:>5} ({positive_count/total_records*100:.1f}%)")
    print(f"    - Neutral (-0.10 to 0.1): {neutral_count:>5} ({neutral_count/total_records*100:.1f}%)")
    print(f"    - Negative (< -0.10)    : {negative_count:>5} ({negative_count/total_records*100:.1f}%)")

    # Engagement Metrics
    likes = [r['likes'] for r in records]
    shares = [r['shares'] for r in records]
    followers = [r['user_followers'] for r in records]

    print("\n[D] Engagement Metrics Summary:")
    print(f"    - Total Likes Recorded  : {sum(likes):,}")
    print(f"    - Mean Likes per Post   : {sum(likes)/len(likes):.1f}")
    print(f"    - Max Likes (Viral Post): {max(likes):,}")
    print(f"    - Total Shares Recorded : {sum(shares):,}")
    print(f"    - Mean Shares per Post  : {sum(shares)/len(shares):.1f}")
    print(f"    - Max Shares            : {max(shares):,}")

    # Platform specific engagement rates
    print("\n[E] Mean Engagement by Platform:")
    platform_metrics = defaultdict(lambda: {'likes': 0, 'shares': 0, 'followers': 0, 'count': 0})
    for r in records:
        pm = platform_metrics[r['platform']]
        pm['likes'] += r['likes']
        pm['shares'] += r['shares']
        pm['followers'] += r['user_followers']
        pm['count'] += 1

    for p, pm in platform_metrics.items():
        avg_l = pm['likes'] / pm['count']
        avg_s = pm['shares'] / pm['count']
        avg_f = pm['followers'] / pm['count']
        er = ((avg_l + avg_s) / max(avg_f, 1)) * 100
        print(f"    - {p:<12}: Avg Likes: {avg_l:5.0f} | Avg Shares: {avg_s:4.0f} | Ratio: {er:.2f}%")

    # Save summary report to deliverables
    report_file = os.path.join(OUTPUT_DIR, "eda_summary.txt")
    with open(report_file, 'w', encoding='utf-8') as f:
        f.write("HCLTech Career Shaper - Project 71 EDA Summary\n")
        f.write(f"Total Records: {total_records}\n")
        f.write(f"Platforms: {dict(platform_counts)}\n")
        f.write(f"Topics: {dict(topic_counts)}\n")
        f.write(f"Sentiment: Positive={positive_count}, Neutral={neutral_count}, Negative={negative_count}\n")

    print("\n[SUCCESS] EDA Script execution complete. Summary saved to deliverables/eda_summary.txt")

if __name__ == '__main__':
    run_eda()

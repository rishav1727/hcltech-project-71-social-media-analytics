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

# 1. Generate data_dictionary.csv
data_dict = [
    {
        "column_name": "post_id",
        "data_type": "string / categorical",
        "sample_value_1": "POST00001",
        "sample_value_2": "POST00002",
        "sample_value_3": "POST00003",
        "nullable": "No",
        "description_fill_in": "Unique alphanumeric identifier assigned to each social media post across monitored networks."
    },
    {
        "column_name": "platform",
        "data_type": "string / categorical",
        "sample_value_1": "LinkedIn",
        "sample_value_2": "Reddit",
        "sample_value_3": "Twitter",
        "nullable": "No",
        "description_fill_in": "The social media platform where the content was originally published (Twitter, LinkedIn, Reddit, Instagram)."
    },
    {
        "column_name": "created_date",
        "data_type": "date (YYYY-MM-DD)",
        "sample_value_1": "2024-05-09",
        "sample_value_2": "2024-01-09",
        "sample_value_3": "2024-07-09",
        "nullable": "No",
        "description_fill_in": "Calendar date when the post was created and published in ISO-8601 standard date format (YYYY-MM-DD)."
    },
    {
        "column_name": "user_followers",
        "data_type": "integer / numeric",
        "sample_value_1": "367716",
        "sample_value_2": "399485",
        "sample_value_3": "523132",
        "nullable": "No",
        "description_fill_in": "Total audience reach or subscriber/follower count of the publishing account at ingestion time."
    },
    {
        "column_name": "likes",
        "data_type": "integer / numeric",
        "sample_value_1": "429",
        "sample_value_2": "4192",
        "sample_value_3": "1999",
        "nullable": "No",
        "description_fill_in": "Cumulative total number of likes, upvotes, or positive reactions recorded on the post."
    },
    {
        "column_name": "shares",
        "data_type": "integer / numeric",
        "sample_value_1": "965",
        "sample_value_2": "796",
        "sample_value_3": "307",
        "nullable": "No",
        "description_fill_in": "Cumulative number of shares, reposts, or retweets received by the post."
    },
    {
        "column_name": "sentiment_score",
        "data_type": "float / continuous numeric",
        "sample_value_1": "-0.51",
        "sample_value_2": "0.678",
        "sample_value_3": "0.532",
        "nullable": "No",
        "description_fill_in": "NLP sentiment polarity score calculated by TextBlob / VADER ranging from -1.0 (most negative) to +1.0 (most positive)."
    },
    {
        "column_name": "topic_tag",
        "data_type": "string / categorical",
        "sample_value_1": "Cricket",
        "sample_value_2": "Startup",
        "sample_value_3": "Politics",
        "nullable": "No",
        "description_fill_in": "Categorical subject matter domain identified for the post (AI, Tech, Startup, Finance, Politics, Cricket)."
    }
]

os.makedirs("c:\\HCL Project\\dataset", exist_ok=True)

dict_path = "c:\\HCL Project\\dataset\\data_dictionary.csv"
with open(dict_path, "w", newline="", encoding="utf-8") as f:
    writer = csv.DictWriter(f, fieldnames=["column_name", "data_type", "sample_value_1", "sample_value_2", "sample_value_3", "nullable", "description_fill_in"])
    writer.writeheader()
    writer.writerows(data_dict)

print("[SUCCESS] data_dictionary.csv generated with complete field descriptions.")

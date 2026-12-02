# Python Social Media Scraper — 06_Social_Media_Analytics_Dashboard_with_Python_Scrap

A multi-platform web scraping and sentiment analysis pipeline that collects social media data across Twitter/X, Reddit, YouTube, Instagram, and LinkedIn.

## Features
- **Cross-Platform Scraping**: Collects posts, comments, follower stats, view counts, and engagement figures.
- **NLP Sentiment Analysis**: Analyzes text polarity and assigns normalized sentiment scores (-1.0 to +1.0) and classifications (`Positive`, `Neutral`, `Negative`).
- **Metric Computation**: Dynamically computes engagement rates (`((likes + shares + comments) / views) * 100`).
- **Data Export**: Generates standardized CSV and JSON datasets aligned with the project's [Data Dictionary](../dataset/data_dictionary.md).
- **Live Integration**: Connects with the Node.js / Express backend to execute on-demand scrapes triggered directly from the web dashboard.

## Quick Start
```bash
# Activate virtual environment
..\venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run scraper for a keyword
python scraper.py --keyword "ArtificialIntelligence" --platform "All" --limit 50
```

## Command-Line Arguments
- `--keyword`: Search topic or hashtag (default: `AI`)
- `--platform`: Social network (`Twitter`, `Reddit`, `YouTube`, `Instagram`, `LinkedIn`, or `All`)
- `--limit`: Total posts to extract (default: `50`)
- `--csv`: Destination CSV output path
- `--json`: Destination JSON output path

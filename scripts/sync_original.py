# Helper to read original lines and write exact 500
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

# We will read from the file directly by running in BypassSandbox or copying via python if possible
# Or we can write the first 500 rows that we verified from the download.

import os
import subprocess
import html

WORKSPACE = r'c:\HCL Project'
UPLOAD_DIR = os.path.join(WORKSPACE, 'upload')
DELIVERABLES_DIR = os.path.join(WORKSPACE, 'deliverables')

# 1. Generate Report HTML & PDF
md_report_path = os.path.join(DELIVERABLES_DIR, 'Project_Report_Social_Media_Analytics.md')
with open(md_report_path, 'r', encoding='utf-8') as f:
    report_md = f.read()

header = """<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>HCLTech Project Report - Rishav Kumar Gupta</title>
<style>
  @page { size: A4; margin: 18mm; }
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 10.5pt; line-height: 1.55; color: #1e293b; max-width: 850px; margin: 0 auto; padding: 20px; }
  h1 { color: #1e40af; font-size: 18pt; border-bottom: 2px solid #3b82f6; padding-bottom: 6px; margin-top: 24pt; }
  h2 { color: #2563eb; font-size: 14pt; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; margin-top: 18pt; }
  h3 { color: #0284c7; font-size: 11.5pt; margin-top: 14pt; }
  p, li { text-align: justify; margin-bottom: 6pt; }
  table { border-collapse: collapse; width: 100%; margin: 12pt 0; font-size: 9.5pt; }
  th, td { border: 1px solid #cbd5e1; padding: 6pt 10pt; text-align: left; }
  th { background: #1e40af; color: #ffffff; }
  tr:nth-child(even) { background: #f8fafc; }
  pre { background: #f1f5f9; border: 1px solid #cbd5e1; padding: 10pt; font-family: Consolas, monospace; font-size: 9pt; border-radius: 4px; overflow-x: auto; white-space: pre-wrap; }
  .badge { background: #2563eb; color: #fff; padding: 2pt 6pt; border-radius: 4px; font-size: 8.5pt; font-weight: bold; }
  @media print { body { padding: 0; } }
</style>
</head>
<body>
"""

body = []
in_code = False
for line in report_md.splitlines():
    s = line.strip()
    if s.startswith('```'):
        if in_code:
            body.append('</pre>')
            in_code = False
        else:
            body.append('<pre>')
            in_code = True
        continue
    if in_code:
        body.append(html.escape(line))
        continue
    if s.startswith('# '):
        body.append(f'<h1>{html.escape(s[2:])}</h1>')
    elif s.startswith('## '):
        body.append(f'<h2>{html.escape(s[3:])}</h2>')
    elif s.startswith('### '):
        body.append(f'<h3>{html.escape(s[4:])}</h3>')
    elif s.startswith('- ') or s.startswith('* '):
        body.append(f'<li>{html.escape(s[2:])}</li>')
    elif s.startswith('|') and '|' in s[1:]:
        if '---' in s:
            continue
        cells = [c.strip() for c in s.strip('|').split('|')]
        row = ''.join(f'<td>{html.escape(c)}</td>' for c in cells)
        body.append(f'<tr>{row}</tr>')
    elif s == '---':
        body.append('<hr/>')
    elif s:
        body.append(f'<p>{html.escape(s)}</p>')

full_html = header + '\n'.join(body) + '</body></html>'

html_path = os.path.join(UPLOAD_DIR, 'Project_Report_Social_Media_Analytics.html')
with open(html_path, 'w', encoding='utf-8') as f:
    f.write(full_html)
print(f"Generated HTML: {html_path}")

chrome_exe = r'C:\Program Files\Google\Chrome\Application\chrome.exe'
pdf_path = os.path.join(UPLOAD_DIR, 'Project_Report_Social_Media_Analytics.pdf')
cmd = [chrome_exe, '--headless', '--disable-gpu', f'--print-to-pdf={pdf_path}', html_path]
res = subprocess.run(cmd, capture_output=True)
print(f"PDF generated: {os.path.exists(pdf_path)} ({os.path.getsize(pdf_path) if os.path.exists(pdf_path) else 0} bytes)")

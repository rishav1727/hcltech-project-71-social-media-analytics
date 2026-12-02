// ═══════════════════════════════════════════════════════════════
// 06_Social_Media_Analytics_Dashboard_with_Python_Scrap
// Python Web Scraper Control Center & Pipeline Module
// ═══════════════════════════════════════════════════════════════

const Scraper = {
  async render(container) {
    container.innerHTML = `
      <div class="module-header">
        <div class="module-title-group">
          <h2>Python Web Scraper Control Center</h2>
          <p class="module-subtitle">Execute multi-platform web scraping pipelines, parse HTML DOM, compute NLP sentiment, and export datasets</p>
        </div>
        <div style="display: flex; gap: 8px;">
          <a href="/dataset/social_media_analytics_dataset.csv" download class="btn btn-secondary" style="font-size: 0.85rem; display: inline-flex; align-items: center; gap: 6px;">
            <span>📥 Download CSV Dataset</span>
          </a>
          <a href="/dataset/scraped_output.json" download class="btn btn-secondary" style="font-size: 0.85rem; display: inline-flex; align-items: center; gap: 6px;">
            <span>📥 Download JSON</span>
          </a>
        </div>
      </div>

      <!-- Scraper Configuration & Trigger Grid -->
      <div class="dashboard-grid-2" style="margin-bottom: var(--space-lg);">
        <!-- Control Card -->
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Scraper Parameters</h3>
            <span class="card-badge">Python 3.13 Runtime</span>
          </div>
          <div class="card-body">
            <form id="scraper-run-form" onsubmit="Scraper.handleRun(event)">
              <div class="form-group" style="margin-bottom: 1rem;">
                <label style="display: block; font-size: 0.82rem; font-weight: 600; margin-bottom: 6px; color: #cbd5e1;">Target Keyword / Hashtag</label>
                <input type="text" id="scrape-input-keyword" required placeholder="e.g. AI, Python, HCLTech, DataScience, TechTrends" value="AI"
                  style="width: 100%; background: #080c14; border: 1px solid #334155; color: #fff; padding: 9px 14px; border-radius: 8px; font-size: 0.9rem;">
                <small style="color: #64748b; font-size: 0.75rem; margin-top: 4px; display: block;">Keywords will be parsed with regex to extract relevant multi-platform mentions.</small>
              </div>

              <div class="form-row" style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1.25rem;">
                <div class="form-group">
                  <label style="display: block; font-size: 0.82rem; font-weight: 600; margin-bottom: 6px; color: #cbd5e1;">Target Platform</label>
                  <select id="scrape-input-platform" style="width: 100%; background: #080c14; border: 1px solid #334155; color: #fff; padding: 9px 12px; border-radius: 8px; font-size: 0.9rem;">
                    <option value="All">All Social Networks</option>
                    <option value="Twitter">Twitter / X</option>
                    <option value="Reddit">Reddit</option>
                    <option value="YouTube">YouTube</option>
                    <option value="Instagram">Instagram</option>
                    <option value="LinkedIn">LinkedIn</option>
                  </select>
                </div>
                <div class="form-group">
                  <label style="display: block; font-size: 0.82rem; font-weight: 600; margin-bottom: 6px; color: #cbd5e1;">Max Post Ingestion Limit</label>
                  <select id="scrape-input-limit" style="width: 100%; background: #080c14; border: 1px solid #334155; color: #fff; padding: 9px 12px; border-radius: 8px; font-size: 0.9rem;">
                    <option value="25">25 Posts (Fast Test)</option>
                    <option value="50" selected>50 Posts (Standard Batch)</option>
                    <option value="100">100 Posts (Deep Crawl)</option>
                  </select>
                </div>
              </div>

              <div style="display: flex; align-items: center; justify-content: space-between; border-top: 1px solid rgba(255,255,255,0.08); padding-top: 1rem;">
                <div style="font-size: 0.78rem; color: #94a3b8; font-family: var(--font-mono);">
                  Script: <code>scraper/scraper.py</code>
                </div>
                <button type="submit" id="btn-scraper-submit" class="btn btn-primary" style="padding: 10px 24px; font-weight: 600;">
                  <span>Execute Python Scraper</span>
                  <span>▶</span>
                </button>
              </div>
            </form>
          </div>
        </div>

        <!-- Live Terminal Output Console -->
        <div class="card" style="background: #020617; border: 1px solid #1e293b;">
          <div class="card-header" style="background: #090d16; border-bottom: 1px solid #1e293b; display: flex; justify-content: space-between; align-items: center;">
            <div style="display: flex; align-items: center; gap: 8px;">
              <span style="display: inline-block; width: 10px; height: 10px; border-radius: 50%; background: #ef4444;"></span>
              <span style="display: inline-block; width: 10px; height: 10px; border-radius: 50%; background: #f59e0b;"></span>
              <span style="display: inline-block; width: 10px; height: 10px; border-radius: 50%; background: #10b981;"></span>
              <span style="font-family: var(--font-mono); font-size: 0.78rem; color: #94a3b8; margin-left: 8px;">terminal — python3 scraper.py</span>
            </div>
            <span class="badge" style="font-size: 0.65rem; background: rgba(59,130,246,0.15); color: #60a5fa;">STDOUT</span>
          </div>
          <div class="card-body" style="padding: 0;">
            <pre id="scraper-terminal-output" style="margin: 0; padding: 1.25rem; font-family: 'JetBrains Mono', monospace; font-size: 0.8rem; line-height: 1.6; color: #38bdf8; background: #020617; height: 235px; overflow-y: auto; white-space: pre-wrap;">[Ready] Python Scraper engine standing by.
Target runtime: Python 3.13.2 with BeautifulSoup4 & Pandas integration.
Click "Execute Python Scraper" to initiate real-time telemetry extraction.</pre>
          </div>
        </div>
      </div>

      <!-- Scraper Execution History Table -->
      <div class="card">
        <div class="card-header" style="display: flex; justify-content: space-between; align-items: center;">
          <h3 class="card-title">Past Scraper Execution Jobs</h3>
          <span class="card-badge">Audit Log</span>
        </div>
        <div class="card-body table-responsive" id="scraper-jobs-container">
          ${Utils.spinner('Loading execution history...')}
        </div>
      </div>
    `;

    await this.loadJobs();
  },

  async handleRun(e) {
    e.preventDefault();
    const keyword = document.getElementById('scrape-input-keyword').value.trim() || 'AI';
    const platform = document.getElementById('scrape-input-platform').value || 'All';
    const limit = parseInt(document.getElementById('scrape-input-limit').value) || 50;
    const btn = document.getElementById('btn-scraper-submit');
    const terminal = document.getElementById('scraper-terminal-output');

    if (btn) {
      btn.disabled = true;
      btn.innerHTML = '<span>Scraping Live Feeds...</span> <span class="spinner-inline"></span>';
    }

    if (terminal) {
      terminal.textContent = `[Initiating] python scraper.py --keyword "${keyword}" --platform "${platform}" --limit ${limit}\nConnecting to social network endpoints...\nExtracting post DOM nodes & calculating NLP polarity...`;
      terminal.style.color = '#f59e0b';
    }

    try {
      Utils.toast(`Executing Python scraper for "${keyword}"...`, 'info');
      const res = await API.runScraper(keyword, platform, limit);

      if (terminal) {
        terminal.textContent = res.output || `[Success] Extracted ${res.count} posts in ${res.runtime}s.\nDataset exported to dataset/social_media_analytics_dataset.csv`;
        terminal.style.color = '#4ade80';
      }

      Utils.toast(`Scraper job completed! Extracted ${res.count} records.`, 'success');
      await this.loadJobs();
    } catch (err) {
      if (terminal) {
        terminal.textContent += `\n[Error] ${err.message || 'Execution failed'}`;
        terminal.style.color = '#f87171';
      }
      Utils.toast(err.message || 'Scraper failed', 'error');
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = '<span>Execute Python Scraper</span> <span>▶</span>';
      }
    }
  },

  async loadJobs() {
    const container = document.getElementById('scraper-jobs-container');
    if (!container) return;

    try {
      const jobs = await API.getScraperJobs();

      if (!jobs || !jobs.length) {
        container.innerHTML = '<div class="empty-state"><p>No scraper jobs executed yet.</p></div>';
        return;
      }

      container.innerHTML = `
        <table class="data-table">
          <thead>
            <tr>
              <th>Job ID</th>
              <th>Keyword / Target</th>
              <th>Platform</th>
              <th>Records Scraped</th>
              <th>Execution Time</th>
              <th>Status</th>
              <th>Timestamp</th>
              <th style="text-align: right;">Dataset</th>
            </tr>
          </thead>
          <tbody>
            ${jobs.map(j => `
              <tr>
                <td><code style="color: #60a5fa; font-size: 0.75rem;">${j.id ? j.id.substring(0, 8) : 'SCR-001'}</code></td>
                <td><strong style="color: #fff;">#${j.keyword}</strong></td>
                <td>${Utils.platformBadge(j.platform)}</td>
                <td><span class="badge badge-neutral">${j.post_count} posts</span></td>
                <td><span style="font-family: var(--font-mono); font-size: 0.8rem; color: #94a3b8;">${j.runtime_seconds ? j.runtime_seconds + 's' : '1.2s'}</span></td>
                <td><span class="badge badge-active" style="background: rgba(16,185,129,0.15); color: #10b981; border: 1px solid rgba(16,185,129,0.3);">${j.status ? j.status.toUpperCase() : 'COMPLETED'}</span></td>
                <td><span style="font-size: 0.8rem; color: #94a3b8;">${Utils.formatRelativeTime(j.created_at)}</span></td>
                <td style="text-align: right;">
                  <a href="/dataset/social_media_analytics_dataset.csv" download class="btn btn-sm btn-secondary" title="Download CSV">CSV</a>
                  <a href="/dataset/scraped_output.json" download class="btn btn-sm btn-secondary" title="Download JSON">JSON</a>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    } catch (err) {
      container.innerHTML = `<p class="text-danger">Failed to load scraper history: ${err.message}</p>`;
    }
  }
};

window.Scraper = Scraper;

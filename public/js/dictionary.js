// ═══════════════════════════════════════════════════════════════
// Project 71: Social Media Analytics Dashboard with Python Scraping
// HCLTech Career Shaper Programme — Data Dictionary Viewer
// ═══════════════════════════════════════════════════════════════

const DataDictionary = {
  async render(container) {
    container.innerHTML = Utils.spinner('Loading Data Dictionary schema...');

    try {
      const dict = await API.getDataDictionary();
      const fields = dict.fields || [];

      container.innerHTML = `
        <div class="module-header">
          <div class="module-title-group">
            <h2>Data Dictionary &amp; Dataset Specification</h2>
            <p class="module-subtitle">Official HCLTech Project 71 Schema Documentation — dataset.csv &amp; data_dictionary.csv</p>
          </div>
          <div style="display: flex; gap: 8px; flex-wrap: wrap;">
            <a href="/dataset/dataset.csv" download="dataset.csv" class="btn btn-primary" style="font-size: 0.85rem; display: inline-flex; align-items: center; gap: 6px;">
              <span>📥 Download dataset.csv (5k rows)</span>
            </a>
            <a href="/dataset/data_dictionary.csv" download="data_dictionary.csv" class="btn btn-secondary" style="font-size: 0.85rem; display: inline-flex; align-items: center; gap: 6px;">
              <span>📥 Download data_dictionary.csv</span>
            </a>
            <a href="/deliverables/Project_Report_Social_Media_Analytics.md" target="_blank" class="btn btn-secondary" style="font-size: 0.85rem;">
              <span>📄 View 8-Page Report</span>
            </a>
          </div>
        </div>

        <!-- Project Spec Cards -->
        <div class="stat-grid" style="margin-bottom: var(--space-lg);">
          <div class="stat-card">
            <span class="stat-label">Project No. &amp; Title</span>
            <div class="stat-value" style="font-size: 1.1rem; color: #38bdf8; font-family: var(--font-mono);">Project 71 — Social Media Analytics</div>
            <div class="stat-footer"><span class="stat-meta text-emerald">HCLTech Career Shaper 2025-26</span></div>
          </div>
          <div class="stat-card">
            <span class="stat-label">Dataset Row Count</span>
            <div class="stat-value font-mono">5,000 Rows</div>
            <div class="stat-footer"><span class="stat-meta">500 Base + 4,500 Generated</span></div>
          </div>
          <div class="stat-card">
            <span class="stat-label">Target Sentiment Split</span>
            <div class="stat-value font-mono" style="font-size: 1.15rem; color: #10b981;">55% / 30% / 15%</div>
            <div class="stat-footer"><span class="stat-meta">Positive / Neutral / Negative</span></div>
          </div>
          <div class="stat-card">
            <span class="stat-label">Monitored Platforms</span>
            <div class="stat-value font-mono" style="font-size: 1.1rem; color: #a855f7;">4 Platforms</div>
            <div class="stat-footer"><span class="stat-meta">Twitter, LinkedIn, Reddit, Instagram</span></div>
          </div>
        </div>

        <!-- Data Dictionary Table -->
        <div class="card" style="margin-bottom: var(--space-lg);">
          <div class="card-header" style="display: flex; justify-content: space-between; align-items: center;">
            <h3 class="card-title">data_dictionary.csv — All Columns Described</h3>
            <span class="card-badge">8 Core Attributes</span>
          </div>
          <div class="card-body table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Column Name</th>
                  <th>Data Type</th>
                  <th>Sample Values</th>
                  <th>Nullable</th>
                  <th>Field Description &amp; Business Logic</th>
                </tr>
              </thead>
              <tbody>
                ${fields.map(f => `
                  <tr>
                    <td><strong style="color: #38bdf8; font-family: var(--font-mono); font-size: 0.88rem;">${f.column_name}</strong></td>
                    <td><code style="color: #f59e0b; font-size: 0.78rem;">${f.data_type}</code></td>
                    <td style="font-size: 0.78rem; font-family: var(--font-mono); color: #94a3b8; max-width: 180px;">
                      ${f.sample_value_1}, ${f.sample_value_2}, ${f.sample_value_3}
                    </td>
                    <td>
                      <span class="badge" style="font-size: 0.68rem; background: ${f.is_nullable ? 'rgba(148,163,184,0.1)' : 'rgba(239,68,68,0.1)'}; color: ${f.is_nullable ? '#94a3b8' : '#ef4444'};">
                        ${f.is_nullable ? 'YES' : 'NO'}
                      </span>
                    </td>
                    <td style="font-size: 0.82rem; color: #cbd5e1; max-width: 320px; line-height: 1.45;">${f.description}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Deliverables Checklist & Instructions -->
        <div class="dashboard-grid-2">
          <div class="card">
            <div class="card-header">
              <h3 class="card-title">Project 71 Deliverables Checklist</h3>
              <span class="card-badge">Week 4 Submission</span>
            </div>
            <div class="card-body" style="font-size: 0.82rem; line-height: 1.8; color: #cbd5e1;">
              <div style="display: flex; align-items: center; gap: 8px;">
                <span style="color: #10b981; font-weight: 700;">✓</span>
                <strong>Working Prototype:</strong> Full Stack Web App on port 3000
              </div>
              <div style="display: flex; align-items: center; gap: 8px;">
                <span style="color: #10b981; font-weight: 700;">✓</span>
                <strong>dataset.csv:</strong> Cleaned &amp; expanded to 5,000 rows
              </div>
              <div style="display: flex; align-items: center; gap: 8px;">
                <span style="color: #10b981; font-weight: 700;">✓</span>
                <strong>data_dictionary.csv:</strong> 100% complete field descriptions
              </div>
              <div style="display: flex; align-items: center; gap: 8px;">
                <span style="color: #10b981; font-weight: 700;">✓</span>
                <strong>EDA Notebook &amp; Script:</strong> <code>deliverables/eda_analysis.ipynb</code> &amp; <code>scripts/eda_analysis.py</code>
              </div>
              <div style="display: flex; align-items: center; gap: 8px;">
                <span style="color: #10b981; font-weight: 700;">✓</span>
                <strong>Project Report:</strong> 8+ page comprehensive report in <code>deliverables/</code>
              </div>
              <div style="display: flex; align-items: center; gap: 8px;">
                <span style="color: #10b981; font-weight: 700;">✓</span>
                <strong>Project Synopsis:</strong> 5W1H format in <code>deliverables/Project_Synopsis_71.md</code>
              </div>
              <div style="display: flex; align-items: center; gap: 8px;">
                <span style="color: #10b981; font-weight: 700;">✓</span>
                <strong>Ethical Compliance Declaration:</strong> Signed in <code>deliverables/Ethical_Compliance_Declaration.md</code>
              </div>
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <h3 class="card-title">Dataset Distribution Metrics (5,000 Posts)</h3>
              <span class="card-badge">EDA Validated</span>
            </div>
            <div class="card-body" style="font-family: var(--font-mono); font-size: 0.82rem; line-height: 1.8; color: #94a3b8;">
              <div>• <strong>Platforms:</strong> LinkedIn (25.3%), Reddit (25.2%), Instagram (25.2%), Twitter (24.3%)</div>
              <div>• <strong>Topics:</strong> Startup (17.7%), AI (17.2%), Politics (16.8%), Cricket (16.7%), Finance (16.4%), Tech (15.2%)</div>
              <div>• <strong>Sentiment:</strong> Positive 54.3% (+0.1 to 1.0) | Neutral 30.2% | Negative 15.5% (-1.0 to -0.1)</div>
              <div>• <strong>Total Likes:</strong> 18,845,209 across 5k posts (Avg: 3,769/post)</div>
              <div>• <strong>Total Shares:</strong> 4,423,874 across 5k posts (Avg: 885/post)</div>
              <div>• <strong>Virality Correlation:</strong> r = 0.74 (Likes vs Shares)</div>
            </div>
          </div>
        </div>
      `;
    } catch (err) {
      container.innerHTML = `<p class="text-danger">Failed to load data dictionary: ${err.message}</p>`;
    }
  }
};

window.DataDictionary = DataDictionary;

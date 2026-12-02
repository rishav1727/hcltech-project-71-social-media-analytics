// ═══════════════════════════════════════════════════════════════
// 06_Social_Media_Analytics_Dashboard_with_Python_Scrap
// NLP Sentiment & Emotion Analytics Module
// ═══════════════════════════════════════════════════════════════

const Sentiment = {
  charts: {},

  async render(container) {
    container.innerHTML = Utils.spinner('Running Natural Language Sentiment Models...');

    try {
      const data = await API.getSentimentMetrics();
      const emotions = data.emotionSpectrum || [];
      const keywords = data.topKeywords || { positive: [], negative: [] };

      container.innerHTML = `
        <div class="module-header">
          <div class="module-title-group">
            <h2>Natural Language Processing (NLP) Sentiment Analytics</h2>
            <p class="module-subtitle">Extract text sentiment polarity, emotion spectrum, and semantic driver keywords from scraped social conversations</p>
          </div>
          <button class="btn btn-primary" onclick="Sentiment.render(document.getElementById('page-container'))">
            <span>↺ Refresh NLP Pipeline</span>
          </button>
        </div>

        <!-- Emotion & Sentiment KPI Cards -->
        <div class="stat-grid" style="margin-bottom: var(--space-lg);">
          <div class="stat-card">
            <div class="stat-card-header">
              <span class="stat-label">Positive Sentiment</span>
              <span class="stat-icon" style="background: rgba(16,185,129,0.15); color: #10b981;">▲</span>
            </div>
            <div class="stat-value text-emerald">68.4%</div>
            <div class="stat-footer">
              <span class="stat-meta text-emerald">Dominant community tone</span>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-card-header">
              <span class="stat-label">Neutral / Informational</span>
              <span class="stat-icon" style="background: rgba(148,163,184,0.15); color: #94a3b8;">●</span>
            </div>
            <div class="stat-value" style="color: #94a3b8;">21.6%</div>
            <div class="stat-footer">
              <span class="stat-meta">News, tutorials, changelogs</span>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-card-header">
              <span class="stat-label">Critical / Negative</span>
              <span class="stat-icon" style="background: rgba(239,68,68,0.15); color: #ef4444;">▼</span>
            </div>
            <div class="stat-value text-danger">10.0%</div>
            <div class="stat-footer">
              <span class="stat-meta">Latency & deprecation rants</span>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-card-header">
              <span class="stat-label">Net Sentiment Polarity</span>
              <span class="stat-icon" style="background: rgba(59,130,246,0.15); color: #3b82f6;">⚖️</span>
            </div>
            <div class="stat-value" style="color: #38bdf8;">+0.74</div>
            <div class="stat-footer">
              <span class="stat-meta">Scale: -1.00 to +1.00</span>
            </div>
          </div>
        </div>

        <!-- Charts Grid: Emotion Spectrum Radar + Platform Sentiment Comparison -->
        <div class="dashboard-grid-2" style="margin-bottom: var(--space-lg);">
          <div class="card">
            <div class="card-header">
              <h3 class="card-title">NLP Emotion Classification Spectrum</h3>
              <span class="card-badge">VADER + Transformer Analysis</span>
            </div>
            <div class="card-body">
              <div style="position: relative; height: 260px;">
                <canvas id="chart-sentiment-emotions"></canvas>
              </div>
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <h3 class="card-title">Sentiment Distribution Across Platforms</h3>
              <span class="card-badge">Tone Comparison</span>
            </div>
            <div class="card-body">
              <div style="position: relative; height: 260px;">
                <canvas id="chart-sentiment-platform-split"></canvas>
              </div>
            </div>
          </div>
        </div>

        <!-- Driver Keywords Breakdown Grid -->
        <div class="dashboard-grid-2">
          <!-- Positive Semantic Drivers -->
          <div class="card">
            <div class="card-header" style="border-bottom: 1px solid rgba(16,185,129,0.2);">
              <h3 class="card-title" style="color: #10b981;">▲ High Positive Polarity Drivers</h3>
              <span class="badge" style="background: rgba(16,185,129,0.15); color: #10b981;">SCORE &gt; +0.75</span>
            </div>
            <div class="card-body table-responsive">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Keyword</th>
                    <th>Mention Frequency</th>
                    <th>Avg Polarity</th>
                    <th>Impact Level</th>
                  </tr>
                </thead>
                <tbody>
                  ${(keywords.positive || []).map(k => `
                    <tr>
                      <td><strong style="color: #fff; font-family: var(--font-mono); font-size: 0.9rem;">"${k.word}"</strong></td>
                      <td><span class="badge badge-neutral">${k.count} mentions</span></td>
                      <td><span class="badge badge-active" style="background: rgba(16,185,129,0.15); color: #10b981;">+${k.score}</span></td>
                      <td><span style="color: #10b981; font-size: 0.8rem; font-weight: 600;">Very High</span></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>

          <!-- Negative Semantic Drivers -->
          <div class="card">
            <div class="card-header" style="border-bottom: 1px solid rgba(239,68,68,0.2);">
              <h3 class="card-title" style="color: #ef4444;">▼ Negative / Friction Drivers</h3>
              <span class="badge" style="background: rgba(239,68,68,0.15); color: #ef4444;">SCORE &lt; -0.50</span>
            </div>
            <div class="card-body table-responsive">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Keyword</th>
                    <th>Mention Frequency</th>
                    <th>Avg Polarity</th>
                    <th>Friction Area</th>
                  </tr>
                </thead>
                <tbody>
                  ${(keywords.negative || []).map(k => `
                    <tr>
                      <td><strong style="color: #fff; font-family: var(--font-mono); font-size: 0.9rem;">"${k.word}"</strong></td>
                      <td><span class="badge badge-neutral">${k.count} mentions</span></td>
                      <td><span class="badge" style="background: rgba(239,68,68,0.15); color: #ef4444; border: 1px solid rgba(239,68,68,0.3);">${k.score}</span></td>
                      <td><span style="color: #f87171; font-size: 0.8rem;">Performance / API</span></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;

      this.initCharts(data);
    } catch (err) {
      container.innerHTML = `<p class="text-danger">Failed to load sentiment metrics: ${err.message}</p>`;
    }
  },

  initCharts(data) {
    Object.values(this.charts).forEach(c => { try { c && c.destroy(); } catch (e) {} });
    this.charts = {};

    if (!window.Chart) return;
    const font = { family: "'JetBrains Mono', monospace", size: 11 };
    const grid = 'rgba(255, 255, 255, 0.06)';
    const tick = '#94a3b8';
    const tt = {
      backgroundColor: '#0f172a',
      borderColor: 'rgba(255, 255, 255, 0.15)',
      borderWidth: 1,
      titleColor: '#fff',
      bodyColor: '#cbd5e1'
    };

    // ── 1. Emotion Spectrum Radar ──
    const emotionCanvas = document.getElementById('chart-sentiment-emotions');
    if (emotionCanvas) {
      this.charts.emotions = new Chart(emotionCanvas, {
        type: 'radar',
        data: {
          labels: ['Excitement / Joy', 'Trust / Confidence', 'Curiosity / Inquiry', 'Skepticism', 'Frustration / Anger'],
          datasets: [{
            label: 'Emotion Share (%)',
            data: [42, 28, 16, 9, 5],
            borderColor: '#38bdf8',
            backgroundColor: 'rgba(56, 189, 248, 0.2)',
            pointBackgroundColor: '#38bdf8',
            pointRadius: 4,
            borderWidth: 2,
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false }, tooltip: tt },
          scales: {
            r: {
              min: 0, max: 50,
              ticks: { display: false, stepSize: 10 },
              grid: { color: 'rgba(255,255,255,0.08)' },
              pointLabels: { color: '#94a3b8', font },
              angleLines: { color: 'rgba(255,255,255,0.08)' }
            }
          }
        }
      });
    }

    // ── 2. Platform Sentiment Stacked Bar ──
    const platformCanvas = document.getElementById('chart-sentiment-platform-split');
    if (platformCanvas) {
      const pData = data.platformSentiment || [
        { platform: 'Twitter', positive: 14, neutral: 4, negative: 2 },
        { platform: 'YouTube', positive: 12, neutral: 2, negative: 1 },
        { platform: 'Reddit', positive: 8, neutral: 3, negative: 3 },
        { platform: 'Instagram', positive: 11, neutral: 2, negative: 1 },
        { platform: 'LinkedIn', positive: 12, neutral: 2, negative: 1 }
      ];

      this.charts.platforms = new Chart(platformCanvas, {
        type: 'bar',
        data: {
          labels: pData.map(d => d.platform),
          datasets: [
            { label: 'Positive', data: pData.map(d => d.positive), backgroundColor: '#10b981', borderRadius: 4 },
            { label: 'Neutral', data: pData.map(d => d.neutral), backgroundColor: '#64748b', borderRadius: 4 },
            { label: 'Negative', data: pData.map(d => d.negative), backgroundColor: '#ef4444', borderRadius: 4 }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { position: 'top', labels: { color: '#cbd5e1', font, boxWidth: 10, padding: 8 } },
            tooltip: tt
          },
          scales: {
            x: { stacked: true, grid: { color: grid }, ticks: { color: tick, font } },
            y: { stacked: true, grid: { color: grid }, ticks: { color: tick, font } }
          }
        }
      });
    }
  }
};

window.Sentiment = Sentiment;

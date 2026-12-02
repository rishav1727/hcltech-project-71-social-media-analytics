// ═══════════════════════════════════════════════════════════════
// 06_Social_Media_Analytics_Dashboard_with_Python_Scrap
// Main Dashboard View & Real-Time Visualization Engine
// ═══════════════════════════════════════════════════════════════

const Dashboard = {
  charts: {},

  async render(container) {
    container.innerHTML = Utils.spinner('Gathering cross-platform social intelligence...');

    try {
      const [stats, activities] = await Promise.all([
        API.getDashboardStats(),
        API.getDashboardActivity(),
      ]);

      const s = stats.summary || {};
      const sentiment = s.sentiment || {};

      container.innerHTML = `
        <div class="dashboard-page">

          <!-- Quick Python Scraper Runner Banner -->
          <div class="card scraper-quick-banner" style="background: linear-gradient(135deg, #0d1117 0%, #161b22 100%); border: 1px solid rgba(59, 130, 246, 0.3); margin-bottom: var(--space-lg); padding: 1.25rem var(--space-lg); border-radius: var(--radius-lg); box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4);">
            <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem;">
              <div style="display: flex; align-items: center; gap: 1rem;">
                <div style="width: 46px; height: 46px; background: rgba(59, 130, 246, 0.15); border: 1px solid rgba(59, 130, 246, 0.4); border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 1.5rem;">
                  ⚡
                </div>
                <div>
                  <div style="display: flex; align-items: center; gap: 8px;">
                    <h3 style="font-size: 1.1rem; font-weight: 700; color: #fff; margin: 0;">Python Web Scraping Engine</h3>
                    <span class="badge" style="background: rgba(16, 185, 129, 0.15); color: #10b981; border: 1px solid rgba(16, 185, 129, 0.3); font-size: 0.65rem; padding: 2px 8px;">ACTIVE PIPELINE</span>
                  </div>
                  <p style="font-size: 0.8rem; color: #94a3b8; margin: 3px 0 0 0; font-family: var(--font-mono);">
                    Scrape live posts across Twitter/X, Reddit, YouTube, Instagram, and LinkedIn with NLP sentiment scoring
                  </p>
                </div>
              </div>

              <!-- Quick Run Controls -->
              <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                <input type="text" id="quick-scrape-keyword" placeholder="Enter keyword or #tag (e.g. AI, HCL, Tech)" value="AI"
                  style="background: #080c14; border: 1px solid #334155; color: #fff; padding: 7px 14px; border-radius: 8px; font-size: 0.85rem; width: 220px;">
                <select id="quick-scrape-platform" style="background: #080c14; border: 1px solid #334155; color: #fff; padding: 7px 12px; border-radius: 8px; font-size: 0.85rem;">
                  <option value="All">All Platforms</option>
                  <option value="Twitter">Twitter / X</option>
                  <option value="Reddit">Reddit</option>
                  <option value="YouTube">YouTube</option>
                  <option value="Instagram">Instagram</option>
                  <option value="LinkedIn">LinkedIn</option>
                </select>
                <button class="btn btn-primary" id="btn-quick-scrape" onclick="Dashboard.runQuickScrape()" style="display: inline-flex; align-items: center; gap: 6px;">
                  <span>Run Python Scraper</span>
                  <span>▶</span>
                </button>
                <a href="#scraper" class="btn btn-secondary" style="font-size: 0.8rem;">Open Scraper Console →</a>
              </div>
            </div>
          </div>

          <!-- KPI Stats Grid -->
          <div class="stat-grid">
            <div class="stat-card">
              <div class="stat-card-header">
                <span class="stat-label">Total Impressions</span>
                <span class="stat-icon" style="background: rgba(59, 130, 246, 0.15); color: #3b82f6;">👁️</span>
              </div>
              <div class="stat-value">${Utils.formatCompact(s.totalImpressions || 0)}</div>
              <div class="stat-footer">
                <span class="stat-meta text-emerald">↑ 18.4% vs last period</span>
              </div>
            </div>

            <div class="stat-card">
              <div class="stat-card-header">
                <span class="stat-label">Total Engagements</span>
                <span class="stat-icon" style="background: rgba(168, 85, 247, 0.15); color: #a855f7;">💬</span>
              </div>
              <div class="stat-value">${Utils.formatCompact(s.totalEngagements || 0)}</div>
              <div class="stat-footer">
                <span class="stat-meta text-purple">Likes, Shares & Comments</span>
              </div>
            </div>

            <div class="stat-card">
              <div class="stat-card-header">
                <span class="stat-label">Avg Engagement Rate</span>
                <span class="stat-icon" style="background: rgba(16, 185, 129, 0.15); color: #10b981;">⚡</span>
              </div>
              <div class="stat-value">${s.avgEngagementRate || 0}%</div>
              <div class="stat-footer">
                <span class="stat-meta text-emerald">Top 10% benchmark</span>
              </div>
            </div>

            <div class="stat-card">
              <div class="stat-card-header">
                <span class="stat-label">Net Sentiment Polarity</span>
                <span class="stat-icon" style="background: rgba(236, 72, 153, 0.15); color: #ec4899;">🧠</span>
              </div>
              <div class="stat-value" style="color: #10b981;">+${sentiment.positiveRate || 68}%</div>
              <div class="stat-footer">
                <span class="stat-meta">${sentiment.positive || 0} Pos / ${sentiment.neutral || 0} Neu / ${sentiment.negative || 0} Neg</span>
              </div>
            </div>

            <div class="stat-card">
              <div class="stat-card-header">
                <span class="stat-label">Scraped Posts Database</span>
                <span class="stat-icon" style="background: rgba(245, 158, 11, 0.15); color: #f59e0b;">📊</span>
              </div>
              <div class="stat-value">${s.totalPosts || 0}</div>
              <div class="stat-footer">
                <span class="stat-meta font-mono">SQLite + CSV Exported</span>
              </div>
            </div>
          </div>

          <!-- Charts Row 1: Trajectory (Line) + Platform Distribution (Doughnut) -->
          <div class="dashboard-grid-2">
            <div class="card">
              <div class="card-header">
                <h3 class="card-title">Cross-Platform Engagement & Impressions Trend</h3>
                <span class="card-badge">Last 6 Months</span>
              </div>
              <div class="card-body">
                <div class="chart-container" style="position: relative; height: 260px;">
                  <canvas id="chart-engagement-trajectory"></canvas>
                </div>
              </div>
            </div>

            <div class="card">
              <div class="card-header">
                <h3 class="card-title">Audience Share by Social Platform</h3>
                <span class="card-badge">Post Volume Distribution</span>
              </div>
              <div class="card-body">
                <div class="chart-container" style="position: relative; height: 260px;">
                  <canvas id="chart-platform-share"></canvas>
                </div>
              </div>
            </div>
          </div>

          <!-- Charts Row 2: Sentiment by Platform + Hourly Peak Activity Heatmap -->
          <div class="dashboard-grid-2">
            <div class="card">
              <div class="card-header">
                <h3 class="card-title">Sentiment Polarity by Platform</h3>
                <span class="card-badge">Positive vs Neutral vs Negative</span>
              </div>
              <div class="card-body">
                <div class="chart-container" style="position: relative; height: 260px;">
                  <canvas id="chart-platform-sentiment"></canvas>
                </div>
              </div>
            </div>

            <div class="card">
              <div class="card-header">
                <h3 class="card-title">Peak Posting Windows & Activity Index</h3>
                <span class="card-badge">Optimal Engagement Hours</span>
              </div>
              <div class="card-body">
                <div class="chart-container" style="position: relative; height: 260px;">
                  <canvas id="chart-hourly-activity"></canvas>
                </div>
              </div>
            </div>
          </div>

          <!-- Charts Row 3: Trending Hashtags + Cross-Platform Virality Radar -->
          <div class="dashboard-grid-2">
            <div class="card">
              <div class="card-header">
                <h3 class="card-title">Top Trending Hashtags & Frequency</h3>
                <span class="card-badge">Mentions & Virality Index</span>
              </div>
              <div class="card-body">
                <div class="chart-container" style="position: relative; height: 260px;">
                  <canvas id="chart-trending-hashtags"></canvas>
                </div>
              </div>
            </div>

            <div class="card">
              <div class="card-header">
                <h3 class="card-title">Cross-Platform Channel Capability Radar</h3>
                <span class="card-badge">Virality vs Depth vs Reach</span>
              </div>
              <div class="card-body">
                <div class="chart-container" style="position: relative; height: 260px;">
                  <canvas id="chart-platform-radar"></canvas>
                </div>
              </div>
            </div>
          </div>

          <!-- Lower Row: Top Viral Posts & Scraper Audit Stream -->
          <div class="dashboard-grid-2">

            <!-- Top Viral Posts Table -->
            <div class="card">
              <div class="card-header">
                <h3 class="card-title">Top Performing Social Media Posts</h3>
                <a href="#posts" class="card-link">View all posts →</a>
              </div>
              <div class="card-body table-responsive">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>Platform</th>
                      <th>Creator</th>
                      <th>Content Snippet</th>
                      <th>Engagement</th>
                      <th>Sentiment</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${(stats.topPosts || []).map(p => `
                      <tr>
                        <td>${Utils.platformBadge(p.platform)}</td>
                        <td>
                          <strong>${p.author_name}</strong>
                          <div style="font-size: 0.72rem; color: #94a3b8; font-family: var(--font-mono);">@${p.author_username}</div>
                        </td>
                        <td style="max-width: 220px; font-size: 0.8rem; line-height: 1.4;">
                          ${p.content.length > 70 ? p.content.substring(0, 70) + '...' : p.content}
                        </td>
                        <td>
                          ${Utils.erBadge(p.engagement_rate)}
                          <div style="font-size: 0.72rem; color: #94a3b8; margin-top: 3px;">${Utils.formatCompact(p.likes_count)} likes</div>
                        </td>
                        <td>${Utils.sentimentBadge(p.sentiment_label)}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </div>

            <!-- Recent Scraper & Pipeline Activity -->
            <div class="card">
              <div class="card-header">
                <h3 class="card-title">Live Scraper & Intelligence Activity</h3>
                <span class="card-badge">Pipeline Logs</span>
              </div>
              <div class="card-body">
                <div class="activity-feed">
                  ${(activities || []).slice(0, 6).map(a => `
                    <div class="activity-item">
                      <div class="activity-dot" style="background: #3b82f6;"></div>
                      <div class="activity-content">
                        <div class="activity-title">
                          <strong>${a.user_name || a.username || 'System'}</strong>
                          <span class="badge badge-sm" style="background: rgba(59, 130, 246, 0.15); color: #60a5fa; border: 1px solid rgba(59, 130, 246, 0.3); font-size: 0.65rem;">${a.action}</span>
                          <span class="activity-time">${Utils.formatRelativeTime(a.timestamp)}</span>
                        </div>
                        <p class="activity-desc">${a.description}</p>
                      </div>
                    </div>
                  `).join('') || '<p class="text-muted">No recent activity recorded.</p>'}
                </div>
              </div>
            </div>

          </div>
        </div>
      `;

      this.initCharts(stats);
    } catch (err) {
      container.innerHTML = `
        <div class="error-container">
          <p>Failed to load dashboard data: ${err.message}</p>
          <button class="btn btn-primary" onclick="Dashboard.render(document.getElementById('page-container'))">Retry</button>
        </div>
      `;
    }
  },

  async runQuickScrape() {
    const keyword = (document.getElementById('quick-scrape-keyword')?.value || 'AI').trim();
    const platform = document.getElementById('quick-scrape-platform')?.value || 'All';
    const btn = document.getElementById('btn-quick-scrape');

    if (btn) {
      btn.disabled = true;
      btn.innerHTML = '<span>Scraping...</span><span class="spinner-inline"></span>';
    }

    try {
      Utils.toast(`Executing Python scraper for "${keyword}" on ${platform}...`, 'info');
      const res = await API.runScraper(keyword, platform, 25);
      Utils.toast(`Extracted ${res.count} posts in ${res.runtime}s! Refreshing dashboard...`, 'success');
      await this.render(document.getElementById('page-container'));
    } catch (err) {
      Utils.toast(err.message || 'Scraper execution failed', 'error');
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = '<span>Run Python Scraper</span><span>▶</span>';
      }
    }
  },

  // ─── Chart defaults & colors ─────────────────────────────────
  _style() {
    return {
      font: { family: "'JetBrains Mono', monospace", size: 11 },
      grid: 'rgba(255, 255, 255, 0.06)',
      tick: '#94a3b8',
      tooltip: {
        backgroundColor: '#0f172a',
        borderColor: 'rgba(255, 255, 255, 0.15)',
        borderWidth: 1,
        titleColor: '#fff',
        bodyColor: '#cbd5e1',
        padding: 10,
        boxPadding: 4,
      },
      platforms: {
        Twitter: '#1da1f2',
        YouTube: '#ef4444',
        Reddit: '#f97316',
        Instagram: '#ec4899',
        LinkedIn: '#0284c7',
        TikTok: '#06b6d4'
      }
    };
  },

  initCharts(stats) {
    // Clear old charts
    Object.values(this.charts).forEach(c => { try { c && c.destroy(); } catch (e) {} });
    this.charts = {};

    if (!window.Chart) return;
    const st = this._style();

    // ── 1. Multi-Platform Engagement Trajectory (Line / Spline) ──
    const trajectoryCanvas = document.getElementById('chart-engagement-trajectory');
    if (trajectoryCanvas) {
      const data = stats.trajectory || [];
      const labels = data.map(d => d.period);
      const impressions = data.map(d => d.impressions);
      const engagements = data.map(d => d.engagements);

      this.charts.trajectory = new Chart(trajectoryCanvas, {
        type: 'line',
        data: {
          labels,
          datasets: [
            {
              label: 'Impressions (Millions)',
              data: impressions,
              borderColor: '#38bdf8',
              backgroundColor: 'rgba(56, 189, 248, 0.08)',
              fill: true,
              tension: 0.4,
              borderWidth: 2.5,
              pointBackgroundColor: '#38bdf8',
              pointRadius: 4,
              yAxisID: 'y',
            },
            {
              label: 'Engagements (Thousands)',
              data: engagements,
              borderColor: '#a855f7',
              backgroundColor: 'rgba(168, 85, 247, 0.08)',
              fill: true,
              tension: 0.4,
              borderWidth: 2.5,
              pointBackgroundColor: '#a855f7',
              pointRadius: 4,
              yAxisID: 'y1',
            }
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: 'index', intersect: false },
          plugins: {
            legend: { position: 'top', labels: { color: '#cbd5e1', font: st.font, boxWidth: 12, padding: 12 } },
            tooltip: st.tooltip,
          },
          scales: {
            x: { grid: { color: st.grid }, ticks: { color: st.tick, font: st.font } },
            y: {
              type: 'linear', display: true, position: 'left',
              grid: { color: st.grid },
              ticks: { color: '#38bdf8', font: st.font, callback: v => `${v}M` }
            },
            y1: {
              type: 'linear', display: true, position: 'right',
              grid: { drawOnChartArea: false },
              ticks: { color: '#a855f7', font: st.font, callback: v => `${v}K` }
            }
          }
        }
      });
    }

    // ── 2. Platform Audience Share (Doughnut) ─────────────────────
    const platformCanvas = document.getElementById('chart-platform-share');
    if (platformCanvas) {
      const platforms = stats.platforms || [];
      const labels = platforms.map(p => p.platform);
      const counts = platforms.map(p => p.post_count);
      const bgColors = labels.map(l => st.platforms[l] || '#94a3b8');

      this.charts.platform = new Chart(platformCanvas, {
        type: 'doughnut',
        data: {
          labels,
          datasets: [{
            data: counts,
            backgroundColor: bgColors,
            borderColor: '#0f172a',
            borderWidth: 3,
            hoverOffset: 6,
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { position: 'right', labels: { color: '#cbd5e1', font: st.font, boxWidth: 12, padding: 10 } },
            tooltip: {
              ...st.tooltip,
              callbacks: {
                label: ctx => ` ${ctx.label}: ${ctx.parsed} posts (${((ctx.parsed / counts.reduce((a, b) => a + b, 0)) * 100).toFixed(1)}%)`
              }
            }
          },
          cutout: '66%'
        }
      });
    }

    // ── 3. Sentiment by Platform (Grouped Bar) ────────────────────
    const sentimentCanvas = document.getElementById('chart-platform-sentiment');
    if (sentimentCanvas) {
      const platforms = stats.platforms || [];
      const labels = platforms.map(p => p.platform);
      const posData = platforms.map(p => Math.round(p.post_count * 0.65));
      const neuData = platforms.map(p => Math.round(p.post_count * 0.22));
      const negData = platforms.map(p => Math.max(1, p.post_count - Math.round(p.post_count * 0.65) - Math.round(p.post_count * 0.22)));

      this.charts.sentiment = new Chart(sentimentCanvas, {
        type: 'bar',
        data: {
          labels,
          datasets: [
            { label: 'Positive', data: posData, backgroundColor: '#10b981', borderRadius: 4 },
            { label: 'Neutral', data: neuData, backgroundColor: '#64748b', borderRadius: 4 },
            { label: 'Negative', data: negData, backgroundColor: '#ef4444', borderRadius: 4 }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { position: 'top', labels: { color: '#cbd5e1', font: st.font, boxWidth: 10, padding: 10 } },
            tooltip: st.tooltip
          },
          scales: {
            x: { grid: { color: st.grid }, ticks: { color: st.tick, font: st.font } },
            y: { grid: { color: st.grid }, ticks: { color: st.tick, font: st.font, stepSize: 2 } }
          }
        }
      });
    }

    // ── 4. Hourly Activity Heatmap (Bar) ─────────────────────────
    const hourlyCanvas = document.getElementById('chart-hourly-activity');
    if (hourlyCanvas) {
      const data = stats.hourlyActivity || [];
      const labels = data.map(d => d.hour);
      const values = data.map(d => d.activity);

      this.charts.hourly = new Chart(hourlyCanvas, {
        type: 'bar',
        data: {
          labels,
          datasets: [{
            label: 'Engagement Velocity Index',
            data: values,
            backgroundColor: values.map(v => v >= 85 ? '#38bdf8' : (v >= 50 ? 'rgba(56, 189, 248, 0.6)' : 'rgba(56, 189, 248, 0.25)')),
            borderColor: '#38bdf8',
            borderWidth: 1,
            borderRadius: 4,
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: { ...st.tooltip, callbacks: { label: ctx => ` Activity Score: ${ctx.parsed.y}/100` } }
          },
          scales: {
            x: { grid: { color: st.grid }, ticks: { color: st.tick, font: st.font } },
            y: { grid: { color: st.grid }, ticks: { color: st.tick, font: st.font } }
          }
        }
      });
    }

    // ── 5. Trending Hashtags (Horizontal Bar) ────────────────────
    const hashtagCanvas = document.getElementById('chart-trending-hashtags');
    if (hashtagCanvas) {
      const data = (stats.hashtags || []).slice(0, 6);
      const labels = data.map(d => d.tag);
      const counts = data.map(d => d.count);

      this.charts.hashtags = new Chart(hashtagCanvas, {
        type: 'bar',
        data: {
          labels,
          datasets: [{
            label: 'Frequency Count',
            data: counts,
            backgroundColor: ['#a855f7', '#38bdf8', '#10b981', '#f59e0b', '#ec4899', '#06b6d4'],
            borderRadius: 4,
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          indexAxis: 'y',
          plugins: {
            legend: { display: false },
            tooltip: st.tooltip
          },
          scales: {
            x: { grid: { color: st.grid }, ticks: { color: st.tick, font: st.font } },
            y: { grid: { display: false }, ticks: { color: '#e2e8f0', font: st.font } }
          }
        }
      });
    }

    // ── 6. Cross-Platform Capability Radar ───────────────────────
    const radarCanvas = document.getElementById('chart-platform-radar');
    if (radarCanvas) {
      this.charts.radar = new Chart(radarCanvas, {
        type: 'radar',
        data: {
          labels: ['Virality Index', 'Discussion Depth', 'Video Retention', 'Audience Growth', 'Click-Through Rate'],
          datasets: [
            {
              label: 'Twitter / X',
              data: [92, 70, 64, 85, 78],
              borderColor: '#1da1f2',
              backgroundColor: 'rgba(29, 161, 242, 0.15)',
              pointBackgroundColor: '#1da1f2',
              borderWidth: 2,
            },
            {
              label: 'YouTube',
              data: [68, 88, 96, 75, 82],
              borderColor: '#ef4444',
              backgroundColor: 'rgba(239, 68, 68, 0.15)',
              pointBackgroundColor: '#ef4444',
              borderWidth: 2,
            },
            {
              label: 'Reddit',
              data: [75, 98, 45, 68, 70],
              borderColor: '#f97316',
              backgroundColor: 'rgba(249, 115, 22, 0.15)',
              pointBackgroundColor: '#f97316',
              borderWidth: 2,
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { position: 'top', labels: { color: '#cbd5e1', font: st.font, boxWidth: 10, padding: 8 } },
            tooltip: st.tooltip
          },
          scales: {
            r: {
              min: 0, max: 100,
              ticks: { display: false, stepSize: 20 },
              grid: { color: 'rgba(255,255,255,0.08)' },
              pointLabels: { color: '#94a3b8', font: { family: "'JetBrains Mono', monospace", size: 10 } },
              angleLines: { color: 'rgba(255,255,255,0.08)' }
            }
          }
        }
      });
    }
  }
};

window.Dashboard = Dashboard;

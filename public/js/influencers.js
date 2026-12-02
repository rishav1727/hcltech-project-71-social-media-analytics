// ═══════════════════════════════════════════════════════════════
// 06_Social_Media_Analytics_Dashboard_with_Python_Scrap
// Influencer & Creator Intelligence Module
// ═══════════════════════════════════════════════════════════════

const Influencers = {
  currentFilters: {
    platform: 'All',
    tier: 'All',
    search: ''
  },

  async render(container) {
    container.innerHTML = `
      <div class="module-header">
        <div class="module-title-group">
          <h2>Influencers &amp; Creators Directory</h2>
          <p class="module-subtitle">Benchmark top creators, follower metrics, engagement velocities, and platform audience influence</p>
        </div>
        <button class="btn btn-primary" onclick="Influencers.showCreateModal()">
          <span>+ Track New Creator</span>
        </button>
      </div>

      <!-- Filter Controls Bar -->
      <div class="filter-bar">
        <div class="search-box">
          <input type="text" id="inf-search-input" placeholder="Search by name, handle, or domain..." value="${this.currentFilters.search}">
        </div>
        <select id="inf-platform-filter" class="form-select">
          <option value="All">All Platforms</option>
          <option value="Twitter">Twitter / X</option>
          <option value="YouTube">YouTube</option>
          <option value="Reddit">Reddit</option>
          <option value="Instagram">Instagram</option>
          <option value="LinkedIn">LinkedIn</option>
        </select>
        <select id="inf-tier-filter" class="form-select">
          <option value="All">All Audience Tiers</option>
          <option value="Mega">Mega (1M+ followers)</option>
          <option value="Macro">Macro (100K - 1M)</option>
          <option value="Micro">Micro (10K - 100K)</option>
        </select>
      </div>

      <!-- Influencer Cards / Table -->
      <div class="card">
        <div class="card-body table-responsive" id="influencers-table-container">
          ${Utils.spinner('Loading creator metrics...')}
        </div>
      </div>
    `;

    this.bindEvents();
    await this.loadData();
  },

  bindEvents() {
    const searchInput = document.getElementById('inf-search-input');
    const platformSelect = document.getElementById('inf-platform-filter');
    const tierSelect = document.getElementById('inf-tier-filter');

    if (searchInput) {
      searchInput.addEventListener('input', Utils.debounce(e => {
        this.currentFilters.search = e.target.value;
        this.loadData();
      }, 350));
    }

    if (platformSelect) {
      platformSelect.addEventListener('change', e => {
        this.currentFilters.platform = e.target.value;
        this.loadData();
      });
    }

    if (tierSelect) {
      tierSelect.addEventListener('change', e => {
        this.currentFilters.tier = e.target.value;
        this.loadData();
      });
    }
  },

  async loadData() {
    const container = document.getElementById('influencers-table-container');
    if (!container) return;

    try {
      const data = await API.getInfluencers(this.currentFilters);
      const influencers = data.influencers || [];

      if (!influencers.length) {
        container.innerHTML = '<div class="empty-state"><p>No creators found matching criteria.</p></div>';
        return;
      }

      container.innerHTML = `
        <table class="data-table">
          <thead>
            <tr>
              <th>Creator</th>
              <th>Platform</th>
              <th>Follower Reach</th>
              <th>Avg Engagement</th>
              <th>Tier</th>
              <th>Category</th>
              <th>Bio / Expertise</th>
            </tr>
          </thead>
          <tbody>
            ${influencers.map(inf => `
              <tr>
                <td>
                  <div style="display: flex; align-items: center; gap: 10px;">
                    <div style="width: 36px; height: 36px; border-radius: 50%; background: #1e293b; border: 1px solid #334155; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 0.85rem; color: #38bdf8;">
                      ${Utils.getInitials(inf.name)}
                    </div>
                    <div>
                      <div style="font-weight: 600; color: #fff;">
                        ${inf.name}
                        ${inf.verified ? '<span title="Verified" style="color: #38bdf8; margin-left: 3px;">✓</span>' : ''}
                      </div>
                      <small style="color: #94a3b8; font-family: var(--font-mono);">@${inf.username}</small>
                    </div>
                  </div>
                </td>
                <td>${Utils.platformBadge(inf.platform)}</td>
                <td>
                  <strong style="color: #fff; font-size: 0.95rem;">${Utils.formatCompact(inf.followers)}</strong>
                  <div style="font-size: 0.72rem; color: #94a3b8; font-family: var(--font-mono);">${Utils.formatNumber(inf.followers)}</div>
                </td>
                <td>${Utils.erBadge(inf.avg_engagement_rate)}</td>
                <td>
                  <span class="badge" style="background: rgba(255,255,255,0.08); color: #fff; border: 1px solid rgba(255,255,255,0.15);">
                    ${inf.tier}
                  </span>
                </td>
                <td><span style="font-size: 0.82rem; color: #cbd5e1;">${inf.category || 'Tech'}</span></td>
                <td style="max-width: 260px; font-size: 0.78rem; color: #94a3b8; line-height: 1.4;">
                  ${inf.bio || 'Active content contributor.'}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    } catch (err) {
      container.innerHTML = `<p class="text-danger">Failed to load creators: ${err.message}</p>`;
    }
  },

  showCreateModal() {
    const bodyHtml = `
      <form id="create-inf-form" class="modal-form">
        <div class="form-row">
          <div class="form-group">
            <label>Platform *</label>
            <select id="new-inf-platform" required>
              <option value="Twitter">Twitter / X</option>
              <option value="YouTube">YouTube</option>
              <option value="Reddit">Reddit</option>
              <option value="Instagram">Instagram</option>
              <option value="LinkedIn">LinkedIn</option>
            </select>
          </div>
          <div class="form-group">
            <label>Username / Handle *</label>
            <input type="text" id="new-inf-username" required placeholder="e.g. tech_lead">
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>Display Name *</label>
            <input type="text" id="new-inf-name" required placeholder="e.g. Tech Leader">
          </div>
          <div class="form-group">
            <label>Followers Count</label>
            <input type="number" id="new-inf-followers" value="100000">
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>Expected Avg ER (%)</label>
            <input type="number" id="new-inf-er" step="0.1" value="5.2">
          </div>
          <div class="form-group">
            <label>Tier</label>
            <select id="new-inf-tier">
              <option value="Macro">Macro (100K - 1M)</option>
              <option value="Mega">Mega (1M+)</option>
              <option value="Micro">Micro (10K - 100K)</option>
            </select>
          </div>
        </div>

        <div class="form-group">
          <label>Bio / Description</label>
          <textarea id="new-inf-bio" rows="2" placeholder="Key domains, niche, or summary..."></textarea>
        </div>
      </form>
    `;

    const footerHtml = `
      <button class="btn btn-secondary" onclick="Utils.hideModal()">Cancel</button>
      <button class="btn btn-primary" onclick="Influencers.submitCreate()">Register Creator</button>
    `;

    Utils.showModal('Track New Creator Profile', bodyHtml, footerHtml);
  },

  async submitCreate() {
    const platform = document.getElementById('new-inf-platform').value;
    const username = document.getElementById('new-inf-username').value.trim();
    const name = document.getElementById('new-inf-name').value.trim();
    const followers = parseInt(document.getElementById('new-inf-followers').value) || 10000;
    const avg_engagement_rate = parseFloat(document.getElementById('new-inf-er').value) || 3.5;
    const tier = document.getElementById('new-inf-tier').value;
    const bio = document.getElementById('new-inf-bio').value.trim();

    if (!username || !name) {
      Utils.toast('Username and display name are required', 'error');
      return;
    }

    try {
      await API.createInfluencer({
        platform,
        username,
        name,
        followers,
        avg_engagement_rate,
        tier,
        bio
      });

      Utils.hideModal();
      Utils.toast('Creator profile registered!', 'success');
      this.loadData();
    } catch (err) {
      Utils.toast(err.message, 'error');
    }
  }
};

window.Influencers = Influencers;

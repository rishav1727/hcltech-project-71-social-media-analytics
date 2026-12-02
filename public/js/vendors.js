// ═══════════════════════════════════════════════════════════════
// ContractCommand — Vendors Module
// ═══════════════════════════════════════════════════════════════

const Vendors = {
  currentFilters: {
    search: '',
    classification: '',
  },
  charts: {},

  async render(container) {
    container.innerHTML = `
      <div class="module-header">
        <div class="module-title-group">
          <h2>Defense Industrial Base (Vendors)</h2>
          <p class="module-subtitle">Contractor registry, CAGE/DUNS verifications, and CPARS past performance evaluations</p>
        </div>
        <button class="btn btn-primary" onclick="Vendors.showCreateModal()">
          <span>+ Add Vendor</span>
        </button>
      </div>

      <!-- Analytics Charts Row -->
      <div class="dashboard-grid-2" style="margin-bottom: var(--space-lg);">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Vendor Rating Distribution</h3>
            <span class="card-badge">CPARS Score Bands</span>
          </div>
          <div class="card-body">
            <div style="position: relative; height: 200px;">
              <canvas id="chart-vendor-rating-dist"></canvas>
            </div>
          </div>
        </div>
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Vendor Classification Breakdown</h3>
            <span class="card-badge">SBA Categories</span>
          </div>
          <div class="card-body">
            <div style="position: relative; height: 200px;">
              <canvas id="chart-vendor-classification"></canvas>
            </div>
          </div>
        </div>
      </div>

      <!-- Filter Controls Bar -->
      <div class="filter-bar">
        <div class="search-box">
          <input type="text" id="vendor-search-input" placeholder="Search by company name, CAGE code, or DUNS..." value="${this.currentFilters.search}">
        </div>
        <select id="vendor-classification-filter" class="form-select">
          <option value="">All Classifications</option>
          <option value="large_business">Large Business</option>
          <option value="small_business">Small Business</option>
          <option value="small_disadvantaged">Small Disadvantaged</option>
          <option value="woman_owned">Woman-Owned</option>
          <option value="veteran_owned">Veteran-Owned</option>
          <option value="8a">8(a) Program</option>
        </select>
      </div>

      <!-- Vendors Grid / Table -->
      <div class="card">
        <div class="card-body table-responsive" id="vendors-table-container">
          ${Utils.spinner()}
        </div>
      </div>
    `;

    this.bindEvents();
    await this.loadData();
  },

  bindEvents() {
    const searchInput = document.getElementById('vendor-search-input');
    const classSelect = document.getElementById('vendor-classification-filter');

    if (searchInput) {
      searchInput.addEventListener('input', Utils.debounce(e => {
        this.currentFilters.search = e.target.value;
        this.loadData();
      }, 350));
    }

    if (classSelect) {
      classSelect.addEventListener('change', e => {
        this.currentFilters.classification = e.target.value;
        this.loadData();
      });
    }
  },

  async loadData() {
    const container = document.getElementById('vendors-table-container');
    if (!container) return;

    container.innerHTML = Utils.spinner();

    try {
      const params = {};
      if (this.currentFilters.search) params.search = this.currentFilters.search;
      if (this.currentFilters.classification) params.classification = this.currentFilters.classification;

      const data = await API.getVendors(params);
      const vendors = data.vendors || [];

      // Render analytics charts
      this._renderCharts(vendors);

      if (!vendors.length) {
        container.innerHTML = '<div class="empty-state"><p>No vendors found.</p></div>';
        return;
      }

      container.innerHTML = `
        <table class="data-table">
          <thead>
            <tr>
              <th>Vendor Code</th>
              <th>Company Name</th>
              <th>CAGE / DUNS</th>
              <th>Classification</th>
              <th>Rating (CPARS)</th>
              <th>Status</th>
              <th style="text-align: right;">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${vendors.map(v => `
              <tr>
                <td><strong class="font-mono text-blue">${v.vendor_code}</strong></td>
                <td>
                  <div style="font-weight: 600;">${v.company_name}</div>
                  <small class="text-muted">${v.city ? `${v.city}, ${v.state}` : 'US Defense Base'}</small>
                </td>
                <td>
                  <div class="font-mono text-sm">CAGE: <strong>${v.cage_code || '—'}</strong></div>
                  <div class="font-mono text-muted text-xs">DUNS: ${v.duns_number || '—'}</div>
                </td>
                <td><span class="badge badge-neutral">${Utils.formatClassification(v.classification)}</span></td>
                <td>
                  <div>${Utils.renderStars(v.rating)}</div>
                  <small class="text-muted">${(v.rating || 0).toFixed(1)} / 5.0</small>
                </td>
                <td>${Utils.statusBadge(v.status)}</td>
                <td style="text-align: right;">
                  <button class="btn btn-sm btn-secondary" onclick="Vendors.showEvaluateModal('${v.id}', '${v.company_name.replace(/'/g, "\\'")}')">Evaluate</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    } catch (err) {
      container.innerHTML = `<p class="text-danger">Failed to load vendors: ${err.message}</p>`;
    }
  },

  showCreateModal() {
    const bodyHtml = `
      <form id="create-vendor-form" class="modal-form">
        <div class="form-row">
          <div class="form-group">
            <label>Vendor Code *</label>
            <input type="text" id="new-vendor-code" required placeholder="e.g. VND-009">
          </div>
          <div class="form-group">
            <label>Company Name *</label>
            <input type="text" id="new-vendor-name" required placeholder="e.g. General Dynamics Land">
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>CAGE Code *</label>
            <input type="text" id="new-vendor-cage" placeholder="5-character CAGE">
          </div>
          <div class="form-group">
            <label>DUNS Number</label>
            <input type="text" id="new-vendor-duns" placeholder="9-digit DUNS">
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>Classification</label>
            <select id="new-vendor-class">
              <option value="small_business">Small Business</option>
              <option value="large_business">Large Business</option>
              <option value="veteran_owned">Veteran-Owned Small Business</option>
              <option value="woman_owned">Woman-Owned Small Business</option>
              <option value="small_disadvantaged">Small Disadvantaged Business</option>
              <option value="8a">8(a) Program</option>
            </select>
          </div>
          <div class="form-group">
            <label>Contact Email</label>
            <input type="email" id="new-vendor-email" placeholder="contact@company.com">
          </div>
        </div>

        <div class="form-group">
          <label>Capabilities & Domain</label>
          <textarea id="new-vendor-capabilities" rows="2" placeholder="e.g. Avionics, Tactical communications..."></textarea>
        </div>
      </form>
    `;

    const footerHtml = `
      <button class="btn btn-secondary" onclick="Utils.hideModal()">Cancel</button>
      <button class="btn btn-primary" onclick="Vendors.submitCreate()">Register Vendor</button>
    `;

    Utils.showModal('Register Defense Contractor', bodyHtml, footerHtml);
  },

  async submitCreate() {
    const code = document.getElementById('new-vendor-code').value.trim();
    const name = document.getElementById('new-vendor-name').value.trim();
    const cage = document.getElementById('new-vendor-cage').value.trim();
    const duns = document.getElementById('new-vendor-duns').value.trim();
    const classification = document.getElementById('new-vendor-class').value;
    const email = document.getElementById('new-vendor-email').value.trim();
    const capabilities = document.getElementById('new-vendor-capabilities').value.trim();

    if (!code || !name) {
      Utils.toast('Vendor code and company name are required', 'error');
      return;
    }

    try {
      await API.createVendor({
        vendor_code: code,
        company_name: name,
        cage_code: cage || null,
        duns_number: duns || null,
        classification,
        email: email || null,
        capabilities: capabilities || null,
        status: 'active',
      });

      Utils.hideModal();
      Utils.toast('Vendor registered successfully!', 'success');
      this.loadData();
    } catch (err) {
      Utils.toast(err.message, 'error');
    }
  },

  showEvaluateModal(vendorId, vendorName) {
    const bodyHtml = `
      <form id="eval-vendor-form" class="modal-form">
        <p style="margin-bottom: 1rem; color: var(--text-secondary);">
          Record CPARS (Contractor Performance Assessment Reporting System) 5-factor evaluation for <strong>${vendorName}</strong>.
        </p>

        <div class="form-row">
          <div class="form-group">
            <label>Technical Quality (1.0 — 5.0)</label>
            <input type="number" id="eval-technical" min="1" max="5" step="0.1" value="4.5">
          </div>
          <div class="form-group">
            <label>Cost Control (1.0 — 5.0)</label>
            <input type="number" id="eval-cost" min="1" max="5" step="0.1" value="4.0">
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>Schedule Performance (1.0 — 5.0)</label>
            <input type="number" id="eval-schedule" min="1" max="5" step="0.1" value="4.2">
          </div>
          <div class="form-group">
            <label>Quality Management (1.0 — 5.0)</label>
            <input type="number" id="eval-quality" min="1" max="5" step="0.1" value="4.5">
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>Management Responsiveness</label>
            <input type="number" id="eval-mgmt" min="1" max="5" step="0.1" value="4.0">
          </div>
          <div class="form-group">
            <label>Recommendation</label>
            <select id="eval-rec">
              <option value="exceptional">Exceptional</option>
              <option value="very_good" selected>Very Good</option>
              <option value="satisfactory">Satisfactory</option>
              <option value="marginal">Marginal</option>
              <option value="unsatisfactory">Unsatisfactory</option>
            </select>
          </div>
        </div>

        <div class="form-group">
          <label>Strengths</label>
          <textarea id="eval-strengths" rows="2" placeholder="Key contractor strengths..."></textarea>
        </div>

        <div class="form-group">
          <label>Weaknesses & Risks</label>
          <textarea id="eval-weaknesses" rows="2" placeholder="Areas for contractor improvement..."></textarea>
        </div>
      </form>
    `;

    const footerHtml = `
      <button class="btn btn-secondary" onclick="Utils.hideModal()">Cancel</button>
      <button class="btn btn-primary" onclick="Vendors.submitEvaluation('${vendorId}')">Submit Assessment</button>
    `;

    Utils.showModal(`CPARS Evaluation: ${vendorName}`, bodyHtml, footerHtml);
  },

  async submitEvaluation(vendorId) {
    const technical = parseFloat(document.getElementById('eval-technical').value) || 3.0;
    const cost = parseFloat(document.getElementById('eval-cost').value) || 3.0;
    const schedule = parseFloat(document.getElementById('eval-schedule').value) || 3.0;
    const quality = parseFloat(document.getElementById('eval-quality').value) || 3.0;
    const mgmt = parseFloat(document.getElementById('eval-mgmt').value) || 3.0;
    const recommendation = document.getElementById('eval-rec').value;
    const strengths = document.getElementById('eval-strengths').value.trim();
    const weaknesses = document.getElementById('eval-weaknesses').value.trim();

    try {
      await API.evaluateVendor(vendorId, {
        technical_score: technical,
        cost_score: cost,
        schedule_score: schedule,
        quality_score: quality,
        management_score: mgmt,
        recommendation,
        strengths,
        weaknesses,
        evaluation_period: 'FY2026 Evaluation',
      });

      Utils.hideModal();
      Utils.toast('CPARS Evaluation recorded and rating updated!', 'success');
      this.loadData();
    } catch (err) {
      Utils.toast(err.message, 'error');
    }
  },

  // ── Chart rendering ──────────────────────────────────────────
  _renderCharts(vendors) {
    if (!window.Chart) return;

    const fontMono = { family: "'JetBrains Mono', monospace", size: 11 };
    const grid     = 'rgba(255,255,255,0.06)';
    const tick     = '#888888';
    const tt       = { backgroundColor: '#111', borderColor: 'rgba(255,255,255,0.15)', borderWidth: 1, titleColor: '#fff', bodyColor: '#aaa' };

    // ── Rating distribution (buckets: <2, 2-3, 3-4, 4-5) ──
    const ratingCanvas = document.getElementById('chart-vendor-rating-dist');
    if (ratingCanvas) {
      if (this.charts.rating) this.charts.rating.destroy();
      const bands = { 'Below 2': 0, '2.0 – 3.0': 0, '3.0 – 4.0': 0, '4.0 – 5.0': 0 };
      vendors.forEach(v => {
        const r = v.rating || 0;
        if (r < 2)      bands['Below 2']++;
        else if (r < 3) bands['2.0 – 3.0']++;
        else if (r < 4) bands['3.0 – 4.0']++;
        else            bands['4.0 – 5.0']++;
      });

      this.charts.rating = new Chart(ratingCanvas, {
        type: 'bar',
        data: {
          labels: Object.keys(bands),
          datasets: [{
            label: 'Vendors',
            data: Object.values(bands),
            backgroundColor: ['rgba(80,80,80,0.7)', 'rgba(140,140,140,0.65)', 'rgba(200,200,200,0.65)', 'rgba(255,255,255,0.88)'],
            borderColor: ['#666','#999','#ccc','#fff'],
            borderWidth: 1,
            borderRadius: 5,
          }],
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: false }, tooltip: tt },
          scales: {
            x: { grid: { color: grid }, ticks: { color: tick, font: fontMono } },
            y: { grid: { color: grid }, ticks: { color: tick, font: fontMono, stepSize: 1 } },
          },
        },
      });
    }

    // ── Classification doughnut ──
    const classCanvas = document.getElementById('chart-vendor-classification');
    if (classCanvas) {
      if (this.charts.classification) this.charts.classification.destroy();
      const classMap = {};
      vendors.forEach(v => {
        const label = Utils.formatClassification(v.classification) || v.classification || 'Unknown';
        classMap[label] = (classMap[label] || 0) + 1;
      });
      const palette = ['rgba(255,255,255,0.85)', 'rgba(190,190,190,0.7)', 'rgba(130,130,130,0.65)', 'rgba(80,80,80,0.65)', 'rgba(40,40,40,0.8)', 'rgba(160,160,160,0.6)'];

      this.charts.classification = new Chart(classCanvas, {
        type: 'doughnut',
        data: {
          labels: Object.keys(classMap),
          datasets: [{
            data: Object.values(classMap),
            backgroundColor: Object.keys(classMap).map((_, i) => palette[i % palette.length]),
            borderColor: '#0a0a0a',
            borderWidth: 3,
            hoverOffset: 5,
          }],
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: {
            legend: { position: 'right', labels: { color: '#ccc', boxWidth: 10, font: fontMono, padding: 9 } },
            tooltip: { ...tt, callbacks: { label: ctx => ` ${ctx.label}: ${ctx.parsed} vendors` } },
          },
          cutout: '60%',
        },
      });
    }
  },
};

// ═══════════════════════════════════════════════════════════════
// ContractCommand — Contracts Management Module
// ═══════════════════════════════════════════════════════════════

const Contracts = {
  currentFilters: {
    search: '',
    status: '',
    contract_type: '',
    priority: '',
    page: 1,
  },
  charts: {},

  async render(container) {
    container.innerHTML = `
      <div class="module-header">
        <div class="module-title-group">
          <h2>Defense Contracts</h2>
          <p class="module-subtitle">Manage procurement contracts, modifications, and performance periods</p>
        </div>
        <button class="btn btn-primary" onclick="Contracts.showCreateModal()">
          <span>+ New Contract</span>
        </button>
      </div>

      <!-- Analytics Charts Row -->
      <div class="dashboard-grid-2" style="margin-bottom: var(--space-lg);">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Contract Value by Priority</h3>
            <span class="card-badge">All Active</span>
          </div>
          <div class="card-body">
            <div style="position: relative; height: 200px;">
              <canvas id="chart-contracts-priority"></canvas>
            </div>
          </div>
        </div>
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Contracts by Type</h3>
            <span class="card-badge">Acquisition Mix</span>
          </div>
          <div class="card-body">
            <div style="position: relative; height: 200px;">
              <canvas id="chart-contracts-type-bar"></canvas>
            </div>
          </div>
        </div>
      </div>

      <!-- Filter Controls Bar -->
      <div class="filter-bar">
        <div class="search-box">
          <input type="text" id="contract-search-input" placeholder="Search by contract number or title..." value="${this.currentFilters.search}">
        </div>
        <select id="contract-status-filter" class="form-select">
          <option value="">All Statuses</option>
          <option value="draft">Draft</option>
          <option value="pending_approval">Pending Approval</option>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
        </select>
        <select id="contract-type-filter" class="form-select">
          <option value="">All Types</option>
          <option value="firm_fixed_price">Firm Fixed Price</option>
          <option value="cost_plus_fixed_fee">Cost Plus Fixed Fee</option>
          <option value="time_and_materials">Time & Materials</option>
          <option value="indefinite_delivery">Indefinite Delivery (IDIQ)</option>
        </select>
        <select id="contract-priority-filter" class="form-select">
          <option value="">All Priorities</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </div>

      <!-- Contracts Table Container -->
      <div class="card">
        <div class="card-body table-responsive" id="contracts-table-container">
          ${Utils.spinner()}
        </div>
      </div>
    `;

    this.bindEvents();
    await this.loadData();
  },

  bindEvents() {
    const searchInput = document.getElementById('contract-search-input');
    const statusSelect = document.getElementById('contract-status-filter');
    const typeSelect = document.getElementById('contract-type-filter');
    const prioritySelect = document.getElementById('contract-priority-filter');

    if (searchInput) {
      searchInput.addEventListener('input', Utils.debounce(e => {
        this.currentFilters.search = e.target.value;
        this.currentFilters.page = 1;
        this.loadData();
      }, 350));
    }

    if (statusSelect) {
      statusSelect.addEventListener('change', e => {
        this.currentFilters.status = e.target.value;
        this.currentFilters.page = 1;
        this.loadData();
      });
    }

    if (typeSelect) {
      typeSelect.addEventListener('change', e => {
        this.currentFilters.contract_type = e.target.value;
        this.currentFilters.page = 1;
        this.loadData();
      });
    }

    if (prioritySelect) {
      prioritySelect.addEventListener('change', e => {
        this.currentFilters.priority = e.target.value;
        this.currentFilters.page = 1;
        this.loadData();
      });
    }
  },

  async loadData() {
    const tableContainer = document.getElementById('contracts-table-container');
    if (!tableContainer) return;

    tableContainer.innerHTML = Utils.spinner();

    try {
      const params = {};
      if (this.currentFilters.search) params.search = this.currentFilters.search;
      if (this.currentFilters.status) params.status = this.currentFilters.status;
      if (this.currentFilters.contract_type) params.contract_type = this.currentFilters.contract_type;
      if (this.currentFilters.priority) params.priority = this.currentFilters.priority;
      params.page = this.currentFilters.page;

      const data = await API.getContracts(params);
      const contracts = data.contracts || [];

      // Build analytics from loaded contracts
      this._renderCharts(contracts);

      if (!contracts.length) {
        tableContainer.innerHTML = '<div class="empty-state"><p>No contracts found matching criteria.</p></div>';
        return;
      }

      tableContainer.innerHTML = `
        <table class="data-table">
          <thead>
            <tr>
              <th>Contract Number</th>
              <th>Title</th>
              <th>Vendor</th>
              <th>Type</th>
              <th>Status</th>
              <th>Priority</th>
              <th>Value</th>
              <th style="text-align: right;">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${contracts.map(c => `
              <tr>
                <td><strong class="font-mono text-blue">${c.contract_number}</strong></td>
                <td>
                  <div style="font-weight: 500;">${c.title}</div>
                  <small class="text-muted">${c.program_office || 'DoD'}</small>
                </td>
                <td>${c.vendor_name || '<span class="text-muted">Unassigned</span>'}</td>
                <td><small>${Utils.formatContractType(c.contract_type)}</small></td>
                <td>${Utils.statusBadge(c.status)}</td>
                <td>${Utils.priorityBadge(c.priority)}</td>
                <td><strong>${Utils.formatCurrency(c.value)}</strong></td>
                <td style="text-align: right;">
                  <button class="btn btn-sm btn-secondary" onclick="Contracts.viewDetails('${c.id}')">View</button>
                  <button class="btn btn-sm btn-danger" onclick="Contracts.deleteContract('${c.id}', '${c.contract_number}')">Delete</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    } catch (err) {
      tableContainer.innerHTML = `<p class="text-danger">Failed to load contracts: ${err.message}</p>`;
    }
  },

  async viewDetails(id) {
    try {
      const contract = await API.getContract(id);
      const bodyHtml = `
        <div class="contract-detail-modal">
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">Contract Number</span>
              <span class="detail-value font-mono">${contract.contract_number}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Status</span>
              <span class="detail-value">${Utils.statusBadge(contract.status)}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Priority</span>
              <span class="detail-value">${Utils.priorityBadge(contract.priority)}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Security Classification</span>
              <span class="detail-value">${Utils.classificationBadge(contract.classification)}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Contract Value</span>
              <span class="detail-value text-emerald font-bold">${Utils.formatCurrency(contract.value)}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Funded Amount</span>
              <span class="detail-value text-blue font-bold">${Utils.formatCurrency(contract.funded_amount)}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Contractor</span>
              <span class="detail-value">${contract.vendor_name || 'N/A'}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Program Office</span>
              <span class="detail-value">${contract.program_office || 'N/A'}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Period of Performance</span>
              <span class="detail-value">${Utils.formatDate(contract.start_date)} — ${Utils.formatDate(contract.end_date)}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Funding Source</span>
              <span class="detail-value">${contract.funding_source || 'N/A'}</span>
            </div>
          </div>
          <div style="margin-top: 1.5rem;">
            <h4 style="margin-bottom: 0.5rem;">Scope & Description</h4>
            <p style="color: var(--text-secondary); line-height: 1.6;">${contract.description || 'No description provided.'}</p>
          </div>
        </div>
      `;

      const footerHtml = `
        <button class="btn btn-secondary" onclick="Utils.hideModal()">Close</button>
      `;

      Utils.showModal(`Contract: ${contract.contract_number}`, bodyHtml, footerHtml);
    } catch (err) {
      Utils.toast(err.message, 'error');
    }
  },

  async showCreateModal() {
    let vendors = [];
    try {
      const vData = await API.getVendors({ limit: 100 });
      vendors = vData.vendors || [];
    } catch (e) {
      console.warn('Could not fetch vendors for select');
    }

    const bodyHtml = `
      <form id="create-contract-form" class="modal-form">
        <div class="form-row">
          <div class="form-group">
            <label>Contract Number *</label>
            <input type="text" id="new-contract-number" required placeholder="e.g. W911NF-26-C-0099">
          </div>
          <div class="form-group">
            <label>Vendor *</label>
            <select id="new-contract-vendor" required>
              <option value="">Select Defense Vendor</option>
              ${vendors.map(v => `<option value="${v.id}">${v.company_name} (${v.vendor_code})</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="form-group">
          <label>Title *</label>
          <input type="text" id="new-contract-title" required placeholder="Project or capability title">
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>Contract Type</label>
            <select id="new-contract-type">
              <option value="firm_fixed_price">Firm Fixed Price</option>
              <option value="cost_plus_fixed_fee">Cost Plus Fixed Fee</option>
              <option value="time_and_materials">Time & Materials</option>
              <option value="indefinite_delivery">Indefinite Delivery (IDIQ)</option>
            </select>
          </div>
          <div class="form-group">
            <label>Priority</label>
            <select id="new-contract-priority">
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
              <option value="low">Low</option>
            </select>
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>Total Value (₹)</label>
            <input type="number" id="new-contract-value" step="1000" placeholder="1000000">
          </div>
          <div class="form-group">
            <label>Funded Amount (₹)</label>
            <input type="number" id="new-contract-funded" step="1000" placeholder="500000">
          </div>
        </div>

        <div class="form-group">
          <label>Description</label>
          <textarea id="new-contract-desc" rows="3" placeholder="Contract scope of work..."></textarea>
        </div>
      </form>
    `;

    const footerHtml = `
      <button class="btn btn-secondary" onclick="Utils.hideModal()">Cancel</button>
      <button class="btn btn-primary" onclick="Contracts.submitCreate()">Create Contract</button>
    `;

    Utils.showModal('Create Defense Contract', bodyHtml, footerHtml);
  },

  async submitCreate() {
    const number = document.getElementById('new-contract-number').value.trim();
    const title = document.getElementById('new-contract-title').value.trim();
    const vendorId = document.getElementById('new-contract-vendor').value;
    const type = document.getElementById('new-contract-type').value;
    const priority = document.getElementById('new-contract-priority').value;
    const value = parseFloat(document.getElementById('new-contract-value').value) || 0;
    const funded = parseFloat(document.getElementById('new-contract-funded').value) || 0;
    const desc = document.getElementById('new-contract-desc').value.trim();

    if (!number || !title) {
      Utils.toast('Contract number and title are required', 'error');
      return;
    }

    try {
      await API.createContract({
        contract_number: number,
        title,
        vendor_id: vendorId || null,
        contract_type: type,
        priority,
        value,
        funded_amount: funded,
        description: desc,
        status: 'draft',
      });

      Utils.hideModal();
      Utils.toast('Contract created successfully!', 'success');
      this.loadData();
    } catch (err) {
      Utils.toast(err.message, 'error');
    }
  },

  async deleteContract(id, contractNumber) {
    const confirmed = await Utils.confirm(
      'Delete Contract',
      `Are you sure you want to delete contract <strong>${contractNumber}</strong>? This action will be recorded in the audit log.`
    );

    if (confirmed) {
      try {
        await API.deleteContract(id);
        Utils.toast(`Contract ${contractNumber} deleted`, 'info');
        this.loadData();
      } catch (err) {
        Utils.toast(err.message, 'error');
      }
    }
  },

  // ── Chart rendering ──────────────────────────────────────────
  _renderCharts(contracts) {
    if (!window.Chart) return;

    const fontMono = { family: "'JetBrains Mono', monospace", size: 11 };
    const grid     = 'rgba(255,255,255,0.06)';
    const tick     = '#888888';
    const tt       = { backgroundColor: '#111', borderColor: 'rgba(255,255,255,0.15)', borderWidth: 1, titleColor: '#fff', bodyColor: '#aaa' };

    // ── Priority value bar ──
    const priorityCanvas = document.getElementById('chart-contracts-priority');
    if (priorityCanvas) {
      if (this.charts.priority) this.charts.priority.destroy();
      const groups  = { critical: 0, high: 0, medium: 0, low: 0 };
      contracts.forEach(c => { if (groups[c.priority] !== undefined) groups[c.priority] += (c.value || 0); });
      const m = v => (v / 1_000_000).toFixed(1);

      this.charts.priority = new Chart(priorityCanvas, {
        type: 'bar',
        data: {
          labels: ['Critical', 'High', 'Medium', 'Low'],
          datasets: [{
            label: 'Value (₹M)',
            data: [m(groups.critical), m(groups.high), m(groups.medium), m(groups.low)],
            backgroundColor: ['rgba(255,255,255,0.9)', 'rgba(200,200,200,0.65)', 'rgba(140,140,140,0.55)', 'rgba(80,80,80,0.55)'],
            borderColor: ['#fff', '#ccc', '#999', '#666'],
            borderWidth: 1,
            borderRadius: 5,
          }],
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: false }, tooltip: { ...tt, callbacks: { label: ctx => ` ₹${ctx.parsed.y}M` } } },
          scales: {
            x: { grid: { color: grid }, ticks: { color: tick, font: fontMono } },
            y: { grid: { color: grid }, ticks: { color: tick, font: fontMono, callback: v => `₹${v}M` } },
          },
        },
      });
    }

    // ── Contract type horizontal bar ──
    const typeCanvas = document.getElementById('chart-contracts-type-bar');
    if (typeCanvas) {
      if (this.charts.typeBar) this.charts.typeBar.destroy();
      const typeMap = {};
      contracts.forEach(c => { typeMap[c.contract_type || 'other'] = (typeMap[c.contract_type || 'other'] || 0) + 1; });
      const typeLabels = Object.keys(typeMap).map(k => k.replace(/_/g, ' ').replace(/\b\w/g, ch => ch.toUpperCase()));
      const typeCounts = Object.values(typeMap);

      this.charts.typeBar = new Chart(typeCanvas, {
        type: 'bar',
        data: {
          labels: typeLabels,
          datasets: [{
            label: 'Count',
            data: typeCounts,
            backgroundColor: ['rgba(255,255,255,0.8)', 'rgba(180,180,180,0.6)', 'rgba(110,110,110,0.6)', 'rgba(60,60,60,0.7)'],
            borderColor: ['#fff','#ccc','#999','#666'],
            borderWidth: 1,
            borderRadius: 5,
          }],
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          indexAxis: 'y',
          plugins: { legend: { display: false }, tooltip: tt },
          scales: {
            x: { grid: { color: grid }, ticks: { color: tick, font: fontMono } },
            y: { grid: { display: false }, ticks: { color: '#ccc', font: fontMono } },
          },
        },
      });
    }
  },
};

// ═══════════════════════════════════════════════════════════════
// ContractCommand — Procurement Module
// ═══════════════════════════════════════════════════════════════

const Procurement = {
  charts: {},
  currentFilters: {
    search: '',
    status: '',
    fiscal_year: '',
    priority: '',
  },

  async render(container) {
    container.innerHTML = `
      <div class="module-header">
        <div class="module-title-group">
          <h2>Procurement Forecast & Acquisition Plans</h2>
          <p class="module-subtitle">Formulate, justify, allocate budgets, and approve Multi-Year Defense Acquisition Programs</p>
        </div>
        <button class="btn btn-primary" onclick="Procurement.showCreateModal()">
          <span>+ New Acquisition Plan</span>
        </button>
      </div>

      <div id="procurement-kpis-container">${Utils.spinner()}</div>

      <!-- Analytics Charts Row -->
      <div class="dashboard-grid-2" style="margin-bottom: var(--space-lg);">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Budget vs Allocation by Plan</h3>
            <span class="card-badge">Top 5 Plans</span>
          </div>
          <div class="card-body">
            <div style="position: relative; height: 210px;">
              <canvas id="chart-proc-budget"></canvas>
            </div>
          </div>
        </div>
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Acquisition Methods</h3>
            <span class="card-badge">Strategy Mix</span>
          </div>
          <div class="card-body">
            <div style="position: relative; height: 210px;">
              <canvas id="chart-proc-methods"></canvas>
            </div>
          </div>
        </div>
      </div>
      <!-- Filter Controls Bar -->
      <div class="filter-bar">
        <div class="search-box">
          <input type="text" id="procurement-search-input" placeholder="Search by plan number or title..." value="${this.currentFilters.search}">
        </div>
        <select id="procurement-fy-filter" class="form-select">
          <option value="">All Fiscal Years</option>
          <option value="2026">FY 2026</option>
          <option value="2027">FY 2027</option>
          <option value="2028">FY 2028</option>
        </select>
        <select id="procurement-status-filter" class="form-select">
          <option value="">All Statuses</option>
          <option value="draft">Draft</option>
          <option value="submitted">Submitted</option>
          <option value="approved">Approved</option>
          <option value="active">Active</option>
        </select>
        <select id="procurement-priority-filter" class="form-select">
          <option value="">All Priorities</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
        </select>
      </div>

      <!-- Plans Container -->
      <div id="procurement-plans-container">
        ${Utils.spinner()}
      </div>
    `;

    this.bindEvents();
    await this.loadData();
  },

  bindEvents() {
    const searchInput = document.getElementById('procurement-search-input');
    const fySelect = document.getElementById('procurement-fy-filter');
    const statusSelect = document.getElementById('procurement-status-filter');
    const prioritySelect = document.getElementById('procurement-priority-filter');

    if (searchInput) {
      searchInput.addEventListener('input', Utils.debounce(e => {
        this.currentFilters.search = e.target.value;
        this.loadData();
      }, 350));
    }

    if (fySelect) {
      fySelect.addEventListener('change', e => {
        this.currentFilters.fiscal_year = e.target.value;
        this.loadData();
      });
    }

    if (statusSelect) {
      statusSelect.addEventListener('change', e => {
        this.currentFilters.status = e.target.value;
        this.loadData();
      });
    }

    if (prioritySelect) {
      prioritySelect.addEventListener('change', e => {
        this.currentFilters.priority = e.target.value;
        this.loadData();
      });
    }
  },

  async loadData() {
    const plansContainer = document.getElementById('procurement-plans-container');
    const kpisContainer = document.getElementById('procurement-kpis-container');
    if (!plansContainer) return;

    try {
      const params = {};
      if (this.currentFilters.search) params.search = this.currentFilters.search;
      if (this.currentFilters.fiscal_year) params.fiscal_year = this.currentFilters.fiscal_year;
      if (this.currentFilters.status) params.status = this.currentFilters.status;
      if (this.currentFilters.priority) params.priority = this.currentFilters.priority;

      const data = await API.getProcurementPlans(params);
      const plans = data.plans || [];
      const summary = data.summary || {};

      // Render KPIs
      if (kpisContainer) {
        kpisContainer.innerHTML = `
          <div class="stat-grid" style="margin-bottom: 1.5rem;">
            <div class="stat-card">
              <span class="stat-label">Total Acquisition Budget</span>
              <div class="stat-value text-blue">${Utils.formatCurrency(summary.totalBudget || 0)}</div>
            </div>
            <div class="stat-card">
              <span class="stat-label">Committed / Allocated</span>
              <div class="stat-value text-purple">${Utils.formatCurrency(summary.totalAllocated || 0)}</div>
            </div>
            <div class="stat-card">
              <span class="stat-label">Actual Spent</span>
              <div class="stat-value text-emerald">${Utils.formatCurrency(summary.totalSpent || 0)}</div>
            </div>
            <div class="stat-card">
              <span class="stat-label">Active Acquisition Plans</span>
              <div class="stat-value">${summary.activePlans || 0}</div>
            </div>
          </div>
        `;
      }

      // Render analytics charts
      this._renderCharts(plans, summary);

      if (!plans.length) {
        plansContainer.innerHTML = '<div class="card"><div class="card-body empty-state"><p>No procurement plans found.</p></div></div>';
        return;
      }

      plansContainer.innerHTML = `
        <div class="card">
          <div class="card-body table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Plan #</th>
                  <th>Title & Department</th>
                  <th>Fiscal Year</th>
                  <th>Budget & Allocation</th>
                  <th>Method</th>
                  <th>Status</th>
                  <th style="text-align: right;">Actions</th>
                </tr>
              </thead>
              <tbody>
                ${plans.map(p => `
                  <tr>
                    <td><strong class="font-mono text-blue">${p.plan_number}</strong></td>
                    <td>
                      <div style="font-weight: 600;">${p.title}</div>
                      <small class="text-muted">${p.department || 'DoD PEO'}</small>
                    </td>
                    <td><span class="badge badge-neutral">FY${p.fiscal_year}</span></td>
                    <td style="min-width: 180px;">
                      <div style="font-size: 0.85rem; font-weight: 600; margin-bottom: 4px;">
                        ${Utils.formatCurrency(p.allocated_amount)} <span class="text-muted">/ ${Utils.formatCurrency(p.total_budget)}</span>
                      </div>
                      ${Utils.budgetBar('Allocated', p.allocated_amount, p.total_budget, 'allocated')}
                    </td>
                    <td><small>${p.acquisition_method || 'Full & Open'}</small></td>
                    <td>${Utils.statusBadge(p.status)}</td>
                    <td style="text-align: right;">
                      ${p.status === 'submitted' || p.status === 'draft' ? `
                        <button class="btn btn-sm btn-primary" onclick="Procurement.approvePlan('${p.id}', '${p.plan_number}')">Approve</button>
                      ` : ''}
                      <button class="btn btn-sm btn-secondary" onclick="Procurement.viewDetails('${p.id}')">View</button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } catch (err) {
      plansContainer.innerHTML = `<p class="text-danger">Failed to load procurement plans: ${err.message}</p>`;
    }
  },

  async viewDetails(id) {
    try {
      const plan = await API.getProcurementPlan(id);
      const bodyHtml = `
        <div class="detail-grid">
          <div class="detail-item">
            <span class="detail-label">Plan Number</span>
            <span class="detail-value font-mono">${plan.plan_number}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Status</span>
            <span class="detail-value">${Utils.statusBadge(plan.status)}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Fiscal Year</span>
            <span class="detail-value font-bold">FY ${plan.fiscal_year}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Department / PEO</span>
            <span class="detail-value">${plan.department || 'N/A'}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Total Authorized Budget</span>
            <span class="detail-value text-blue font-bold">${Utils.formatCurrency(plan.total_budget)}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Allocated to Contracts</span>
            <span class="detail-value text-purple font-bold">${Utils.formatCurrency(plan.allocated_amount)}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Acquisition Strategy</span>
            <span class="detail-value">${plan.acquisition_method || 'Full & Open Competition'}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Approved By</span>
            <span class="detail-value">${plan.approver_name || 'Pending Review'}</span>
          </div>
        </div>
        <div style="margin-top: 1.5rem;">
          <h4 style="margin-bottom: 0.5rem;">Operational Justification</h4>
          <p style="color: var(--text-secondary); line-height: 1.6;">${plan.justification || 'No formal justification entered.'}</p>
        </div>
      `;

      const footerHtml = `<button class="btn btn-secondary" onclick="Utils.hideModal()">Close</button>`;
      Utils.showModal(`Plan: ${plan.plan_number}`, bodyHtml, footerHtml);
    } catch (err) {
      Utils.toast(err.message, 'error');
    }
  },

  async approvePlan(id, planNumber) {
    const confirmed = await Utils.confirm(
      'Authorize Acquisition Plan',
      `Formally approve procurement plan <strong>${planNumber}</strong> for contract obligation?`
    );

    if (confirmed) {
      try {
        await API.approveProcurementPlan(id, 'approve');
        Utils.toast(`Plan ${planNumber} approved!`, 'success');
        this.loadData();
      } catch (err) {
        Utils.toast(err.message, 'error');
      }
    }
  },

  showCreateModal() {
    const bodyHtml = `
      <form id="create-plan-form" class="modal-form">
        <div class="form-row">
          <div class="form-group">
            <label>Plan Number *</label>
            <input type="text" id="new-plan-num" required placeholder="e.g. PP-FY27-005">
          </div>
          <div class="form-group">
            <label>Fiscal Year *</label>
            <input type="number" id="new-plan-fy" required value="2027">
          </div>
        </div>

        <div class="form-group">
          <label>Title *</label>
          <input type="text" id="new-plan-title" required placeholder="Acquisition program title">
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>Department / PEO</label>
            <input type="text" id="new-plan-dept" placeholder="e.g. PEO C4I / NAVSEA">
          </div>
          <div class="form-group">
            <label>Authorized Budget (₹) *</label>
            <input type="number" id="new-plan-budget" required step="100000" placeholder="50000000">
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>Acquisition Method</label>
            <select id="new-plan-method">
              <option value="Full & Open Competition">Full & Open Competition</option>
              <option value="Small Business Set-Aside">Small Business Set-Aside</option>
              <option value="Sole Source">Sole Source</option>
              <option value="IDIQ Delivery Order">IDIQ Delivery Order</option>
            </select>
          </div>
          <div class="form-group">
            <label>Priority</label>
            <select id="new-plan-priority">
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>
        </div>

        <div class="form-group">
          <label>Operational Justification</label>
          <textarea id="new-plan-justification" rows="2" placeholder="Why this acquisition is needed..."></textarea>
        </div>
      </form>
    `;

    const footerHtml = `
      <button class="btn btn-secondary" onclick="Utils.hideModal()">Cancel</button>
      <button class="btn btn-primary" onclick="Procurement.submitCreate()">Create Plan</button>
    `;

    Utils.showModal('Create Procurement Plan', bodyHtml, footerHtml);
  },

  async submitCreate() {
    const num = document.getElementById('new-plan-num').value.trim();
    const fy = parseInt(document.getElementById('new-plan-fy').value);
    const title = document.getElementById('new-plan-title').value.trim();
    const dept = document.getElementById('new-plan-dept').value.trim();
    const budget = parseFloat(document.getElementById('new-plan-budget').value) || 0;
    const method = document.getElementById('new-plan-method').value;
    const priority = document.getElementById('new-plan-priority').value;
    const just = document.getElementById('new-plan-justification').value.trim();

    if (!num || !title || !fy || !budget) {
      Utils.toast('Please fill in all required fields', 'error');
      return;
    }

    try {
      await API.createProcurementPlan({
        plan_number: num,
        fiscal_year: fy,
        title,
        department: dept || null,
        total_budget: budget,
        acquisition_method: method,
        priority,
        justification: just || null,
        status: 'draft',
      });

      Utils.hideModal();
      Utils.toast('Procurement plan created successfully!', 'success');
      this.loadData();
    } catch (err) {
      Utils.toast(err.message, 'error');
    }
  },

  // -- Chart rendering ------------------------------------------
  _renderCharts(plans, summary) {
    if (!window.Chart) return;

    const fontMono = { family: "'JetBrains Mono', monospace", size: 11 };
    const grid     = 'rgba(255,255,255,0.06)';
    const tick     = '#888888';
    const tt       = { backgroundColor: '#111', borderColor: 'rgba(255,255,255,0.15)', borderWidth: 1, titleColor: '#fff', bodyColor: '#aaa' };

    // Budget vs Allocation grouped bar (top 5 plans)
    const budgetCanvas = document.getElementById('chart-proc-budget');
    if (budgetCanvas) {
      if (this.charts.budget) this.charts.budget.destroy();
      const top5 = plans.slice(0, 5);
      const labels = top5.map(p => p.plan_number);
      const budgets = top5.map(p => (p.total_budget / 1_000_000).toFixed(1));
      const allocs  = top5.map(p => (p.allocated_amount / 1_000_000).toFixed(1));

      this.charts.budget = new Chart(budgetCanvas, {
        type: 'bar',
        data: {
          labels,
          datasets: [
            {
              label: 'Budget',
              data: budgets,
              backgroundColor: 'rgba(255,255,255,0.15)',
              borderColor: 'rgba(255,255,255,0.45)',
              borderWidth: 1,
              borderRadius: 4,
            },
            {
              label: 'Allocated',
              data: allocs,
              backgroundColor: 'rgba(200,200,200,0.65)',
              borderColor: 'rgba(200,200,200,0.9)',
              borderWidth: 1,
              borderRadius: 4,
            },
          ],
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: {
            legend: { position: 'top', labels: { color: '#ccc', boxWidth: 10, font: fontMono, padding: 10 } },
            tooltip: { ...tt, callbacks: { label: ctx => ` ${ctx.dataset.label}: Rs${ctx.parsed.y}M` } },
          },
          scales: {
            x: { grid: { color: grid }, ticks: { color: tick, font: fontMono } },
            y: { grid: { color: grid }, ticks: { color: tick, font: fontMono, callback: v => `Rs${v}M` } },
          },
        },
      });
    }

    // Acquisition methods doughnut
    const methodCanvas = document.getElementById('chart-proc-methods');
    if (methodCanvas) {
      if (this.charts.methods) this.charts.methods.destroy();
      const methodMap = {};
      plans.forEach(p => {
        const m = p.acquisition_method || 'Full & Open';
        methodMap[m] = (methodMap[m] || 0) + 1;
      });
      const labels  = Object.keys(methodMap);
      const counts  = Object.values(methodMap);
      const palette = ['rgba(255,255,255,0.82)', 'rgba(175,175,175,0.65)', 'rgba(110,110,110,0.65)', 'rgba(60,60,60,0.75)'];

      this.charts.methods = new Chart(methodCanvas, {
        type: 'doughnut',
        data: {
          labels,
          datasets: [{ data: counts, backgroundColor: palette, borderColor: '#0a0a0a', borderWidth: 2, hoverOffset: 5 }],
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: {
            legend: { position: 'right', labels: { color: '#ccc', boxWidth: 10, font: fontMono, padding: 8 } },
            tooltip: { ...tt, callbacks: { label: ctx => ` ${ctx.label}: ${ctx.parsed} plans` } },
          },
          cutout: '60%',
        },
      });
    }
  },
};
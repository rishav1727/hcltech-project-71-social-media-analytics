// ═══════════════════════════════════════════════════════════════
// ContractCommand — Invoices Module
// ═══════════════════════════════════════════════════════════════

const Invoices = {
  currentFilters: {
    search: '',
    status: '',
  },
  charts: {},

  async render(container) {
    container.innerHTML = `
      <div class="module-header">
        <div class="module-title-group">
          <h2>Invoices & Disbursements</h2>
          <p class="module-subtitle">Track defense contract billings, approvals, Prompt Payment Act compliance, and ACH disbursements</p>
        </div>
        <button class="btn btn-primary" onclick="Invoices.showCreateModal()">
          <span>+ Submit Invoice</span>
        </button>
      </div>

      <div id="invoice-kpis-container">${Utils.spinner()}</div>


      <!-- Analytics Charts Row -->
      <div class="dashboard-grid-2" style="margin-bottom: var(--space-lg);">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Invoice Status Distribution</h3>
            <span class="card-badge">Count</span>
          </div>
          <div class="card-body">
            <div style="position: relative; height: 200px;">
              <canvas id="chart-invoice-status"></canvas>
            </div>
          </div>
        </div>
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Invoice Amounts by Status</h3>
            <span class="card-badge">Rs Value</span>
          </div>
          <div class="card-body">
            <div style="position: relative; height: 200px;">
              <canvas id="chart-invoice-amounts"></canvas>
            </div>
          </div>
        </div>
      </div>
      <!-- Filter Controls Bar -->
      <div class="filter-bar">
        <div class="search-box">
          <input type="text" id="invoice-search-input" placeholder="Search by invoice number or description..." value="${this.currentFilters.search}">
        </div>
        <select id="invoice-status-filter" class="form-select">
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="under_review">Under Review</option>
          <option value="approved">Approved</option>
          <option value="paid">Paid</option>
          <option value="overdue">Overdue</option>
        </select>
      </div>

      <!-- Invoices Table -->
      <div class="card">
        <div class="card-body table-responsive" id="invoices-table-container">
          ${Utils.spinner()}
        </div>
      </div>
    `;

    this.bindEvents();
    await this.loadData();
  },

  bindEvents() {
    const searchInput = document.getElementById('invoice-search-input');
    const statusSelect = document.getElementById('invoice-status-filter');

    if (searchInput) {
      searchInput.addEventListener('input', Utils.debounce(e => {
        this.currentFilters.search = e.target.value;
        this.loadData();
      }, 350));
    }

    if (statusSelect) {
      statusSelect.addEventListener('change', e => {
        this.currentFilters.status = e.target.value;
        this.loadData();
      });
    }
  },

  async loadData() {
    const tableContainer = document.getElementById('invoices-table-container');
    const kpiContainer = document.getElementById('invoice-kpis-container');
    if (!tableContainer) return;

    try {
      const params = {};
      if (this.currentFilters.search) params.search = this.currentFilters.search;
      if (this.currentFilters.status) params.status = this.currentFilters.status;

      const data = await API.getInvoices(params);
      const invoices = data.invoices || [];
      const summary = data.summary || {};

      // Render KPIs
      if (kpiContainer) {
        kpiContainer.innerHTML = `
          <div class="stat-grid" style="margin-bottom: 1.5rem;">
            <div class="stat-card">
              <span class="stat-label">Total Invoiced</span>
              <div class="stat-value">${Utils.formatCurrency(summary.totalAmount || 0)}</div>
            </div>
            <div class="stat-card">
              <span class="stat-label">Total Paid (ACH)</span>
              <div class="stat-value text-emerald">${Utils.formatCurrency(summary.paidAmount || 0)}</div>
            </div>
            <div class="stat-card">
              <span class="stat-label">Pending Approval</span>
              <div class="stat-value text-amber">${Utils.formatCurrency(summary.pendingAmount || 0)}</div>
            </div>
            <div class="stat-card">
              <span class="stat-label">Overdue Count</span>
              <div class="stat-value text-danger">${summary.overdueCount || 0}</div>
            </div>
          </div>
        `;
      }

      // Render analytics charts
      this._renderCharts(invoices, summary);

      if (!invoices.length) {
        tableContainer.innerHTML = '<div class="empty-state"><p>No invoices found.</p></div>';
        return;
      }

      tableContainer.innerHTML = `
        <table class="data-table">
          <thead>
            <tr>
              <th>Invoice #</th>
              <th>Contract</th>
              <th>Vendor</th>
              <th>Total Amount</th>
              <th>Due Date</th>
              <th>Status</th>
              <th style="text-align: right;">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${invoices.map(inv => `
              <tr>
                <td><strong class="font-mono text-blue">${inv.invoice_number}</strong></td>
                <td><span class="font-mono">${inv.contract_number || 'N/A'}</span></td>
                <td><strong>${inv.vendor_name || 'N/A'}</strong></td>
                <td><strong>${Utils.formatCurrency(inv.total_amount)}</strong></td>
                <td>${Utils.formatDate(inv.due_date)}</td>
                <td>${Utils.statusBadge(inv.status)}</td>
                <td style="text-align: right;">
                  ${inv.status === 'pending' || inv.status === 'under_review' ? `
                    <button class="btn btn-sm btn-primary" onclick="Invoices.approveInvoice('${inv.id}', '${inv.invoice_number}')">Approve</button>
                  ` : ''}
                  ${inv.status === 'approved' ? `
                    <button class="btn btn-sm btn-success" onclick="Invoices.payInvoice('${inv.id}', '${inv.invoice_number}', ${inv.total_amount})">Pay</button>
                  ` : ''}
                  <button class="btn btn-sm btn-secondary" onclick="Invoices.viewDetails('${inv.id}')">Details</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    } catch (err) {
      tableContainer.innerHTML = `<p class="text-danger">Failed to load invoices: ${err.message}</p>`;
    }
  },

  async viewDetails(id) {
    try {
      const inv = await API.getInvoice(id);
      const bodyHtml = `
        <div class="detail-grid">
          <div class="detail-item">
            <span class="detail-label">Invoice Number</span>
            <span class="detail-value font-mono">${inv.invoice_number}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Status</span>
            <span class="detail-value">${Utils.statusBadge(inv.status)}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Contract Reference</span>
            <span class="detail-value font-mono">${inv.contract_number || 'N/A'}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Vendor</span>
            <span class="detail-value font-bold">${inv.vendor_name || 'N/A'}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Base Amount</span>
            <span class="detail-value">${Utils.formatCurrency(inv.amount)}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Total Amount</span>
            <span class="detail-value text-emerald font-bold">${Utils.formatCurrency(inv.total_amount)}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Issue Date</span>
            <span class="detail-value">${Utils.formatDate(inv.issue_date)}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Due Date</span>
            <span class="detail-value">${Utils.formatDate(inv.due_date)}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Paid Date</span>
            <span class="detail-value">${Utils.formatDate(inv.paid_date)}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Payment Method</span>
            <span class="detail-value">${(inv.payment_method || 'ACH Treasury Direct').toUpperCase()}</span>
          </div>
        </div>
        <div style="margin-top: 1.5rem;">
          <h4 style="margin-bottom: 0.5rem;">Milestone Deliverable Notes</h4>
          <p style="color: var(--text-secondary); line-height: 1.6;">${inv.description || 'Standard contract milestone billing.'}</p>
        </div>
      `;

      const footerHtml = `<button class="btn btn-secondary" onclick="Utils.hideModal()">Close</button>`;
      Utils.showModal(`Invoice: ${inv.invoice_number}`, bodyHtml, footerHtml);
    } catch (err) {
      Utils.toast(err.message, 'error');
    }
  },

  async approveInvoice(id, invoiceNumber) {
    const confirmed = await Utils.confirm(
      'Approve Invoice',
      `Certify invoice <strong>${invoiceNumber}</strong> for DoD Prompt Payment compliance?`
    );

    if (confirmed) {
      try {
        await API.approveInvoice(id, { action: 'approve' });
        Utils.toast(`Invoice ${invoiceNumber} approved!`, 'success');
        this.loadData();
      } catch (err) {
        Utils.toast(err.message, 'error');
      }
    }
  },

  async payInvoice(id, invoiceNumber, amount) {
    const confirmed = await Utils.confirm(
      'Process Disbursement',
      `Execute electronic fund transfer (ACH) for <strong>${invoiceNumber}</strong> in the amount of <strong>${Utils.formatCurrency(amount)}</strong>?`
    );

    if (confirmed) {
      try {
        await API.payInvoice(id, {
          payment_method: 'ach',
          reference_number: `ACH-${Date.now()}`,
        });
        Utils.toast(`Disbursement executed for ${invoiceNumber}`, 'success');
        this.loadData();
      } catch (err) {
        Utils.toast(err.message, 'error');
      }
    }
  },

  async showCreateModal() {
    let contracts = [];
    try {
      const cData = await API.getContracts({ limit: 100 });
      contracts = cData.contracts || [];
    } catch (e) {
      console.warn('Could not fetch contracts for invoice create');
    }

    const bodyHtml = `
      <form id="create-invoice-form" class="modal-form">
        <div class="form-row">
          <div class="form-group">
            <label>Invoice Number *</label>
            <input type="text" id="new-inv-num" required placeholder="e.g. INV-2026-0099">
          </div>
          <div class="form-group">
            <label>Contract *</label>
            <select id="new-inv-contract" required onchange="Invoices.onContractSelect(this.value)">
              <option value="">Select Contract</option>
              ${contracts.map(c => `<option value="${c.id}" data-vendor="${c.vendor}">${c.contract_number} — ${c.title}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>Amount (₹) *</label>
            <input type="number" id="new-inv-amount" required step="100" placeholder="100000">
          </div>
          <div class="form-group">
            <label>Due Date *</label>
            <input type="date" id="new-inv-due" required>
          </div>
        </div>

        <div class="form-group">
          <label>Description / Deliverable</label>
          <textarea id="new-inv-desc" rows="2" placeholder="Milestone completion description..."></textarea>
        </div>
      </form>
    `;

    const footerHtml = `
      <button class="btn btn-secondary" onclick="Utils.hideModal()">Cancel</button>
      <button class="btn btn-primary" onclick="Invoices.submitCreate()">Submit Invoice</button>
    `;

    Utils.showModal('Submit Contractor Invoice', bodyHtml, footerHtml);
  },

  async submitCreate() {
    const invNum = document.getElementById('new-inv-num').value.trim();
    const contractSelect = document.getElementById('new-inv-contract');
    const contractId = contractSelect.value;
    const amount = parseFloat(document.getElementById('new-inv-amount').value) || 0;
    const dueDate = document.getElementById('new-inv-due').value;
    const desc = document.getElementById('new-inv-desc').value.trim();

    if (!invNum || !contractId || !amount || !dueDate) {
      Utils.toast('Please fill in all required fields', 'error');
      return;
    }

    const selectedOption = contractSelect.options[contractSelect.selectedIndex];
    const vendorId = selectedOption ? selectedOption.getAttribute('data-vendor') : null;

    try {
      await API.createInvoice({
        invoice_number: invNum,
        contract_id: contractId,
        vendor_id: vendorId,
        amount,
        tax_amount: 0,
        total_amount: amount,
        issue_date: new Date().toISOString().split('T')[0],
        due_date: dueDate,
        description: desc,
        status: 'pending',
      });

      Utils.hideModal();
      Utils.toast('Invoice submitted for review!', 'success');
      this.loadData();
    } catch (err) {
      Utils.toast(err.message, 'error');
    }
  },

  // -- Chart rendering ------------------------------------------
  _renderCharts(invoices, summary) {
    if (!window.Chart) return;

    const fontMono = { family: "'JetBrains Mono', monospace", size: 11 };
    const grid     = 'rgba(255,255,255,0.06)';
    const tick     = '#888888';
    const tt       = { backgroundColor: '#111', borderColor: 'rgba(255,255,255,0.15)', borderWidth: 1, titleColor: '#fff', bodyColor: '#aaa' };
    const palette  = ['rgba(255,255,255,0.88)', 'rgba(190,190,190,0.65)', 'rgba(140,140,140,0.6)', 'rgba(90,90,90,0.6)', 'rgba(255,255,255,0.25)'];

    // Count by status
    const statusMap = {};
    const amountMap = {};
    invoices.forEach(inv => {
      const s = inv.status || 'unknown';
      statusMap[s] = (statusMap[s] || 0) + 1;
      amountMap[s] = (amountMap[s] || 0) + (inv.total_amount || 0);
    });

    const statusLabels = Object.keys(statusMap).map(s => s.replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase()));
    const statusCounts = Object.values(statusMap);
    const amountVals   = Object.values(amountMap).map(v => (v/1_000_000).toFixed(2));

    // Status doughnut
    const statusCanvas = document.getElementById('chart-invoice-status');
    if (statusCanvas) {
      if (this.charts.status) this.charts.status.destroy();
      this.charts.status = new Chart(statusCanvas, {
        type: 'doughnut',
        data: {
          labels: statusLabels,
          datasets: [{ data: statusCounts, backgroundColor: palette, borderColor: '#0a0a0a', borderWidth: 2, hoverOffset: 5 }],
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: {
            legend: { position: 'right', labels: { color: '#ccc', boxWidth: 10, font: fontMono, padding: 8 } },
            tooltip: { ...tt, callbacks: { label: ctx => ` ${ctx.label}: ${ctx.parsed} invoices` } },
          },
          cutout: '62%',
        },
      });
    }

    // Amount bar
    const amountCanvas = document.getElementById('chart-invoice-amounts');
    if (amountCanvas) {
      if (this.charts.amounts) this.charts.amounts.destroy();
      this.charts.amounts = new Chart(amountCanvas, {
        type: 'bar',
        data: {
          labels: statusLabels,
          datasets: [{
            label: 'Amount (Rs M)',
            data: amountVals,
            backgroundColor: palette,
            borderColor: ['#fff','#ccc','#999','#666','#fff'],
            borderWidth: 1,
            borderRadius: 4,
          }],
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: false }, tooltip: { ...tt, callbacks: { label: ctx => ` Rs${ctx.parsed.y}M` } } },
          scales: {
            x: { grid: { color: grid }, ticks: { color: tick, font: fontMono } },
            y: { grid: { color: grid }, ticks: { color: tick, font: fontMono, callback: v => `Rs${v}M` } },
          },
        },
      });
    }
  },
};
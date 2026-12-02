// ═══════════════════════════════════════════════════════════════
// 06_Social_Media_Analytics_Dashboard_with_Python_Scrap
// Utility Functions & UI Helpers
// ═══════════════════════════════════════════════════════════════

const Utils = {
  soundEnabled: false,

  // Format compact numbers (1.2M, 450K, etc.)
  formatCompact(num) {
    if (num === null || num === undefined) return '0';
    const n = Number(num);
    if (n >= 1_000_000_000) return (n / 1_000_000_000).toFixed(1) + 'B';
    if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
    if (n >= 1_000) return (n / 1_000).toFixed(1) + 'K';
    return n.toLocaleString();
  },

  // Format regular integer with commas
  formatNumber(num) {
    if (num === null || num === undefined) return '0';
    return Number(num).toLocaleString();
  },

  // Format date
  formatDate(dateStr) {
    if (!dateStr) return '—';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  },

  // Format relative time (e.g. 5m ago, 2h ago)
  formatRelativeTime(dateStr) {
    if (!dateStr) return '—';
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return 'just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return Utils.formatDate(dateStr);
  },

  // Platform Badge with brand color
  platformBadge(platform) {
    if (!platform) return '';
    const p = platform.toLowerCase();
    const colors = {
      twitter: { bg: 'rgba(29, 161, 242, 0.15)', text: '#1da1f2', icon: '𝕏' },
      youtube: { bg: 'rgba(255, 0, 0, 0.15)', text: '#ff4b4b', icon: '▶' },
      reddit: { bg: 'rgba(255, 69, 0, 0.15)', text: '#ff5722', icon: '●' },
      instagram: { bg: 'rgba(225, 48, 108, 0.15)', text: '#f06292', icon: '📷' },
      linkedin: { bg: 'rgba(0, 119, 181, 0.15)', text: '#00a0dc', icon: 'in' },
      tiktok: { bg: 'rgba(0, 242, 254, 0.15)', text: '#00f2fe', icon: '♬' }
    };
    const c = colors[p] || { bg: 'rgba(255,255,255,0.1)', text: '#fff', icon: '📱' };
    return `<span class="badge-platform" style="background:${c.bg}; color:${c.text}; border: 1px solid ${c.text}44;">
      <span style="font-weight:700; margin-right:4px;">${c.icon}</span> ${platform}
    </span>`;
  },

  // Sentiment Badge
  sentimentBadge(label, score) {
    const l = (label || 'Neutral').toLowerCase();
    const scoreStr = score !== undefined && score !== null ? ` (${score > 0 ? '+' : ''}${Number(score).toFixed(2)})` : '';
    if (l === 'positive') {
      return `<span class="badge badge-sentiment-positive">▲ Positive${scoreStr}</span>`;
    }
    if (l === 'negative') {
      return `<span class="badge badge-sentiment-negative">▼ Negative${scoreStr}</span>`;
    }
    return `<span class="badge badge-sentiment-neutral">● Neutral${scoreStr}</span>`;
  },

  // Engagement Rate Pill
  erBadge(er) {
    const val = Number(er) || 0;
    const color = val >= 6.0 ? '#10b981' : (val >= 3.5 ? '#3b82f6' : '#9ca3af');
    return `<span class="badge-er" style="color:${color}; background:${color}18; border:1px solid ${color}44;">
      ⚡ ${val.toFixed(2)}% ER
    </span>`;
  },

  // Role Formatter
  formatRole(role) {
    const map = {
      admin: 'Lead Data Scientist',
      analyst: 'Social Media Analyst',
      researcher: 'NLP Research Engineer',
      viewer: 'Guest Observer'
    };
    return map[role] || (role ? role.replace(/_/g, ' ').toUpperCase() : 'Analyst');
  },

  // User Initials
  getInitials(name) {
    if (!name) return 'SM';
    const parts = name.split(' ').filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  },

  // Debounce helper
  debounce(fn, delay = 300) {
    let timeout;
    return (...args) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => fn(...args), delay);
    };
  },

  // Spinner HTML
  spinner(text = 'Loading analytics telemetry...') {
    return `
      <div class="spinner-container">
        <div class="spinner"></div>
        <p class="spinner-text">${text}</p>
      </div>
    `;
  },

  // Toast Notification
  toast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const icons = {
      success: '✓',
      error: '✕',
      info: 'ℹ',
      warning: '⚠'
    };

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <span class="toast-icon">${icons[type] || '•'}</span>
      <span class="toast-message">${message}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('fade-out');
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  },

  // Modal Dialogs
  showModal(title, bodyHtml, footerHtml = '') {
    const overlay = document.getElementById('modal-overlay');
    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');
    const modalFooter = document.getElementById('modal-footer');

    if (!overlay || !modalTitle || !modalBody) return;

    modalTitle.textContent = title;
    modalBody.innerHTML = bodyHtml;
    if (modalFooter) {
      modalFooter.innerHTML = footerHtml;
      modalFooter.style.display = footerHtml ? 'flex' : 'none';
    }

    overlay.style.display = 'flex';
  },

  hideModal() {
    const overlay = document.getElementById('modal-overlay');
    if (overlay) overlay.style.display = 'none';
  },

  // Confirmation dialog
  confirm(title, message) {
    return new Promise((resolve) => {
      const bodyHtml = `<p style="color: var(--text-secondary); line-height: 1.6;">${message}</p>`;
      const footerHtml = `
        <button class="btn btn-secondary" id="confirm-cancel">Cancel</button>
        <button class="btn btn-danger" id="confirm-ok">Confirm</button>
      `;

      this.showModal(title, bodyHtml, footerHtml);

      const cancelBtn = document.getElementById('confirm-cancel');
      const okBtn = document.getElementById('confirm-ok');

      if (cancelBtn) {
        cancelBtn.addEventListener('click', () => {
          this.hideModal();
          resolve(false);
        });
      }

      if (okBtn) {
        okBtn.addEventListener('click', () => {
          this.hideModal();
          resolve(true);
        });
      }
    });
  },

  sound(type) {
    // Optional click sound helper
  }
};

window.Utils = Utils;

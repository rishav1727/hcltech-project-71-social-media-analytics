// ═══════════════════════════════════════════════════════════════
// 06_Social_Media_Analytics_Dashboard_with_Python_Scrap
// Main Application Shell & Client Router
// ═══════════════════════════════════════════════════════════════

const App = {
  currentPage: 'dashboard',

  init() {
    this.bindGlobalEvents();
    this.checkAuth();
  },

  bindGlobalEvents() {
    // 1. Login Form Submit
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
      loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('login-username').value.trim();
        const password = document.getElementById('login-password').value;
        const errorDiv = document.getElementById('login-error');
        const loginBtn = document.getElementById('login-btn');

        if (errorDiv) errorDiv.style.display = 'none';
        if (loginBtn) loginBtn.disabled = true;

        try {
          await API.login(username, password);
          this.checkAuth();
          Utils.toast(`Welcome back, ${username}!`, 'success');
        } catch (err) {
          if (errorDiv) {
            errorDiv.textContent = err.message || 'Invalid username or password';
            errorDiv.style.display = 'block';
          }
        } finally {
          if (loginBtn) loginBtn.disabled = false;
        }
      });
    }

    // 2. Logout Button
    const logoutBtn = document.getElementById('btn-logout');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        API.logout();
        App.showLogin();
        Utils.toast('Signed out successfully', 'info');
      });
    }

    // 3. Sidebar toggle
    const sidebarToggle = document.getElementById('sidebar-toggle');
    const sidebar = document.getElementById('sidebar');
    if (sidebarToggle && sidebar) {
      sidebarToggle.addEventListener('click', () => {
        sidebar.classList.toggle('collapsed');
      });
    }

    // 4. Modal Close
    const modalClose = document.getElementById('modal-close');
    const modalOverlay = document.getElementById('modal-overlay');
    if (modalClose) {
      modalClose.addEventListener('click', () => Utils.hideModal());
    }
    if (modalOverlay) {
      modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) Utils.hideModal();
      });
    }

    // 5. Global Search Bar
    const globalSearch = document.getElementById('global-search');
    if (globalSearch) {
      globalSearch.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          const query = globalSearch.value.trim();
          if (query) {
            window.location.hash = '#posts';
            setTimeout(() => {
              const postsSearch = document.getElementById('posts-search-input');
              if (postsSearch) {
                postsSearch.value = query;
                Posts.currentFilters.search = query;
                Posts.loadData();
              }
            }, 150);
          }
        }
      });
    }

    // 6. Hash Change Router
    window.addEventListener('hashchange', () => {
      this.handleRoute();
    });
  },

  checkAuth() {
    const token = API.getToken();
    const user = API.getCurrentUser();

    const loginScreen = document.getElementById('login-screen');
    const appShell = document.getElementById('app-shell');

    if (token && user) {
      if (loginScreen) loginScreen.style.display = 'none';
      if (appShell) appShell.style.display = 'flex';

      // Update sidebar user display
      const userNameEl = document.getElementById('user-name');
      const userRoleEl = document.getElementById('user-role');
      const userAvatarEl = document.getElementById('user-avatar');

      if (userNameEl) userNameEl.textContent = user.full_name || user.username;
      if (userRoleEl) userRoleEl.textContent = Utils.formatRole(user.role);
      if (userAvatarEl) userAvatarEl.textContent = Utils.getInitials(user.full_name || user.username);

      this.handleRoute();
    } else {
      this.showLogin();
    }
  },

  showLogin() {
    window.location.hash = '';
    const loginScreen = document.getElementById('login-screen');
    const appShell = document.getElementById('app-shell');
    if (loginScreen) loginScreen.style.display = 'flex';
    if (appShell) appShell.style.display = 'none';
  },

  handleRoute() {
    const hash = window.location.hash.replace('#', '') || 'dashboard';
    const pageContainer = document.getElementById('page-container');
    const pageTitle = document.getElementById('page-title');
    const pageSubtitle = document.getElementById('page-subtitle');

    if (!pageContainer) return;

    // Update active nav link
    document.querySelectorAll('.sidebar-nav .nav-item').forEach(link => {
      if (link.getAttribute('data-page') === hash) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });

    this.currentPage = hash;

    switch (hash) {
      case 'dashboard':
        if (pageTitle) pageTitle.textContent = 'Social Media Analytics Command Center';
        if (pageSubtitle) pageSubtitle.textContent = 'Real-time multi-platform telemetry, engagement velocity, and NLP sentiment tracking';
        Dashboard.render(pageContainer);
        break;

      case 'scraper':
        if (pageTitle) pageTitle.textContent = 'Python Web Scraper & Pipeline';
        if (pageSubtitle) pageSubtitle.textContent = 'Execute BeautifulSoup / Requests scraping engines, inspect stdout logs, and export datasets';
        Scraper.render(pageContainer);
        break;

      case 'posts':
        if (pageTitle) pageTitle.textContent = 'Social Posts & Content Feed';
        if (pageSubtitle) pageSubtitle.textContent = 'Explore scraped publications across Twitter/X, Reddit, YouTube, Instagram, and LinkedIn';
        Posts.render(pageContainer);
        break;

      case 'sentiment':
        if (pageTitle) pageTitle.textContent = 'NLP Sentiment & Emotion Analytics';
        if (pageSubtitle) pageSubtitle.textContent = 'Natural language emotion spectrum, polarity breakdown, and semantic driver keywords';
        Sentiment.render(pageContainer);
        break;

      case 'influencers':
        if (pageTitle) pageTitle.textContent = 'Influencers & Creators Directory';
        if (pageSubtitle) pageSubtitle.textContent = 'Track top creator accounts, follower metrics, audience tiers, and engagement ratios';
        Influencers.render(pageContainer);
        break;

      case 'dictionary':
        if (pageTitle) pageTitle.textContent = 'Data Dictionary & Dataset Specification';
        if (pageSubtitle) pageSubtitle.textContent = 'Course-aligned schema definitions, attributes, data types, and CSV export';
        DataDictionary.render(pageContainer);
        break;

      default:
        window.location.hash = '#dashboard';
        break;
    }
  },
};

window.App = App;

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});

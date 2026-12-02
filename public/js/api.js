// ═══════════════════════════════════════════════════════════════
// 06_Social_Media_Analytics_Dashboard_with_Python_Scrap
// Frontend API Client
// ═══════════════════════════════════════════════════════════════

const API = {
  BASE_URL: '/api',

  getToken() {
    return localStorage.getItem('token');
  },

  setToken(token) {
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
  },

  getCurrentUser() {
    const userStr = localStorage.getItem('user');
    try {
      return userStr ? JSON.parse(userStr) : null;
    } catch {
      return null;
    }
  },

  setCurrentUser(user) {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
    } else {
      localStorage.removeItem('user');
    }
  },

  async request(endpoint, options = {}) {
    const url = `${this.BASE_URL}${endpoint}`;
    const token = this.getToken();

    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      if (response.status === 401 && !endpoint.includes('/auth/login')) {
        this.setToken(null);
        this.setCurrentUser(null);
        window.location.hash = '#login';
        if (window.App && typeof window.App.showLogin === 'function') {
          window.App.showLogin();
        }
        throw new Error('Session expired. Please sign in again.');
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.message || `Request failed (${response.status})`);
      }

      return data;
    } catch (err) {
      console.error(`API Error [${endpoint}]:`, err);
      throw err;
    }
  },

  // ── Auth ───────────────────────────────────────────────────
  async login(username, password) {
    const data = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    this.setToken(data.token);
    this.setCurrentUser(data.user);
    return data;
  },

  async register(userData) {
    const data = await this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
    this.setToken(data.token);
    this.setCurrentUser(data.user);
    return data;
  },

  logout() {
    this.setToken(null);
    this.setCurrentUser(null);
  },

  async getMe() {
    return this.request('/auth/me');
  },

  // ── Dashboard ──────────────────────────────────────────────
  async getDashboardStats() {
    return this.request('/dashboard/stats');
  },

  async getDashboardActivity() {
    return this.request('/dashboard/activity');
  },

  // ── Posts & Content ────────────────────────────────────────
  async getPosts(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/posts${query ? '?' + query : ''}`);
  },

  async getPost(id) {
    return this.request(`/posts/${id}`);
  },

  async createPost(postData) {
    return this.request('/posts', {
      method: 'POST',
      body: JSON.stringify(postData),
    });
  },

  async deletePost(id) {
    return this.request(`/posts/${id}`, {
      method: 'DELETE',
    });
  },

  // ── Scraper & Pipeline ─────────────────────────────────────
  async runScraper(keyword, platform, limit) {
    return this.request('/scraper/run', {
      method: 'POST',
      body: JSON.stringify({ keyword, platform, limit }),
    });
  },

  async getScraperJobs() {
    return this.request('/scraper/jobs');
  },

  async getDataDictionary() {
    return this.request('/scraper/dictionary');
  },

  // ── Sentiment ──────────────────────────────────────────────
  async getSentimentMetrics() {
    return this.request('/sentiment/metrics');
  },

  // ── Influencers ────────────────────────────────────────────
  async getInfluencers(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/influencers${query ? '?' + query : ''}`);
  },

  async createInfluencer(data) {
    return this.request('/influencers', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
};

window.API = API;

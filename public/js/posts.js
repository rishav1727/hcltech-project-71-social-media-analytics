// ═══════════════════════════════════════════════════════════════
// 06_Social_Media_Analytics_Dashboard_with_Python_Scrap
// Social Posts Content Explorer Module
// ═══════════════════════════════════════════════════════════════

const Posts = {
  currentFilters: {
    search: '',
    platform: 'All',
    sentiment: 'All',
    sort_by: 'recent',
    page: 1,
    limit: 20
  },

  async render(container) {
    container.innerHTML = `
      <div class="module-header">
        <div class="module-title-group">
          <h2>Social Media Content Feed</h2>
          <p class="module-subtitle">Explore scraped social posts, monitor engagement metrics, and analyze audience reception</p>
        </div>
        <button class="btn btn-primary" onclick="Posts.showCreateModal()">
          <span>+ Ingest Custom Post</span>
        </button>
      </div>

      <!-- Filter Controls Bar -->
      <div class="filter-bar">
        <div class="search-box">
          <input type="text" id="posts-search-input" placeholder="Search by content, author, handle, or hashtag..." value="${this.currentFilters.search}">
        </div>
        <select id="posts-platform-filter" class="form-select">
          <option value="All">All Platforms</option>
          <option value="Twitter">Twitter / X</option>
          <option value="Reddit">Reddit</option>
          <option value="YouTube">YouTube</option>
          <option value="Instagram">Instagram</option>
          <option value="LinkedIn">LinkedIn</option>
        </select>
        <select id="posts-sentiment-filter" class="form-select">
          <option value="All">All Sentiments</option>
          <option value="Positive">Positive Sentiment</option>
          <option value="Neutral">Neutral Sentiment</option>
          <option value="Negative">Negative Sentiment</option>
        </select>
        <select id="posts-sort-filter" class="form-select">
          <option value="recent">Sort by: Most Recent</option>
          <option value="engagement">Sort by: Highest ER (%)</option>
          <option value="likes">Sort by: Most Liked</option>
          <option value="views">Sort by: Most Viewed</option>
        </select>
      </div>

      <!-- Posts Table Container -->
      <div class="card">
        <div class="card-body table-responsive" id="posts-table-container">
          ${Utils.spinner('Fetching social media database...')}
        </div>
      </div>
    `;

    this.bindEvents();
    await this.loadData();
  },

  bindEvents() {
    const searchInput = document.getElementById('posts-search-input');
    const platformSelect = document.getElementById('posts-platform-filter');
    const sentimentSelect = document.getElementById('posts-sentiment-filter');
    const sortSelect = document.getElementById('posts-sort-filter');

    if (searchInput) {
      searchInput.addEventListener('input', Utils.debounce(e => {
        this.currentFilters.search = e.target.value;
        this.currentFilters.page = 1;
        this.loadData();
      }, 350));
    }

    if (platformSelect) {
      platformSelect.addEventListener('change', e => {
        this.currentFilters.platform = e.target.value;
        this.currentFilters.page = 1;
        this.loadData();
      });
    }

    if (sentimentSelect) {
      sentimentSelect.addEventListener('change', e => {
        this.currentFilters.sentiment = e.target.value;
        this.currentFilters.page = 1;
        this.loadData();
      });
    }

    if (sortSelect) {
      sortSelect.addEventListener('change', e => {
        this.currentFilters.sort_by = e.target.value;
        this.currentFilters.page = 1;
        this.loadData();
      });
    }
  },

  async loadData() {
    const container = document.getElementById('posts-table-container');
    if (!container) return;

    try {
      const data = await API.getPosts(this.currentFilters);
      const posts = data.posts || [];

      if (!posts.length) {
        container.innerHTML = '<div class="empty-state"><p>No social media posts found matching filter criteria.</p></div>';
        return;
      }

      container.innerHTML = `
        <table class="data-table">
          <thead>
            <tr>
              <th>Post ID</th>
              <th>Platform</th>
              <th>Creator</th>
              <th>Post Content</th>
              <th>Interactions</th>
              <th>Engagement</th>
              <th>Sentiment</th>
              <th style="text-align: right;">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${posts.map(p => `
              <tr>
                <td><code style="color: #60a5fa; font-size: 0.75rem;">${p.post_id}</code></td>
                <td>${Utils.platformBadge(p.platform)}</td>
                <td>
                  <div style="font-weight: 600; font-size: 0.85rem;">${p.author_name}</div>
                  <div style="color: #94a3b8; font-size: 0.72rem; font-family: var(--font-mono);">@${p.author_username}</div>
                </td>
                <td style="max-width: 280px; font-size: 0.82rem; line-height: 1.45;">
                  <div style="color: #e2e8f0; margin-bottom: 4px;">
                    ${p.content.length > 90 ? p.content.substring(0, 90) + '...' : p.content}
                  </div>
                  <small style="color: #60a5fa; font-family: var(--font-mono); font-size: 0.72rem;">${p.hashtags || ''}</small>
                </td>
                <td>
                  <div style="font-size: 0.8rem; font-weight: 600; color: #fff;">
                    ❤️ ${Utils.formatCompact(p.likes_count)} · 🔄 ${Utils.formatCompact(p.shares_count)} · 💬 ${Utils.formatCompact(p.comments_count)}
                  </div>
                  <small style="color: #94a3b8; font-size: 0.72rem;">${Utils.formatCompact(p.views_count)} impressions</small>
                </td>
                <td>${Utils.erBadge(p.engagement_rate)}</td>
                <td>${Utils.sentimentBadge(p.sentiment_label, p.sentiment_score)}</td>
                <td style="text-align: right; white-space: nowrap;">
                  <button class="btn btn-sm btn-secondary" onclick="Posts.viewDetails('${p.id}')">View</button>
                  <button class="btn btn-sm btn-danger" onclick="Posts.deletePost('${p.id}', '${p.post_id}')">✕</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <!-- Pagination summary -->
        <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 1rem; font-size: 0.8rem; color: #94a3b8; font-family: var(--font-mono);">
          <span>Showing page ${data.page} of ${data.totalPages || 1} (${data.total} total records)</span>
          <div style="display: flex; gap: 6px;">
            <button class="btn btn-sm btn-secondary" ${data.page <= 1 ? 'disabled' : ''} onclick="Posts.setPage(${data.page - 1})">← Prev</button>
            <button class="btn btn-sm btn-secondary" ${data.page >= data.totalPages ? 'disabled' : ''} onclick="Posts.setPage(${data.page + 1})">Next →</button>
          </div>
        </div>
      `;
    } catch (err) {
      container.innerHTML = `<p class="text-danger">Failed to load posts: ${err.message}</p>`;
    }
  },

  setPage(page) {
    this.currentFilters.page = page;
    this.loadData();
  },

  async viewDetails(id) {
    try {
      const p = await API.getPost(id);
      const bodyHtml = `
        <div class="post-detail-modal">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 1rem;">
            <div style="display: flex; align-items: center; gap: 8px;">
              ${Utils.platformBadge(p.platform)}
              <code style="color: #94a3b8;">${p.post_id}</code>
            </div>
            <div>${Utils.sentimentBadge(p.sentiment_label, p.sentiment_score)}</div>
          </div>

          <div style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); padding: 1.25rem; border-radius: 8px; margin-bottom: 1.25rem;">
            <p style="font-size: 1rem; line-height: 1.6; color: #fff; margin: 0 0 10px 0;">${p.content}</p>
            <div style="color: #38bdf8; font-family: var(--font-mono); font-size: 0.82rem;">${p.hashtags || ''}</div>
          </div>

          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">Creator</span>
              <span class="detail-value"><strong>${p.author_name}</strong> (@${p.author_username})</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Follower Reach</span>
              <span class="detail-value font-mono">${Utils.formatNumber(p.author_followers)}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Engagement Rate</span>
              <span class="detail-value text-emerald font-bold">${p.engagement_rate}% ER</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Total Impressions</span>
              <span class="detail-value font-bold">${Utils.formatNumber(p.views_count)}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Likes / Upvotes</span>
              <span class="detail-value font-bold">${Utils.formatNumber(p.likes_count)}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Shares / Retweets</span>
              <span class="detail-value font-bold">${Utils.formatNumber(p.shares_count)}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Comments</span>
              <span class="detail-value font-bold">${Utils.formatNumber(p.comments_count)}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Published Timestamp</span>
              <span class="detail-value font-mono">${Utils.formatDate(p.published_at)}</span>
            </div>
          </div>
        </div>
      `;

      const footerHtml = `<button class="btn btn-secondary" onclick="Utils.hideModal()">Close</button>`;
      Utils.showModal(`Post Analytics: ${p.post_id}`, bodyHtml, footerHtml);
    } catch (err) {
      Utils.toast(err.message, 'error');
    }
  },

  showCreateModal() {
    const bodyHtml = `
      <form id="create-post-form" class="modal-form">
        <div class="form-row">
          <div class="form-group">
            <label>Social Platform *</label>
            <select id="new-post-platform" required>
              <option value="Twitter">Twitter / X</option>
              <option value="Reddit">Reddit</option>
              <option value="YouTube">YouTube</option>
              <option value="Instagram">Instagram</option>
              <option value="LinkedIn">LinkedIn</option>
            </select>
          </div>
          <div class="form-group">
            <label>Creator Handle *</label>
            <input type="text" id="new-post-username" required placeholder="e.g. data_analyst">
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>Creator Display Name</label>
            <input type="text" id="new-post-name" placeholder="e.g. Data Analyst Hub">
          </div>
          <div class="form-group">
            <label>Audience / Followers</label>
            <input type="number" id="new-post-followers" value="50000">
          </div>
        </div>

        <div class="form-group">
          <label>Post Content / Tweet Text *</label>
          <textarea id="new-post-content" required rows="3" placeholder="Enter post content or caption..."></textarea>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>Hashtags (Comma-separated)</label>
            <input type="text" id="new-post-hashtags" placeholder="#AI, #Python, #Analytics">
          </div>
          <div class="form-group">
            <label>Impressions / Views</label>
            <input type="number" id="new-post-views" value="10000">
          </div>
        </div>

        <div class="form-row" style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px;">
          <div class="form-group">
            <label>Likes</label>
            <input type="number" id="new-post-likes" value="450">
          </div>
          <div class="form-group">
            <label>Shares / Retweets</label>
            <input type="number" id="new-post-shares" value="85">
          </div>
          <div class="form-group">
            <label>Comments</label>
            <input type="number" id="new-post-comments" value="32">
          </div>
        </div>
      </form>
    `;

    const footerHtml = `
      <button class="btn btn-secondary" onclick="Utils.hideModal()">Cancel</button>
      <button class="btn btn-primary" onclick="Posts.submitCreate()">Ingest Post</button>
    `;

    Utils.showModal('Ingest Custom Social Media Post', bodyHtml, footerHtml);
  },

  async submitCreate() {
    const platform = document.getElementById('new-post-platform').value;
    const author_username = document.getElementById('new-post-username').value.trim();
    const author_name = document.getElementById('new-post-name').value.trim() || author_username;
    const author_followers = parseInt(document.getElementById('new-post-followers').value) || 1000;
    const content = document.getElementById('new-post-content').value.trim();
    const hashtags = document.getElementById('new-post-hashtags').value.trim();
    const views_count = parseInt(document.getElementById('new-post-views').value) || 5000;
    const likes_count = parseInt(document.getElementById('new-post-likes').value) || 0;
    const shares_count = parseInt(document.getElementById('new-post-shares').value) || 0;
    const comments_count = parseInt(document.getElementById('new-post-comments').value) || 0;

    if (!platform || !content) {
      Utils.toast('Platform and content are required', 'error');
      return;
    }

    try {
      await API.createPost({
        platform,
        author_username,
        author_name,
        author_followers,
        content,
        hashtags,
        views_count,
        likes_count,
        shares_count,
        comments_count
      });

      Utils.hideModal();
      Utils.toast('Social post ingested successfully!', 'success');
      this.loadData();
    } catch (err) {
      Utils.toast(err.message, 'error');
    }
  },

  async deletePost(id, postId) {
    const confirmed = await Utils.confirm(
      'Delete Social Post',
      `Are you sure you want to delete post <strong>${postId}</strong> from the analytics database?`
    );

    if (confirmed) {
      try {
        await API.deletePost(id);
        Utils.toast(`Post ${postId} deleted`, 'info');
        this.loadData();
      } catch (err) {
        Utils.toast(err.message, 'error');
      }
    }
  }
};

window.Posts = Posts;

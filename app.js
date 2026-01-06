// ========================
// Configuration
// ========================
// Get API key from environment variable or use default for development
const API_KEY = import.meta.env.VITE_NEWS_API_KEY || '5c6f2c11c5234c758446eab070295264';
const API_BASE_URL = 'https://newsapi.org/v2';

// DOM Elements
const newsContainer = document.getElementById('news-container');
const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');
const navLinks = document.querySelectorAll('.nav-link');
const loadingElement = document.getElementById('loading');
const errorElement = document.getElementById('error-message');

// State
let currentCategory = 'general';
let currentSearchQuery = '';
let searchDebounceTimer = null;
const DEBOUNCE_DELAY = 500; // 500ms delay

// ========================
// API Functions
// ========================

/**
 * Fetch news articles from NewsAPI
 * @param {string} endpoint - The API endpoint (e.g., 'top-headlines')
 * @param {object} params - Query parameters
 * @returns {Promise<Array>} Array of article objects
 */
async function fetchNews(endpoint, params = {}) {
    try {
        showLoading(true);
        hideError();

        // Build query string
        const queryParams = new URLSearchParams({
            apiKey: API_KEY,
            ...params
        });

        const url = `${API_BASE_URL}/${endpoint}?${queryParams}`;

        const response = await fetch(url);

        if (!response.ok) {
            if (response.status === 401) {
                throw new Error('API Key Error: Invalid or expired API key. Please check your configuration.');
            } else if (response.status === 429) {
                throw new Error('Rate Limited: Too many requests. Please wait a moment and try again.');
            } else if (response.status === 404) {
                throw new Error('Not Found: The requested endpoint does not exist.');
            } else {
                throw new Error(`Server Error (${response.status}): Unable to fetch news at the moment.`);
            }
        }

        const data = await response.json();

        if (data.status !== 'ok') {
            if (data.code === 'parameterInvalid') {
                throw new Error('Invalid Parameters: Please check your search query or category.');
            } else if (data.code === 'sourcesNotFound') {
                throw new Error('No sources found for this query. Try a different search term.');
            } else {
                throw new Error(data.message || 'Failed to fetch news. Please try again.');
            }
        }

        return data.articles || [];
    } catch (error) {
        console.error('Error fetching news:', error);
        
        // Handle network errors
        let userMessage = error.message;
        if (error instanceof TypeError && error.message.includes('fetch')) {
            userMessage = 'Network Error: Unable to connect. Please check your internet connection.';
        }
        
        showError(userMessage);
        renderNews([]);
        return [];
    } finally {
        showLoading(false);
    }
}

/**
 * Fetch top headlines by category
 * @param {string} category - News category
 * @returns {Promise<Array>} Array of articles
 */
async function fetchTopHeadlines(category = 'general') {
    return await fetchNews('top-headlines', {
        category: category,
        language: 'en',
        pageSize: 20
    });
}

/**
 * Search news articles
 * @param {string} query - Search query
 * @returns {Promise<Array>} Array of articles
 */
async function searchNews(query) {
    if (!query.trim()) {
        await loadNewsByCategory(currentCategory);
        return;
    }

    return await fetchNews('everything', {
        q: query,
        language: 'en',
        sortBy: 'publishedAt',
        pageSize: 20
    });
}

// ========================
// Render Functions
// ========================

/**
 * Create an HTML card for a single article
 * @param {object} article - Article object from API
 * @returns {HTMLElement} News card element
 */
function createNewsCard(article) {
    const {
        title,
        description,
        urlToImage,
        url,
        source,
        publishedAt,
        content
    } = article;

    // Create card container
    const card = document.createElement('article');
    card.className = 'news-card';

    // Format date
    const date = new Date(publishedAt);
    const formattedDate = date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });

    // Create card HTML
    card.innerHTML = `
        ${urlToImage ? `<img src="${escapeHtml(urlToImage)}" alt="${escapeHtml(title)}" class="news-card-image" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22400%22 height=%22200%22%3E%3Crect fill=%22%23e5e7eb%22 width=%22400%22 height=%22200%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 dominant-baseline=%22middle%22 text-anchor=%22middle%22 font-family=%22sans-serif%22 font-size=%2218%22 fill=%22%236b7280%22%3EImage unavailable%3C/text%3E%3C/svg%3E'">` : `<div class="news-card-image" style="display: flex; align-items: center; justify-content: center; background-color: #f3f4f6; color: #9ca3af;">No image</div>`}
        <div class="news-card-content">
            <span class="news-card-category">${escapeHtml(source.name)}</span>
            <h3 class="news-card-title">${escapeHtml(title)}</h3>
            <p class="news-card-description">${escapeHtml(description || 'No description available')}</p>
            <div class="news-card-meta">
                <span class="news-card-source">${escapeHtml(source.name)}</span>
                <span class="news-card-date">${formattedDate}</span>
            </div>
            <a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" class="news-card-link">
                Read Full Article →
            </a>
        </div>
    `;

    return card;
}

/**
 * Render articles to the news container
 * @param {Array} articles - Array of article objects
 */
function renderNews(articles) {
    newsContainer.innerHTML = '';

    if (articles.length === 0) {
        newsContainer.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 3rem 1rem;">
                <p style="font-size: 1.125rem; color: #6b7280;">No articles found. Try a different search or category.</p>
            </div>
        `;
        return;
    }

    articles.forEach(article => {
        const newsCard = createNewsCard(article);
        newsContainer.appendChild(newsCard);
    });
}

// ========================
// Loading & Error States
// ========================

/**
 * Show or hide loading indicator
 * @param {boolean} show - Whether to show loading
 */
function showLoading(show = true) {
    if (show) {
        loadingElement.classList.add('active');
    } else {
        loadingElement.classList.remove('active');
    }
}

/**
 * Show error message with retry option
 * @param {string} message - Error message
 */
function showError(message) {
    const retryButton = `<button id="retry-btn" class="retry-btn" aria-label="Retry loading news">Retry</button>`;
    errorElement.innerHTML = `
        <div class="error-content">
            <span class="error-icon">⚠️</span>
            <div class="error-text">
                <strong>Unable to Load News</strong>
                <p>${escapeHtml(message)}</p>
            </div>
        </div>
        ${retryButton}
    `;
    errorElement.classList.add('active');
    
    // Add retry button listener
    const retryBtn = document.getElementById('retry-btn');
    if (retryBtn) {
        retryBtn.addEventListener('click', () => {
            hideError();
            loadNewsByCategory(currentCategory);
        });
    }
}

/**
 * Hide error message
 */
function hideError() {
    errorElement.classList.remove('active');
    errorElement.innerHTML = '';
}

// ========================
// Data Loading Functions
// ========================

/**
 * Load news by category
 * @param {string} category - News category
 */
async function loadNewsByCategory(category) {
    currentCategory = category;
    currentSearchQuery = '';
    searchInput.value = '';

    const articles = await fetchTopHeadlines(category);
    renderNews(articles);

    // Update active nav link
    updateActiveNavLink(category);
}

/**
 * Load search results
 * @param {string} query - Search query
 */
async function loadSearchResults(query) {
    currentSearchQuery = query;

    const articles = await searchNews(query);
    renderNews(articles);

    // Clear active nav link
    navLinks.forEach(link => link.classList.remove('active'));
}

// ========================
// Event Listeners
// ========================

/**
 * Update active nav link styling
 * @param {string} category - Active category
 */
function updateActiveNavLink(category) {
    navLinks.forEach(link => {
        if (link.getAttribute('data-category') === category) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

// Category button click handlers
navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const category = link.getAttribute('data-category');
        loadNewsByCategory(category);
    });
});

// Debounced search function
const debouncedSearch = debounce((query) => {
    if (query) {
        loadSearchResults(query);
    } else {
        // If search is cleared, reload current category
        loadNewsByCategory(currentCategory);
    }
}, DEBOUNCE_DELAY);

// Search input handler - triggers on every keystroke but debounces API call
searchInput.addEventListener('input', (e) => {
    const query = e.target.value.trim();
    debouncedSearch(query);
});

// Search form submit handler - for immediate search on Enter key
searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const query = searchInput.value.trim();
    // Clear the debounce timer to search immediately
    clearTimeout(searchDebounceTimer);
    if (query) {
        loadSearchResults(query);
    }
});

// ========================
// Utility Functions
// ========================

/**
 * Debounce function to delay API calls
 * @param {function} func - Function to debounce
 * @param {number} delay - Delay in milliseconds
 * @returns {function} Debounced function
 */
function debounce(func, delay) {
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(searchDebounceTimer);
            func(...args);
        };
        clearTimeout(searchDebounceTimer);
        searchDebounceTimer = setTimeout(later, delay);
    };
}

/**
 * Escape HTML special characters to prevent XSS
 * @param {string} text - Text to escape
 * @returns {string} Escaped text
 */
function escapeHtml(text) {
    if (!text) return '';
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, char => map[char]);
}

// ========================
// Initialize App
// ========================

/**
 * Initialize the news app
 */
async function initApp() {
    console.log('News Navigator App initialized');
    await loadNewsByCategory('general');
}

// Start the app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}

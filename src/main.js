import { fetchReleases, getDateRange } from './data.js';

// ===== STATE =====
let releases = [];
let currentType = 'all';
let currentLang = 'all';
let currentPeriod = 'this-week';
let heroIndex = 0;
let heroInterval = null;

// Cache to avoid re-fetching
const cache = {};

// ===== DOM =====
const contentGrid = document.getElementById('contentGrid');
const emptyState = document.getElementById('emptyState');
const resultsCount = document.getElementById('resultsCount');
const heroBackdrop = document.getElementById('heroBackdrop');
const heroTitle = document.getElementById('heroTitle');
const heroDesc = document.getElementById('heroDesc');
const heroBadge = document.getElementById('heroBadge');
const heroMeta = document.getElementById('heroMeta');
const heroNav = document.getElementById('heroNav');
const typeNav = document.getElementById('typeNav');
const langFilters = document.getElementById('langFilters');
const timeNav = document.getElementById('timeNav');
const timeRangeLabel = document.getElementById('timeRangeLabel');
const headerDateLabel = document.getElementById('headerDateLabel');

// ===== INIT =====
async function init() {
    setupListeners();
    await loadPeriod('this-week');
}

// ===== LOAD PERIOD =====
async function loadPeriod(period) {
    currentPeriod = period;

    // Update time nav active state
    timeNav.querySelectorAll('.time-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.period === period);
    });

    // Show date range
    const { label } = getDateRange(period);
    timeRangeLabel.textContent = label;
    headerDateLabel.textContent = label;

    // Show loading
    contentGrid.innerHTML = `
        <div style="grid-column:1/-1;text-align:center;padding:60px;color:#9898ac;">
            <i class="fas fa-spinner fa-spin" style="font-size:2rem;margin-bottom:16px;display:block;"></i>
            Loading ${period.replace('-', ' ')} releases...
        </div>`;
    emptyState.style.display = 'none';

    // Check cache
    if (cache[period]) {
        releases = cache[period];
    } else {
        releases = await fetchReleases(period);
        cache[period] = releases;
    }

    render();
    updateHero();
}

// ===== EVENT LISTENERS =====
function setupListeners() {
    // Type nav (Movies / Series / All)
    typeNav.addEventListener('click', (e) => {
        const btn = e.target.closest('.nav-pill');
        if (!btn) return;
        typeNav.querySelectorAll('.nav-pill').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentType = btn.dataset.filter;
        render();
        updateHero();
    });

    // Language chips
    langFilters.addEventListener('click', (e) => {
        const btn = e.target.closest('.chip');
        if (!btn) return;
        langFilters.querySelectorAll('.chip').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentLang = btn.dataset.lang;
        render();
        updateHero();
    });

    // Time period navigation
    timeNav.addEventListener('click', (e) => {
        const btn = e.target.closest('.time-btn');
        if (!btn) return;
        loadPeriod(btn.dataset.period);
    });
}

// ===== FILTERING =====
function getFiltered() {
    return releases.filter(item => {
        const typeOk = currentType === 'all' || item.type === currentType;
        const langOk = currentLang === 'all' || item.language === currentLang;
        return typeOk && langOk;
    });
}

// ===== RENDER GRID =====
function render() {
    const filtered = getFiltered();

    if (filtered.length === 0) {
        contentGrid.style.display = 'none';
        emptyState.style.display = 'block';
        resultsCount.textContent = '0 results';
        return;
    }

    contentGrid.style.display = 'grid';
    emptyState.style.display = 'none';
    resultsCount.textContent = `${filtered.length} release${filtered.length > 1 ? 's' : ''}`;

    contentGrid.innerHTML = filtered.map(item => cardHTML(item)).join('');
}

function cardHTML(item) {
    const fallbackImg = 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800&h=450&fit=crop';
    const hasRating = item.rating && item.rating !== '—' && item.rating !== '0.0';
    const ratingHTML = hasRating
        ? `<span class="card-rating"><i class="fas fa-star"></i> ${item.rating}${item.voteCount > 0 ? ` <small style="opacity:0.6;font-weight:400">(${item.voteCount})</small>` : ''}</span>`
        : `<span class="card-rating" style="color:var(--text-muted)"><i class="far fa-star"></i> New</span>`;

    return `
        <article class="card">
            <div class="card-image">
                <img src="${item.image || fallbackImg}" alt="${item.title}" loading="lazy" onerror="this.src='${fallbackImg}'">
                <div class="card-overlay"></div>
                <div class="card-badges">
                    <span class="card-type ${item.type}">${item.type === 'movie' ? 'Movie' : 'Series'}</span>
                    <span class="card-platform-badge ${item.platform}">${item.platformLabel}</span>
                </div>
            </div>
            <div class="card-body">
                <div class="card-title-row">
                    <h3 class="card-title">${item.title}</h3>
                    <span class="card-platform-inline ${item.platform}">${item.platformLabel}</span>
                </div>
                <div class="card-genre">${item.genre}</div>
                <p class="card-desc">${item.description}</p>
                <div class="card-footer">
                    <span class="card-lang"><i class="fas fa-globe"></i> ${item.language}</span>
                    <span class="card-date"><i class="far fa-calendar"></i> ${item.releaseDate}</span>
                    ${ratingHTML}
                </div>
            </div>
        </article>
    `;
}

// ===== HERO SPOTLIGHT =====
function getHeroItems() {
    const filtered = getFiltered();
    // Pick top 5 (prefer items with images and ratings)
    return filtered
        .filter(i => i.image)
        .slice(0, 5);
}

function updateHero() {
    const items = getHeroItems();
    if (items.length === 0) {
        heroBackdrop.style.backgroundImage = 'none';
        heroTitle.textContent = 'No releases found';
        heroDesc.textContent = 'Try a different time period or filter';
        heroBadge.innerHTML = '';
        heroMeta.innerHTML = '';
        heroNav.innerHTML = '';
        if (heroInterval) clearInterval(heroInterval);
        return;
    }

    heroIndex = 0;
    renderHero(items);
    renderHeroDots(items);

    // Restart auto-rotation
    if (heroInterval) clearInterval(heroInterval);
    heroInterval = setInterval(() => {
        heroIndex = (heroIndex + 1) % items.length;
        renderHero(items);
    }, 5000);
}

function renderHero(items) {
    const item = items[heroIndex];
    const fallback = 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=1200&h=600&fit=crop';

    heroBackdrop.style.backgroundImage = `url(${item.image || fallback})`;
    heroTitle.textContent = item.title;
    heroDesc.textContent = item.description;

    heroBadge.className = `hero-badge ${item.type}`;
    heroBadge.innerHTML = `<i class="fas fa-${item.type === 'movie' ? 'film' : 'tv'}"></i> ${item.type === 'movie' ? 'Movie' : 'Web Series'}`;

    heroMeta.innerHTML = `
        <span class="hero-meta-item rating"><i class="fas fa-star"></i> ${item.rating}</span>
        <span class="hero-meta-item"><i class="fas fa-tag"></i> ${item.genre}</span>
        <span class="hero-meta-item"><i class="far fa-calendar"></i> ${item.releaseDate}</span>
        <span class="hero-meta-item"><i class="fas fa-globe"></i> ${item.language}</span>
        <span class="hero-meta-item platform-badge ${item.platform}">${item.platformLabel}</span>
    `;

    heroNav.querySelectorAll('.hero-dot').forEach((dot, i) => {
        dot.classList.toggle('active', i === heroIndex);
    });
}

function renderHeroDots(items) {
    heroNav.innerHTML = items.map((_, i) =>
        `<button class="hero-dot ${i === 0 ? 'active' : ''}" data-index="${i}"></button>`
    ).join('');

    heroNav.addEventListener('click', (e) => {
        const dot = e.target.closest('.hero-dot');
        if (!dot) return;
        heroIndex = parseInt(dot.dataset.index);
        renderHero(items);
    });
}

// ===== LAUNCH =====
init();

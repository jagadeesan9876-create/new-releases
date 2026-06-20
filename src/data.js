// ============================================================
// TMDB API - VERIFIED DATA | PAST + PRESENT + FUTURE
// ============================================================

const TMDB_TOKEN = 'eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI4Nzg5YzZiNTIxYzBjMTdmNTgwOWZjYTM0ZTkyMDE0MyIsIm5iZiI6MTc4MTkyNjE5Ny4yOTc5OTk5LCJzdWIiOiI2YTM2MDkzNWFmMTUxZmI5NjMyZDE5ODkiLCJzY29wZXMiOlsiYXBpX3JlYWQiXSwidmVyc2lvbiI6MX0.cIRD5ZoQ2fOnsRa2wdL0AZjsjZA4MzGQCyjBwaGH61I';

const TMDB_BASE = 'https://api.themoviedb.org/3';
const IMG_BACKDROP = 'https://image.tmdb.org/t/p/w1280';
const IMG_POSTER = 'https://image.tmdb.org/t/p/w500';

// Authenticated fetch
async function tmdbFetch(url) {
    const res = await fetch(url, {
        headers: {
            'Authorization': `Bearer ${TMDB_TOKEN}`,
            'Content-Type': 'application/json'
        }
    });
    if (!res.ok) throw new Error(`TMDB ${res.status}`);
    return res.json();
}

// ===== LANGUAGES =====
const INDIAN_LANGS = ['hi', 'ta', 'te', 'ml', 'kn', 'mr', 'bn', 'pa', 'ur', 'gu'];
const LANG_MAP = {
    en: 'english', hi: 'hindi', ta: 'tamil', te: 'telugu',
    ml: 'malayalam', kn: 'kannada', mr: 'marathi', bn: 'bengali',
    pa: 'punjabi', ur: 'urdu', gu: 'gujarati', ko: 'korean',
    ja: 'japanese', es: 'spanish', fr: 'french', de: 'german',
    zh: 'chinese', pt: 'portuguese', it: 'italian'
};

// ===== OTT PROVIDERS (India) =====
const PROVIDER_MAP = {
    8: { name: 'Netflix', key: 'netflix' },
    119: { name: 'Prime Video', key: 'prime' },
    122: { name: 'Hotstar', key: 'hotstar' },
    220: { name: 'JioCinema', key: 'jiocinema' },
    237: { name: 'SonyLIV', key: 'sonyliv' },
    350: { name: 'Apple TV+', key: 'apple' },
    337: { name: 'Disney+ Hotstar', key: 'hotstar' },
    531: { name: 'Paramount+', key: 'streaming' },
    307: { name: 'Zee5', key: 'zee5' },
    232: { name: 'Voot', key: 'streaming' },
    218: { name: 'Eros Now', key: 'streaming' },
    309: { name: 'Sun NXT', key: 'streaming' },
    533: { name: 'Aha', key: 'streaming' },
    584: { name: 'Hoichoi', key: 'streaming' },
    192: { name: 'YouTube', key: 'streaming' },
    283: { name: 'Crunchyroll', key: 'streaming' },
    11: { name: 'MUBI', key: 'streaming' },
};

// ===== GENRES =====
const MOVIE_GENRES = {
    28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy',
    80: 'Crime', 99: 'Documentary', 18: 'Drama', 10751: 'Family',
    14: 'Fantasy', 36: 'History', 27: 'Horror', 10402: 'Music',
    9648: 'Mystery', 10749: 'Romance', 878: 'Sci-Fi', 10770: 'TV Movie',
    53: 'Thriller', 10752: 'War', 37: 'Western'
};
const TV_GENRES = {
    10759: 'Action & Adventure', 16: 'Animation', 35: 'Comedy',
    80: 'Crime', 99: 'Documentary', 18: 'Drama', 10751: 'Family',
    10762: 'Kids', 9648: 'Mystery', 10764: 'Reality',
    10765: 'Sci-Fi & Fantasy', 10767: 'Talk', 10768: 'War & Politics', 37: 'Western'
};

function getGenres(ids, type) {
    const map = type === 'movie' ? MOVIE_GENRES : TV_GENRES;
    return ids.slice(0, 2).map(id => map[id] || '').filter(Boolean).join(' · ') || 'Drama';
}

// ===== DATE UTILITIES =====
function toISO(d) { return d.toISOString().slice(0, 10); }
function fmtFull(str) {
    if (!str) return '—';
    return new Date(str).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' });
}
function fmtShort(d) { return d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }); }

// ===== TIME PERIOD CALCULATIONS =====
export function getDateRange(period) {
    const now = new Date();
    const day = now.getDay(); // 0=Sun, 1=Mon, ..., 6=Sat

    let start, end, label;

    switch (period) {
        case 'last-week': {
            // Last Sunday to last Saturday
            const thisSunday = new Date(now);
            thisSunday.setDate(now.getDate() - day);
            const lastSunday = new Date(thisSunday);
            lastSunday.setDate(thisSunday.getDate() - 7);
            const lastSaturday = new Date(lastSunday);
            lastSaturday.setDate(lastSunday.getDate() + 6);
            start = lastSunday;
            end = lastSaturday;
            label = `${fmtShort(start)} – ${fmtShort(end)}`;
            break;
        }
        case 'this-week': {
            // This Sunday to this Saturday
            const sunday = new Date(now);
            sunday.setDate(now.getDate() - day);
            const saturday = new Date(sunday);
            saturday.setDate(sunday.getDate() + 6);
            start = sunday;
            end = saturday;
            label = `${fmtShort(start)} – ${fmtShort(end)}`;
            break;
        }
        case 'next-week': {
            // Next Sunday to next Saturday
            const nextSunday = new Date(now);
            nextSunday.setDate(now.getDate() - day + 7);
            const nextSaturday = new Date(nextSunday);
            nextSaturday.setDate(nextSunday.getDate() + 6);
            start = nextSunday;
            end = nextSaturday;
            label = `${fmtShort(start)} – ${fmtShort(end)}`;
            break;
        }
        case 'this-month': {
            start = new Date(now.getFullYear(), now.getMonth(), 1);
            end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
            label = now.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
            break;
        }
        case 'last-month': {
            start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
            end = new Date(now.getFullYear(), now.getMonth(), 0);
            label = new Date(now.getFullYear(), now.getMonth() - 1, 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
            break;
        }
        case 'upcoming': {
            start = new Date(now);
            start.setDate(now.getDate() + 1); // tomorrow
            end = new Date(now);
            end.setDate(now.getDate() + 90); // next 90 days
            label = `Next 90 days (${fmtShort(start)} – ${fmtShort(end)})`;
            break;
        }
        default: {
            start = new Date(now);
            end = new Date(now);
            end.setDate(now.getDate() + 7);
            label = 'This Week';
        }
    }

    return { start: toISO(start), end: toISO(end), label };
}

// ===== FETCH WATCH PROVIDERS =====
async function getWatchProviders(id, type) {
    try {
        const data = await tmdbFetch(`${TMDB_BASE}/${type}/${id}/watch/providers`);
        const region = data.results?.IN || data.results?.US;
        if (!region) return null;
        const providers = region.flatrate || region.buy || region.rent || [];
        if (providers.length === 0) return null;
        const provider = providers[0];
        const mapped = PROVIDER_MAP[provider.provider_id];
        if (mapped) return mapped;

        // Fallback: clean up provider name (sometimes TMDB returns URLs instead of names)
        let name = provider.provider_name || '';
        if (name.startsWith('http')) {
            // Extract domain name: https://www.sonyliv.com/... → SonyLIV
            try {
                const domain = new URL(name).hostname.replace('www.', '').split('.')[0];
                name = DOMAIN_TO_NAME[domain] || domain.charAt(0).toUpperCase() + domain.slice(1);
            } catch (e) {
                name = 'OTT';
            }
        }
        return { name, key: 'streaming' };
    } catch (e) { return null; }
}

// Domain to friendly name mapping
const DOMAIN_TO_NAME = {
    sonyliv: 'SonyLIV',
    netflix: 'Netflix',
    hotstar: 'Hotstar',
    primevideo: 'Prime Video',
    jiocinema: 'JioCinema',
    zee5: 'Zee5',
    mxplayer: 'MX Player',
    voot: 'Voot',
    erosnow: 'Eros Now',
    hoichoi: 'Hoichoi',
    aha: 'Aha',
    sunnxt: 'Sun NXT',
    manoramamax: 'ManoramaMAX',
    lionsgateplay: 'Lionsgate Play',
    discoveryplus: 'Discovery+',
    appletv: 'Apple TV+',
};

// ===== FETCH MOVIE RELEASE TYPE =====
// Returns { type: 'theater'|'digital', digitalDate: string|null }
async function getMovieReleaseInfo(id) {
    try {
        const data = await tmdbFetch(`${TMDB_BASE}/movie/${id}/release_dates`);
        const release = data.results?.find(r => r.iso_3166_1 === 'IN') || data.results?.find(r => r.iso_3166_1 === 'US');
        if (!release || !release.release_dates.length) return { type: 'theater', digitalDate: null };

        const digital = release.release_dates.find(r => r.type === 4);
        const theatrical = release.release_dates.find(r => r.type === 3 || r.type === 2);

        if (digital) {
            return {
                type: 'digital',
                digitalDate: digital.release_date ? digital.release_date.slice(0, 10) : null,
                note: digital.note || null
            };
        }
        if (theatrical) return { type: 'theater', digitalDate: null };
        return { type: 'theater', digitalDate: null };
    } catch (e) { return { type: 'theater', digitalDate: null }; }
}

// ===== FETCH MOVIES FOR DATE RANGE =====
async function fetchMovies(startDate, endDate) {
    const queries = [
        // English (US)
        `${TMDB_BASE}/discover/movie?language=en-US&region=US&primary_release_date.gte=${startDate}&primary_release_date.lte=${endDate}&sort_by=popularity.desc&page=1`,
        // All India
        `${TMDB_BASE}/discover/movie?language=en-US&region=IN&primary_release_date.gte=${startDate}&primary_release_date.lte=${endDate}&sort_by=popularity.desc&page=1`,
        // Hindi
        `${TMDB_BASE}/discover/movie?with_original_language=hi&primary_release_date.gte=${startDate}&primary_release_date.lte=${endDate}&sort_by=popularity.desc&page=1`,
        // Tamil
        `${TMDB_BASE}/discover/movie?with_original_language=ta&primary_release_date.gte=${startDate}&primary_release_date.lte=${endDate}&sort_by=popularity.desc&page=1`,
        // Telugu
        `${TMDB_BASE}/discover/movie?with_original_language=te&primary_release_date.gte=${startDate}&primary_release_date.lte=${endDate}&sort_by=popularity.desc&page=1`,
        // Malayalam
        `${TMDB_BASE}/discover/movie?with_original_language=ml&primary_release_date.gte=${startDate}&primary_release_date.lte=${endDate}&sort_by=popularity.desc&page=1`,
        // Kannada
        `${TMDB_BASE}/discover/movie?with_original_language=kn&primary_release_date.gte=${startDate}&primary_release_date.lte=${endDate}&sort_by=popularity.desc&page=1`,
        // Marathi
        `${TMDB_BASE}/discover/movie?with_original_language=mr&primary_release_date.gte=${startDate}&primary_release_date.lte=${endDate}&sort_by=popularity.desc&page=1`,
        // Bengali
        `${TMDB_BASE}/discover/movie?with_original_language=bn&primary_release_date.gte=${startDate}&primary_release_date.lte=${endDate}&sort_by=popularity.desc&page=1`,
        // Punjabi
        `${TMDB_BASE}/discover/movie?with_original_language=pa&primary_release_date.gte=${startDate}&primary_release_date.lte=${endDate}&sort_by=popularity.desc&page=1`,
        // DIGITAL/OTT RELEASES: Movies with digital release date in this range
        // (with_release_type=4 is Digital, region=IN for India OTT drops)
        `${TMDB_BASE}/discover/movie?language=en-US&region=IN&release_date.gte=${startDate}&release_date.lte=${endDate}&with_release_type=4&sort_by=popularity.desc&page=1`,
        `${TMDB_BASE}/discover/movie?language=en-US&region=US&release_date.gte=${startDate}&release_date.lte=${endDate}&with_release_type=4&sort_by=popularity.desc&page=1`,
    ];

    let allMovies = [];
    const responses = await Promise.allSettled(queries.map(url => tmdbFetch(url)));
    for (const resp of responses) {
        if (resp.status === 'fulfilled' && resp.value?.results) {
            allMovies.push(...resp.value.results);
        }
    }

    // Also try "now playing" in India for current/past periods
    try {
        const np = await tmdbFetch(`${TMDB_BASE}/movie/now_playing?language=en-US&region=IN&page=1`);
        if (np.results) {
            const inRange = np.results.filter(m => m.release_date >= startDate && m.release_date <= endDate);
            allMovies.push(...inRange);
        }
    } catch (e) { /* skip */ }

    // For upcoming, also fetch "upcoming" endpoint
    const today = toISO(new Date());
    if (startDate > today) {
        try {
            const upcoming = await tmdbFetch(`${TMDB_BASE}/movie/upcoming?language=en-US&region=IN&page=1`);
            if (upcoming.results) {
                const inRange = upcoming.results.filter(m => m.release_date >= startDate && m.release_date <= endDate);
                allMovies.push(...inRange);
            }
        } catch (e) { /* skip */ }
    }

    // Deduplicate
    const seen = new Set();
    allMovies = allMovies.filter(m => { if (seen.has(m.id)) return false; seen.add(m.id); return true; });

    // Sort: Indian first, then by popularity
    allMovies.sort((a, b) => {
        const aI = INDIAN_LANGS.includes(a.original_language) ? 1 : 0;
        const bI = INDIAN_LANGS.includes(b.original_language) ? 1 : 0;
        if (aI !== bI) return bI - aI;
        return (b.popularity || 0) - (a.popularity || 0);
    });

    // Enrich top 30
    const top = allMovies.slice(0, 30);
    const enriched = await Promise.all(top.map(async (m) => {
        const [provider, releaseInfo] = await Promise.all([
            getWatchProviders(m.id, 'movie'),
            getMovieReleaseInfo(m.id)
        ]);

        let platform, platformLabel, displayDate;

        if (releaseInfo.type === 'digital') {
            // OTT release — use digital date and provider
            if (provider) {
                platform = provider.key;
                platformLabel = provider.name;
            } else if (releaseInfo.note) {
                platform = 'streaming';
                // Clean up note if it's a URL
                let note = releaseInfo.note;
                if (note.startsWith('http')) {
                    try {
                        const domain = new URL(note).hostname.replace('www.', '').split('.')[0];
                        note = DOMAIN_TO_NAME[domain] || domain.charAt(0).toUpperCase() + domain.slice(1);
                    } catch (e) { note = 'OTT'; }
                }
                platformLabel = note;
            } else {
                platform = 'streaming';
                platformLabel = 'OTT';
            }
            // Use digital release date if available, otherwise original
            displayDate = releaseInfo.digitalDate || m.release_date;
        } else if (provider) {
            // Has a provider but released theatrically — might be available on OTT now
            platform = provider.key;
            platformLabel = provider.name;
            displayDate = m.release_date;
        } else {
            platform = 'theater';
            platformLabel = 'In Theaters';
            displayDate = m.release_date;
        }

        return {
            id: m.id,
            title: m.title,
            type: 'movie',
            language: LANG_MAP[m.original_language] || m.original_language,
            platform,
            platformLabel,
            releaseDate: fmtFull(displayDate),
            releaseDateRaw: displayDate,
            genre: getGenres(m.genre_ids || [], 'movie'),
            rating: m.vote_average ? m.vote_average.toFixed(1) : '—',
            voteCount: m.vote_count || 0,
            description: m.overview || 'Details coming soon.',
            image: m.backdrop_path ? IMG_BACKDROP + m.backdrop_path
                : m.poster_path ? IMG_POSTER + m.poster_path : null
        };
    }));

    return enriched;
}

// ===== FETCH TV SERIES FOR DATE RANGE =====
async function fetchSeries(startDate, endDate) {
    const queries = [
        // English
        `${TMDB_BASE}/discover/tv?language=en-US&first_air_date.gte=${startDate}&first_air_date.lte=${endDate}&sort_by=popularity.desc&page=1`,
        // Hindi
        `${TMDB_BASE}/discover/tv?with_original_language=hi&first_air_date.gte=${startDate}&first_air_date.lte=${endDate}&sort_by=popularity.desc&page=1`,
        // Tamil
        `${TMDB_BASE}/discover/tv?with_original_language=ta&first_air_date.gte=${startDate}&first_air_date.lte=${endDate}&sort_by=popularity.desc&page=1`,
        // Telugu
        `${TMDB_BASE}/discover/tv?with_original_language=te&first_air_date.gte=${startDate}&first_air_date.lte=${endDate}&sort_by=popularity.desc&page=1`,
        // Malayalam
        `${TMDB_BASE}/discover/tv?with_original_language=ml&first_air_date.gte=${startDate}&first_air_date.lte=${endDate}&sort_by=popularity.desc&page=1`,
        // Kannada
        `${TMDB_BASE}/discover/tv?with_original_language=kn&first_air_date.gte=${startDate}&first_air_date.lte=${endDate}&sort_by=popularity.desc&page=1`,
        // Marathi
        `${TMDB_BASE}/discover/tv?with_original_language=mr&first_air_date.gte=${startDate}&first_air_date.lte=${endDate}&sort_by=popularity.desc&page=1`,
        // Bengali
        `${TMDB_BASE}/discover/tv?with_original_language=bn&first_air_date.gte=${startDate}&first_air_date.lte=${endDate}&sort_by=popularity.desc&page=1`,
    ];

    let allSeries = [];
    const responses = await Promise.allSettled(queries.map(url => tmdbFetch(url)));
    for (const resp of responses) {
        if (resp.status === 'fulfilled' && resp.value?.results) {
            allSeries.push(...resp.value.results);
        }
    }

    // Deduplicate
    const seen = new Set();
    allSeries = allSeries.filter(s => { if (seen.has(s.id)) return false; seen.add(s.id); return true; });

    // Sort: Indian first
    allSeries.sort((a, b) => {
        const aI = INDIAN_LANGS.includes(a.original_language) ? 1 : 0;
        const bI = INDIAN_LANGS.includes(b.original_language) ? 1 : 0;
        if (aI !== bI) return bI - aI;
        return (b.popularity || 0) - (a.popularity || 0);
    });

    // Enrich top 25
    const top = allSeries.slice(0, 25);
    const enriched = await Promise.all(top.map(async (s) => {
        const provider = await getWatchProviders(s.id, 'tv');
        return {
            id: s.id + 500000,
            title: s.name,
            type: 'series',
            language: LANG_MAP[s.original_language] || s.original_language,
            platform: provider ? provider.key : 'streaming',
            platformLabel: provider ? provider.name : 'Streaming',
            releaseDate: fmtFull(s.first_air_date),
            releaseDateRaw: s.first_air_date,
            genre: getGenres(s.genre_ids || [], 'tv'),
            rating: s.vote_average ? s.vote_average.toFixed(1) : '—',
            voteCount: s.vote_count || 0,
            description: s.overview || 'Details coming soon.',
            image: s.backdrop_path ? IMG_BACKDROP + s.backdrop_path
                : s.poster_path ? IMG_POSTER + s.poster_path : null
        };
    }));

    return enriched;
}

// ===== PUBLIC: FETCH RELEASES FOR A PERIOD =====
export async function fetchReleases(period = 'this-week') {
    if (!TMDB_TOKEN) return [];

    const { start, end } = getDateRange(period);

    try {
        const [movies, series] = await Promise.all([
            fetchMovies(start, end),
            fetchSeries(start, end)
        ]);

        const all = [...movies, ...series];

        // Sort by release date (newest first), then popularity
        all.sort((a, b) => {
            // Primary: release date descending
            if (a.releaseDateRaw && b.releaseDateRaw) {
                const dateDiff = b.releaseDateRaw.localeCompare(a.releaseDateRaw);
                if (dateDiff !== 0) return dateDiff;
            }
            // Secondary: Indian content boost
            const aIsIndian = !['english', 'korean', 'japanese', 'spanish', 'french', 'german', 'chinese'].includes(a.language);
            const bIsIndian = !['english', 'korean', 'japanese', 'spanish', 'french', 'german', 'chinese'].includes(b.language);
            if (aIsIndian !== bIsIndian) return bIsIndian ? 1 : -1;
            // Tertiary: rating
            return (parseFloat(b.rating) || 0) - (parseFloat(a.rating) || 0);
        });

        console.info(`✓ ${period}: ${all.length} releases loaded`);
        return all;
    } catch (e) {
        console.error('Fetch failed:', e);
        return [];
    }
}

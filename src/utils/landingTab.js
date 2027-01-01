export const LANDING_TAB_IDS = ['all', 'aplikasi-premium', 'game', 'e-wallet', 'layanan-jasa'];

const TAB_STORAGE_KEY = 'nox_landing_tab';
const SCROLL_STORAGE_PREFIX = 'nox_landing_scroll_';

/**
 * Normalize any value to a valid landing category tab id.
 * Unknown/missing values fall back to "all".
 */
export function normalizeLandingTab(value) {
    return typeof value === 'string' && LANDING_TAB_IDS.includes(value) ? value : 'all';
}

/** Read the active tab from a URL search string (e.g. "?tab=e-wallet"). */
export function getLandingTabFromSearch(search = '') {
    try {
        return normalizeLandingTab(new URLSearchParams(search).get('tab'));
    } catch {
        return 'all';
    }
}

/** Build a landing URL that preserves the active tab. */
export function buildLandingPath(tab) {
    const normalized = normalizeLandingTab(tab);
    return normalized === 'all' ? '/' : `/?tab=${normalized}`;
}

/** Remember the last active landing tab for the current browser session. */
export function rememberLandingTab(tab) {
    try {
        sessionStorage.setItem(TAB_STORAGE_KEY, normalizeLandingTab(tab));
    } catch {
        // ignore storage errors
    }
}

export function readStoredLandingTab() {
    try {
        return normalizeLandingTab(sessionStorage.getItem(TAB_STORAGE_KEY));
    } catch {
        return 'all';
    }
}

/** Read the last saved scroll position for a tab, or null when absent. */
export function readLandingScroll(tab) {
    try {
        const raw = sessionStorage.getItem(`${SCROLL_STORAGE_PREFIX}${normalizeLandingTab(tab)}`);
        if (raw === null) return null;
        const value = Number(raw);
        return Number.isFinite(value) && value >= 0 ? value : null;
    } catch {
        return null;
    }
}

/** Save the current scroll position for a tab. */
export function saveLandingScroll(tab, y) {
    try {
        if (!Number.isFinite(y) || y < 0) return;
        sessionStorage.setItem(`${SCROLL_STORAGE_PREFIX}${normalizeLandingTab(tab)}`, String(Math.round(y)));
    } catch {
        // ignore storage errors
    }
}

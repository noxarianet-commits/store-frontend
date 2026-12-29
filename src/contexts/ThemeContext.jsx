import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../api';
import {
    DEFAULT_THEME_ID,
    normalizeThemeGreetingTexts,
    normalizeThemeId,
    resolveThemePreset,
} from '../utils/themePresets';

const STORAGE_KEY = 'nox_active_theme';
const ThemeContext = createContext(null);

function normalizeStoredTheme(raw) {
    if (!raw) return { themeId: DEFAULT_THEME_ID, greetings: {} };

    // Format lama: string ID tema langsung. Format baru: JSON { themeId, greetings }.
    try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
            return {
                themeId: normalizeThemeId(parsed.themeId),
                greetings: normalizeThemeGreetingTexts(parsed.greetings),
            };
        }
        if (typeof parsed === 'string') {
            return { themeId: normalizeThemeId(parsed), greetings: {} };
        }
    } catch {
        // Bukan JSON (format lama) — fallback ke ID polos di bawah.
    }

    return { themeId: normalizeThemeId(raw), greetings: {} };
}

function readStoredTheme() {
    try {
        return normalizeStoredTheme(localStorage.getItem(STORAGE_KEY));
    } catch {
        return { themeId: DEFAULT_THEME_ID, greetings: {} };
    }
}

function persistTheme(themeId, greetings) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ themeId, greetings }));
    } catch {
        // abaikan storage error (mode privat / penuh)
    }
}

async function fetchThemeSettings() {
    const response = await api.get('/settings', { skipGlobalErrorRedirect: true });
    const rawTheme = response.data?.active_theme;
    const themeId = (!rawTheme || rawTheme === 'default')
        ? DEFAULT_THEME_ID
        : normalizeThemeId(rawTheme);
    return {
        themeId,
        greetings: normalizeThemeGreetingTexts(response.data?.theme_greeting_texts),
    };
}

export const ThemeProvider = ({ children }) => {
    // Mulai dari preset terakhir yang tersimpan agar tidak ada kedipan tema
    // saat reload; nilai sebenarnya diambil dari /api/settings.
    const [themeState, setThemeState] = useState(readStoredTheme);

    useEffect(() => {
        let cancelled = false;

        const loadTheme = async () => {
            try {
                const next = await fetchThemeSettings();
                if (cancelled) return;
                setThemeState(next);
                persistTheme(next.themeId, next.greetings);
            } catch {
                // Biarkan tema terakhir tetap aktif saat API sedang bermasalah.
            }
        };

        loadTheme();
        return () => {
            cancelled = true;
        };
    }, []);

    // Dipakai setelah admin menyimpan tema/ucapan agar sesi saat ini langsung ikut berubah.
    const refreshTheme = useCallback(async () => {
        try {
            const next = await fetchThemeSettings();
            setThemeState(next);
            persistTheme(next.themeId, next.greetings);
            return next.themeId;
        } catch {
            return null;
        }
    }, []);

    const value = useMemo(
        () => ({
            themeId: themeState.themeId,
            greetings: themeState.greetings,
            theme: resolveThemePreset(themeState.themeId, themeState.greetings),
            refreshTheme,
        }),
        [themeState, refreshTheme]
    );

    return (
        <ThemeContext.Provider value={value}>
            {children}
        </ThemeContext.Provider>
    );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
};

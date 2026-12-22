const STORAGE_KEY = 'nox_flash_sale_sessions_v1';

/**
 * Buat default sesi contoh ala Shopee (1 sesi sedang berlangsung, 1 sesi akan datang)
 * supaya langsung terlihat di beranda maupun admin sebelum integrasi backend.
 */
export function createDefaultFlashSaleSessions() {
    const now = new Date();
    const startLive = new Date(now.getTime() - 30 * 60 * 1000);
    const endLive = new Date(now.getTime() + 2 * 60 * 60 * 1000 + 30 * 60 * 1000);

    const startNext = new Date(endLive.getTime());
    const endNext = new Date(startNext.getTime() + 3 * 60 * 60 * 1000);

    const toLocalInput = (d) => {
        const pad = (n) => String(n).padStart(2, '0');
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
    };

    const formatHour = (d) => `${String(d.getHours()).padStart(2, '0')}:00`;

    return [
        {
            id: 'session-live-1',
            title: `Sesi ${formatHour(startLive)}`,
            startAt: toLocalInput(startLive),
            endAt: toLocalInput(endLive),
            isActive: true,
            items: [
                {
                    id: 'fs-capcut',
                    productName: 'CapCut Pro',
                    variantName: '1 Bulan Private',
                    category: 'Aplikasi Premium',
                    icon: 'video',
                    originalPrice: 35000,
                    flashPrice: 19000,
                    quota: 20,
                    sold: 16,
                },
                {
                    id: 'fs-mlbb',
                    productName: 'Mobile Legends',
                    variantName: 'Weekly Diamond Pass',
                    category: 'Game',
                    icon: 'gamepad',
                    originalPrice: 29500,
                    flashPrice: 24500,
                    quota: 30,
                    sold: 21,
                },
                {
                    id: 'fs-netflix',
                    productName: 'Netflix Premium',
                    variantName: '1 Bulan 1P1U UHD',
                    category: 'Aplikasi Premium',
                    icon: 'tv',
                    originalPrice: 45000,
                    flashPrice: 29000,
                    quota: 15,
                    sold: 13,
                },
                {
                    id: 'fs-spotify',
                    productName: 'Spotify Premium',
                    variantName: '1 Bulan Individual',
                    category: 'Aplikasi Premium',
                    icon: 'music',
                    originalPrice: 25000,
                    flashPrice: 15000,
                    quota: 25,
                    sold: 14,
                },
                {
                    id: 'fs-canva',
                    productName: 'Canva Pro',
                    variantName: '1 Tahun Invite Tim',
                    category: 'Aplikasi Premium',
                    icon: 'palette',
                    originalPrice: 20000,
                    flashPrice: 9000,
                    quota: 40,
                    sold: 40,
                },
                {
                    id: 'fs-ff',
                    productName: 'Free Fire',
                    variantName: '140 Diamonds',
                    category: 'Game',
                    icon: 'gamepad',
                    originalPrice: 21000,
                    flashPrice: 17500,
                    quota: 25,
                    sold: 11,
                },
            ],
        },
        {
            id: 'session-upcoming-1',
            title: `Sesi ${formatHour(startNext)}`,
            startAt: toLocalInput(startNext),
            endAt: toLocalInput(endNext),
            isActive: true,
            items: [
                {
                    id: 'fs-up-chatgpt',
                    productName: 'ChatGPT Plus',
                    variantName: '1 Bulan Sharing',
                    category: 'Aplikasi Premium',
                    icon: 'brain',
                    originalPrice: 65000,
                    flashPrice: 45000,
                    quota: 15,
                    sold: 0,
                },
                {
                    id: 'fs-up-dana',
                    productName: 'DANA',
                    variantName: 'Dana 50.000',
                    category: 'E-Wallet',
                    icon: 'wallet',
                    originalPrice: 51500,
                    flashPrice: 49500,
                    quota: 20,
                    sold: 0,
                },
            ],
        },
    ];
}

export function loadFlashSaleSessions() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) {
            const defaults = createDefaultFlashSaleSessions();
            saveFlashSaleSessions(defaults);
            return defaults;
        }
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : createDefaultFlashSaleSessions();
    } catch {
        return createDefaultFlashSaleSessions();
    }
}

export function saveFlashSaleSessions(sessions) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
        window.dispatchEvent(new CustomEvent('flashsale:updated'));
    } catch {
        // ignore storage quota errors
    }
}

export function getSessionStatus(session, nowMs = Date.now()) {
    if (!session?.isActive) return 'inactive';
    const start = new Date(session.startAt).getTime();
    const end = new Date(session.endAt).getTime();
    if (Number.isNaN(start) || Number.isNaN(end)) return 'inactive';
    if (nowMs < start) return 'upcoming';
    if (nowMs >= start && nowMs < end) return 'live';
    return 'ended';
}

export function formatSessionHourRange(session) {
    const start = new Date(session.startAt);
    const end = new Date(session.endAt);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return '—';
    const fmt = (d) => d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    return `${fmt(start)} - ${fmt(end)}`;
}

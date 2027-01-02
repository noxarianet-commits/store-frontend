/**
 * Preset tema tampilan publik Noxarianet.
 *
 * ID preset harus sinkron dengan backend/utils/themePresets.js.
 * Semua kelas Tailwind di file ini ditulis literal agar terdeteksi scanner
 * Tailwind saat build (jangan menyusun nama class secara dinamis).
 */

export const DEFAULT_THEME_ID = 'default';
export const THEME_GREETING_MAX_LENGTH = 200;

// Pola geometris islami (bintang delapan sudut) sebagai SVG data URI.
const ISLAMIC_PATTERN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3E%3Cpath d='M28 4l6.5 13.5L48 21l-9.5 9.5L41 45l-13-6-13 6 2.5-14.5L8 21l13.5-3.5z' fill='none' stroke='%2310b981' stroke-opacity='0.12' stroke-width='1'/%3E%3C/svg%3E")`;

export const THEME_PRESETS = [
    {
        id: 'default',
        label: 'Default',
        description: 'Tema bawaan ungu dengan latar grid dan glow lembut.',
        icon: 'sparkles',
        effects: [],
        background: {
            backgroundColor: '#FAF9FF',
            backgroundImage: `
                linear-gradient(to right, rgba(0, 0, 0, 0.03) 1px, transparent 1px),
                linear-gradient(to bottom, rgba(0, 0, 0, 0.03) 1px, transparent 1px),
                radial-gradient(rgba(124, 58, 237, 0.05) 1.2px, transparent 1.2px),
                radial-gradient(circle at 10% 10%, rgba(234, 226, 252, 0.7) 0%, transparent 45%),
                radial-gradient(circle at 90% 90%, rgba(229, 219, 255, 0.7) 0%, transparent 50%),
                radial-gradient(circle at 65% 40%, rgba(245, 230, 255, 0.6) 0%, transparent 35%)
            `,
            backgroundSize: '45px 45px, 45px 45px, 24px 24px, 100% 100%, 100% 100%, 100% 100%',
        },
        topStrip: null,
        hero: {
            badgeBorderClass: 'border-purple-200/70 hover:border-purple-300/80 shadow-[0_4px_20px_-4px_rgba(124,58,237,0.14)] hover:shadow-[0_6px_24px_-4px_rgba(124,58,237,0.2)]',
            badgePillClass: 'bg-gradient-to-r from-purple-600 via-violet-600 to-indigo-600',
            badgeIcon: 'zap',
            badgeIconClass: 'fill-amber-300 text-amber-300',
            badgeText: 'Order Kilat 24/7',
            titleGradientClass: 'bg-gradient-to-r from-purple-600 via-violet-500 to-pink-500 drop-shadow-[0_10px_20px_rgba(147,51,234,0.15)]',
            searchIconFocusClass: 'text-purple-600',
            searchInputFocusClass: 'focus:border-purple-600 focus:ring-purple-600/15',
        },
        landing: {
            loginButtonClass: 'bg-purple-600 hover:bg-purple-700 shadow-purple-500/20',
            christmasLights: false,
            santaHat: false,
        },
        auth: {
            panelClass: 'bg-gradient-to-br from-[#F3F1FC] to-[#FAF9FF]',
            badge: null,
        },
    },
    {
        id: 'christmas',
        label: 'Natal',
        description: 'Nuansa merah–hijau–emas dengan salju, ornamen gantung, lampu natal, dan topi santa.',
        icon: 'snowflake',
        effects: ['snow', 'baubles'],
        background: {
            backgroundColor: '#EFF6FF',
            backgroundImage: `
                linear-gradient(to right, rgba(37, 99, 235, 0.045) 1px, transparent 1px),
                linear-gradient(to bottom, rgba(37, 99, 235, 0.045) 1px, transparent 1px),
                radial-gradient(rgba(59, 130, 246, 0.06) 1.2px, transparent 1.2px),
                radial-gradient(circle at 12% 12%, rgba(254, 226, 226, 0.45) 0%, transparent 42%),
                radial-gradient(circle at 88% 85%, rgba(209, 250, 229, 0.45) 0%, transparent 46%),
                radial-gradient(circle at 55% 30%, rgba(186, 230, 253, 0.45) 0%, transparent 45%),
                linear-gradient(180deg, #E0F2FE 0%, #EFF6FF 48%, #F8FAFC 100%)
            `,
            backgroundSize: '45px 45px, 45px 45px, 24px 24px, 100% 100%, 100% 100%, 100% 100%, 100% 100%',
        },
        topStrip: {
            text: 'Selamat Hari Natal & Tahun Baru — Promo Spesial Akhir Tahun Noxarianet!',
            icon: 'snowflake',
            className: 'bg-gradient-to-r from-red-600 via-rose-600 to-emerald-600 text-white',
            iconClassName: 'text-amber-200',
        },
        hero: {
            badgeBorderClass: 'border-red-200/80 hover:border-emerald-300 shadow-[0_4px_20px_-4px_rgba(220,38,38,0.14)]',
            badgePillClass: 'bg-gradient-to-r from-red-600 via-rose-600 to-emerald-600',
            badgeIcon: 'snowflake',
            badgeIconClass: 'text-amber-200',
            badgeText: 'Order Kilat 24/7',
            titleGradientClass: 'bg-gradient-to-r from-red-600 via-amber-500 to-emerald-600 drop-shadow-[0_10px_20px_rgba(220,38,38,0.14)]',
            searchIconFocusClass: 'text-emerald-600',
            searchInputFocusClass: 'focus:border-emerald-600 focus:ring-emerald-600/15',
        },
        landing: {
            loginButtonClass: 'bg-gradient-to-r from-red-600 to-emerald-600 hover:from-red-700 hover:to-emerald-700 shadow-red-500/20',
            christmasLights: true,
            santaHat: true,
        },
        auth: {
            panelClass: 'bg-gradient-to-br from-[#F3F1FC] to-[#FAF9FF]',
            badge: {
                text: 'Selamat Hari Natal',
                icon: 'snowflake',
                className: 'bg-white/90 border-red-200/80 text-red-700',
                iconClassName: 'text-emerald-500',
            },
        },
    },
    {
        id: 'newyear',
        label: 'Tahun Baru',
        description: 'Ungu royal–emas sampanye dengan kembang api, kilau sparkle, dan bokeh emas.',
        icon: 'partyPopper',
        effects: ['fireworks', 'sparkles', 'bokeh'],
        background: {
            backgroundColor: '#FAF8FF',
            backgroundImage: `
                linear-gradient(to right, rgba(124, 58, 237, 0.035) 1px, transparent 1px),
                linear-gradient(to bottom, rgba(124, 58, 237, 0.035) 1px, transparent 1px),
                radial-gradient(rgba(217, 119, 6, 0.065) 1.2px, transparent 1.2px),
                radial-gradient(circle at 10% 12%, rgba(253, 230, 138, 0.52) 0%, transparent 44%),
                radial-gradient(circle at 90% 84%, rgba(221, 214, 254, 0.68) 0%, transparent 48%),
                radial-gradient(circle at 52% 28%, rgba(251, 207, 232, 0.28) 0%, transparent 42%)
            `,
            backgroundSize: '45px 45px, 45px 45px, 24px 24px, 100% 100%, 100% 100%, 100% 100%',
        },
        topStrip: {
            text: 'Selamat Tahun Baru 2027 — Semoga tahun ini membawa lebih banyak rezeki dan kabar baik.',
            icon: 'sparkles',
            className: 'bg-gradient-to-r from-indigo-900 via-purple-700 to-amber-600 text-white shadow-xs',
            iconClassName: 'text-amber-200',
        },
        hero: {
            badgeBorderClass: 'border-amber-300/80 hover:border-purple-300 shadow-[0_6px_24px_-6px_rgba(124,58,237,0.18)]',
            badgePillClass: 'bg-gradient-to-r from-purple-700 via-violet-600 to-amber-500',
            badgeIcon: 'sparkles',
            badgeIconClass: 'text-amber-200',
            badgeText: 'Selamat Tahun Baru 2027',
            titleGradientClass: 'bg-gradient-to-r from-purple-700 via-fuchsia-600 to-amber-500 drop-shadow-[0_10px_22px_rgba(124,58,237,0.16)]',
            searchIconFocusClass: 'text-purple-600',
            searchInputFocusClass: 'focus:border-purple-600 focus:ring-purple-600/15',
        },
        landing: {
            loginButtonClass: 'bg-gradient-to-r from-purple-600 via-violet-600 to-amber-500 hover:from-purple-700 hover:to-amber-600 shadow-purple-500/20',
            christmasLights: false,
            santaHat: false,
        },
        auth: {
            panelClass: 'bg-gradient-to-br from-[#F4F1FF] via-[#F9F7FF] to-[#FFFBEB]',
            badge: {
                text: 'Selamat Tahun Baru 2027',
                icon: 'sparkles',
                className: 'bg-white/90 border-amber-200/80 text-purple-700',
                iconClassName: 'text-amber-500',
            },
        },
    },
    {
        id: 'islamic',
        label: 'Islami / Ramadan',
        description: 'Hijau emerald–emas dengan pola geometris islami, lentera melayang, dan bintang.',
        icon: 'moonStar',
        effects: ['lanterns', 'stars'],
        background: {
            backgroundColor: '#F6FBF7',
            backgroundImage: `
                ${ISLAMIC_PATTERN},
                radial-gradient(circle at 12% 12%, rgba(16, 185, 129, 0.16) 0%, transparent 42%),
                radial-gradient(circle at 88% 84%, rgba(245, 158, 11, 0.18) 0%, transparent 46%),
                radial-gradient(circle at 55% 28%, rgba(20, 184, 166, 0.10) 0%, transparent 42%),
                linear-gradient(180deg, #ECFDF5 0%, #F6FBF7 55%, #FFFBEB 100%)
            `,
            backgroundSize: '56px 56px, 100% 100%, 100% 100%, 100% 100%, 100% 100%',
        },
        topStrip: {
            text: 'Marhaban Ya Ramadan — Semoga amal ibadah kita diterima. Selamat menunaikan ibadah puasa.',
            icon: 'moon',
            className: 'bg-gradient-to-r from-emerald-700 via-teal-700 to-amber-600 text-white',
            iconClassName: 'text-amber-200',
        },
        hero: {
            badgeBorderClass: 'border-emerald-200/90 hover:border-amber-300 shadow-[0_4px_20px_-4px_rgba(5,150,105,0.18)]',
            badgePillClass: 'bg-gradient-to-r from-emerald-600 via-teal-600 to-amber-500',
            badgeIcon: 'moon',
            badgeIconClass: 'text-amber-200',
            badgeText: 'Order Kilat 24/7',
            titleGradientClass: 'bg-gradient-to-r from-emerald-600 via-teal-500 to-amber-500 drop-shadow-[0_10px_20px_rgba(5,150,105,0.16)]',
            searchIconFocusClass: 'text-emerald-600',
            searchInputFocusClass: 'focus:border-emerald-600 focus:ring-emerald-600/15',
        },
        landing: {
            loginButtonClass: 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 shadow-emerald-500/20',
            christmasLights: false,
            santaHat: false,
        },
        auth: {
            panelClass: 'bg-gradient-to-br from-[#ECFDF5] via-[#F6FBF7] to-[#FFFBEB]',
            badge: {
                text: 'Marhaban Ya Ramadan',
                icon: 'moon',
                className: 'bg-white/90 border-emerald-200/80 text-emerald-700',
                iconClassName: 'text-amber-500',
            },
        },
    },
    {
        id: 'nationalist',
        label: 'Nasionalis',
        description: 'Merah–putih dengan confetti dan umbul-umbul bendera.',
        icon: 'flag',
        effects: ['confetti', 'bunting'],
        background: {
            backgroundColor: '#FFFAFA',
            backgroundImage: `
                linear-gradient(to right, rgba(220, 38, 38, 0.035) 1px, transparent 1px),
                linear-gradient(to bottom, rgba(220, 38, 38, 0.035) 1px, transparent 1px),
                radial-gradient(circle at 12% 14%, rgba(254, 202, 202, 0.55) 0%, transparent 42%),
                radial-gradient(circle at 88% 82%, rgba(254, 226, 226, 0.65) 0%, transparent 48%),
                linear-gradient(180deg, #FFF1F2 0%, #FFFAFA 52%, #FFFFFF 100%)
            `,
            backgroundSize: '45px 45px, 45px 45px, 100% 100%, 100% 100%, 100% 100%',
        },
        topStrip: {
            text: 'Dirgahayu Republik Indonesia — Merdeka! Bangga produk bangsa sendiri.',
            icon: 'flag',
            className: 'bg-gradient-to-r from-red-700 via-red-600 to-rose-500 text-white',
            iconClassName: 'text-white',
        },
        hero: {
            badgeBorderClass: 'border-red-200/90 hover:border-red-300 shadow-[0_4px_20px_-4px_rgba(220,38,38,0.18)]',
            badgePillClass: 'bg-gradient-to-r from-red-600 via-rose-600 to-red-700',
            badgeIcon: 'flag',
            badgeIconClass: 'text-amber-200',
            badgeText: 'Order Kilat 24/7',
            titleGradientClass: 'bg-gradient-to-r from-red-600 via-rose-500 to-red-700 drop-shadow-[0_10px_20px_rgba(220,38,38,0.16)]',
            searchIconFocusClass: 'text-red-600',
            searchInputFocusClass: 'focus:border-red-600 focus:ring-red-600/15',
        },
        landing: {
            loginButtonClass: 'bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 shadow-red-500/20',
            christmasLights: false,
            santaHat: false,
        },
        auth: {
            panelClass: 'bg-gradient-to-br from-[#FFF1F2] via-[#FFFAFA] to-[#FFFFFF]',
            badge: {
                text: 'Dirgahayu Indonesia',
                icon: 'flag',
                className: 'bg-white/90 border-red-200/80 text-red-700',
                iconClassName: 'text-red-500',
            },
        },
    },
    {
        id: 'imlek',
        label: 'Imlek',
        description: 'Merah–emas dengan lampion bergoyang dan kilau emas.',
        icon: 'lamp',
        effects: ['lampions', 'goldSparkles'],
        background: {
            backgroundColor: '#FFFBF5',
            backgroundImage: `
                radial-gradient(circle at 12% 12%, rgba(254, 202, 202, 0.55) 0%, transparent 42%),
                radial-gradient(circle at 88% 82%, rgba(253, 230, 138, 0.55) 0%, transparent 48%),
                radial-gradient(circle at 52% 26%, rgba(251, 191, 36, 0.16) 0%, transparent 40%),
                linear-gradient(180deg, #FFF1F2 0%, #FFFBF5 55%, #FFFBEB 100%)
            `,
            backgroundSize: '100% 100%, 100% 100%, 100% 100%, 100% 100%',
        },
        topStrip: {
            text: 'Gong Xi Fa Cai — Semoga keberuntungan dan kemakmuran menyertai kita semua.',
            icon: 'sparkles',
            className: 'bg-gradient-to-r from-red-700 via-red-600 to-amber-500 text-white',
            iconClassName: 'text-amber-200',
        },
        hero: {
            badgeBorderClass: 'border-red-200/90 hover:border-amber-300 shadow-[0_4px_20px_-4px_rgba(220,38,38,0.18)]',
            badgePillClass: 'bg-gradient-to-r from-red-600 via-rose-600 to-amber-500',
            badgeIcon: 'sparkles',
            badgeIconClass: 'text-amber-200',
            badgeText: 'Order Kilat 24/7',
            titleGradientClass: 'bg-gradient-to-r from-red-600 via-rose-500 to-amber-500 drop-shadow-[0_10px_20px_rgba(220,38,38,0.16)]',
            searchIconFocusClass: 'text-red-600',
            searchInputFocusClass: 'focus:border-red-600 focus:ring-red-600/15',
        },
        landing: {
            loginButtonClass: 'bg-gradient-to-r from-red-600 to-amber-500 hover:from-red-700 hover:to-amber-600 shadow-red-500/20',
            christmasLights: false,
            santaHat: false,
        },
        auth: {
            panelClass: 'bg-gradient-to-br from-[#FFF1F2] via-[#FFF7ED] to-[#FFFBEB]',
            badge: {
                text: 'Gong Xi Fa Cai',
                icon: 'sparkles',
                className: 'bg-white/90 border-red-200/80 text-red-700',
                iconClassName: 'text-amber-500',
            },
        },
    },
    {
        id: 'cyber',
        label: 'Cyber / Tech',
        description: 'Biru–ungu neon futuristik dengan grid teknologi, titik glow, dan scanline.',
        icon: 'cpu',
        effects: ['neon', 'scanlines'],
        background: {
            backgroundColor: '#F4F7FF',
            backgroundImage: `
                linear-gradient(to right, rgba(6, 182, 212, 0.08) 1px, transparent 1px),
                linear-gradient(to bottom, rgba(6, 182, 212, 0.08) 1px, transparent 1px),
                radial-gradient(circle at 14% 16%, rgba(34, 211, 238, 0.18) 0%, transparent 42%),
                radial-gradient(circle at 86% 80%, rgba(217, 70, 239, 0.16) 0%, transparent 46%),
                linear-gradient(180deg, #ECFEFF 0%, #F4F7FF 52%, #FAF5FF 100%)
            `,
            backgroundSize: '40px 40px, 40px 40px, 100% 100%, 100% 100%, 100% 100%',
        },
        topStrip: {
            text: 'Noxarianet Tech — Layanan Digital Serba Cepat & Otomatis 24/7.',
            icon: 'cpu',
            className: 'bg-gradient-to-r from-slate-900 via-indigo-900 to-cyan-800 text-cyan-100',
            iconClassName: 'text-cyan-300',
        },
        hero: {
            badgeBorderClass: 'border-cyan-200/90 hover:border-fuchsia-300 shadow-[0_4px_20px_-4px_rgba(6,182,212,0.22)]',
            badgePillClass: 'bg-gradient-to-r from-cyan-600 via-blue-600 to-fuchsia-600',
            badgeIcon: 'cpu',
            badgeIconClass: 'text-cyan-100',
            badgeText: 'Order Kilat 24/7',
            titleGradientClass: 'bg-gradient-to-r from-cyan-600 via-blue-600 to-fuchsia-600 drop-shadow-[0_10px_20px_rgba(6,182,212,0.18)]',
            searchIconFocusClass: 'text-cyan-600',
            searchInputFocusClass: 'focus:border-cyan-600 focus:ring-cyan-600/15',
        },
        landing: {
            loginButtonClass: 'bg-gradient-to-r from-cyan-600 to-fuchsia-600 hover:from-cyan-700 hover:to-fuchsia-700 shadow-cyan-500/20',
            christmasLights: false,
            santaHat: false,
        },
        auth: {
            panelClass: 'bg-gradient-to-br from-[#ECFEFF] via-[#EEF2FF] to-[#FAF5FF]',
            badge: {
                text: 'Serba Otomatis 24/7',
                icon: 'cpu',
                className: 'bg-white/90 border-cyan-200/80 text-cyan-700',
                iconClassName: 'text-fuchsia-500',
            },
        },
    },
    {
        id: 'halloween',
        label: 'Halloween',
        description: 'Oranye–ungu dengan kelelawar, labu glow, dan nuansa spooky.',
        icon: 'ghost',
        effects: ['bats', 'pumpkins'],
        background: {
            backgroundColor: '#FFF8F0',
            backgroundImage: `
                radial-gradient(circle at 12% 14%, rgba(251, 146, 60, 0.20) 0%, transparent 42%),
                radial-gradient(circle at 88% 82%, rgba(192, 132, 252, 0.20) 0%, transparent 48%),
                radial-gradient(circle at 52% 26%, rgba(253, 186, 116, 0.16) 0%, transparent 40%),
                linear-gradient(180deg, #FFF7ED 0%, #FAF5FF 55%, #FFF8F0 100%)
            `,
            backgroundSize: '100% 100%, 100% 100%, 100% 100%, 100% 100%',
        },
        topStrip: {
            text: 'Promo Spooky Season — Harga Seram, Layanan Aman!',
            icon: 'ghost',
            className: 'bg-gradient-to-r from-purple-900 via-purple-800 to-orange-600 text-orange-100',
            iconClassName: 'text-orange-300',
        },
        hero: {
            badgeBorderClass: 'border-orange-200/90 hover:border-purple-300 shadow-[0_4px_20px_-4px_rgba(234,88,12,0.18)]',
            badgePillClass: 'bg-gradient-to-r from-purple-800 via-purple-700 to-orange-500',
            badgeIcon: 'ghost',
            badgeIconClass: 'text-orange-200',
            badgeText: 'Order Kilat 24/7',
            titleGradientClass: 'bg-gradient-to-r from-purple-700 via-orange-500 to-amber-500 drop-shadow-[0_10px_20px_rgba(147,51,234,0.16)]',
            searchIconFocusClass: 'text-orange-600',
            searchInputFocusClass: 'focus:border-orange-500 focus:ring-orange-500/15',
        },
        landing: {
            loginButtonClass: 'bg-gradient-to-r from-purple-700 to-orange-500 hover:from-purple-800 hover:to-orange-600 shadow-orange-500/20',
            christmasLights: false,
            santaHat: false,
        },
        auth: {
            panelClass: 'bg-gradient-to-br from-[#FAF5FF] via-[#FFF7ED] to-[#FFFBEB]',
            badge: {
                text: 'Spooky Season',
                icon: 'ghost',
                className: 'bg-white/90 border-orange-200/80 text-purple-700',
                iconClassName: 'text-orange-500',
            },
        },
    },
    {
        id: 'ocean',
        label: 'Ocean Breeze',
        description: 'Biru laut segar dan bersih dengan aksen cyan yang sejuk.',
        icon: 'waves',
        effects: [],
        background: {
            backgroundColor: '#F3F9FF',
            backgroundImage: `
                linear-gradient(to right, rgba(14, 165, 233, 0.04) 1px, transparent 1px),
                linear-gradient(to bottom, rgba(14, 165, 233, 0.04) 1px, transparent 1px),
                radial-gradient(circle at 12% 14%, rgba(186, 230, 253, 0.65) 0%, transparent 45%),
                radial-gradient(circle at 88% 84%, rgba(165, 243, 252, 0.55) 0%, transparent 48%),
                linear-gradient(180deg, #E0F2FE 0%, #F3F9FF 55%, #FFFFFF 100%)
            `,
            backgroundSize: '45px 45px, 45px 45px, 100% 100%, 100% 100%, 100% 100%',
        },
        topStrip: {
            text: 'Noxarianet — Transaksi Digital Cepat, Sejuk & Terpercaya 24 Jam.',
            icon: 'waves',
            className: 'bg-gradient-to-r from-sky-700 via-blue-600 to-cyan-600 text-white',
            iconClassName: 'text-cyan-200',
        },
        hero: {
            badgeBorderClass: 'border-sky-200/90 hover:border-cyan-300 shadow-[0_4px_20px_-4px_rgba(14,165,233,0.18)]',
            badgePillClass: 'bg-gradient-to-r from-sky-600 via-blue-600 to-cyan-600',
            badgeIcon: 'waves',
            badgeIconClassName: 'text-cyan-200',
            badgeText: 'Order Kilat 24/7',
            titleGradientClass: 'bg-gradient-to-r from-sky-600 via-blue-600 to-cyan-500 drop-shadow-[0_10px_20px_rgba(14,165,233,0.16)]',
            searchIconFocusClass: 'text-sky-600',
            searchInputFocusClass: 'focus:border-sky-600 focus:ring-sky-600/15',
        },
        landing: {
            loginButtonClass: 'bg-gradient-to-r from-sky-600 to-cyan-600 hover:from-sky-700 hover:to-cyan-700 shadow-sky-500/20',
            christmasLights: false,
            santaHat: false,
        },
        auth: {
            panelClass: 'bg-gradient-to-br from-[#E0F2FE] via-[#F3F9FF] to-[#ECFEFF]',
            badge: {
                text: 'Otomatis 24 Jam',
                icon: 'waves',
                className: 'bg-white/90 border-sky-200/80 text-sky-700',
                iconClassName: 'text-cyan-500',
            },
        },
    },
    {
        id: 'emerald',
        label: 'Emerald Mint',
        description: 'Hijau zamrud modern yang elegan, segar, dan nyaman di mata.',
        icon: 'gem',
        effects: [],
        background: {
            backgroundColor: '#F4FBF8',
            backgroundImage: `
                linear-gradient(to right, rgba(16, 185, 129, 0.04) 1px, transparent 1px),
                linear-gradient(to bottom, rgba(16, 185, 129, 0.04) 1px, transparent 1px),
                radial-gradient(circle at 12% 14%, rgba(167, 243, 208, 0.55) 0%, transparent 45%),
                radial-gradient(circle at 88% 84%, rgba(153, 246, 228, 0.45) 0%, transparent 48%),
                linear-gradient(180deg, #ECFDF5 0%, #F4FBF8 55%, #FFFFFF 100%)
            `,
            backgroundSize: '45px 45px, 45px 45px, 100% 100%, 100% 100%, 100% 100%',
        },
        topStrip: {
            text: 'Noxarianet — Layanan Digital Aman, Hemat & Bergaransi.',
            icon: 'gem',
            className: 'bg-gradient-to-r from-emerald-700 via-teal-600 to-emerald-600 text-white',
            iconClassName: 'text-emerald-200',
        },
        hero: {
            badgeBorderClass: 'border-emerald-200/90 hover:border-teal-300 shadow-[0_4px_20px_-4px_rgba(16,185,129,0.18)]',
            badgePillClass: 'bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700',
            badgeIcon: 'gem',
            badgeIconClassName: 'text-emerald-200',
            badgeText: 'Order Kilat 24/7',
            titleGradientClass: 'bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-700 drop-shadow-[0_10px_20px_rgba(16,185,129,0.16)]',
            searchIconFocusClass: 'text-emerald-600',
            searchInputFocusClass: 'focus:border-emerald-600 focus:ring-emerald-600/15',
        },
        landing: {
            loginButtonClass: 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 shadow-emerald-500/20',
            christmasLights: false,
            santaHat: false,
        },
        auth: {
            panelClass: 'bg-gradient-to-br from-[#ECFDF5] via-[#F4FBF8] to-[#F0FDFA]',
            badge: {
                text: 'Aman & Bergaransi',
                icon: 'gem',
                className: 'bg-white/90 border-emerald-200/80 text-emerald-700',
                iconClassName: 'text-teal-500',
            },
        },
    },
    {
        id: 'sunset',
        label: 'Sunset Coral',
        description: 'Hangat senja rose–amber yang cerah, energik, dan kekinian.',
        icon: 'sun',
        effects: [],
        background: {
            backgroundColor: '#FFF9F7',
            backgroundImage: `
                linear-gradient(to right, rgba(244, 63, 94, 0.035) 1px, transparent 1px),
                linear-gradient(to bottom, rgba(244, 63, 94, 0.035) 1px, transparent 1px),
                radial-gradient(circle at 12% 14%, rgba(254, 215, 170, 0.55) 0%, transparent 45%),
                radial-gradient(circle at 88% 84%, rgba(254, 205, 211, 0.55) 0%, transparent 48%),
                linear-gradient(180deg, #FFF1F2 0%, #FFF9F7 55%, #FFFBEB 100%)
            `,
            backgroundSize: '45px 45px, 45px 45px, 100% 100%, 100% 100%, 100% 100%',
        },
        topStrip: {
            text: 'Noxarianet — Top Up Kilat & Aplikasi Premium Harga Bersahabat.',
            icon: 'sun',
            className: 'bg-gradient-to-r from-rose-600 via-orange-500 to-amber-500 text-white',
            iconClassName: 'text-amber-100',
        },
        hero: {
            badgeBorderClass: 'border-rose-200/90 hover:border-amber-300 shadow-[0_4px_20px_-4px_rgba(244,63,94,0.18)]',
            badgePillClass: 'bg-gradient-to-r from-rose-600 via-orange-500 to-amber-500',
            badgeIcon: 'sun',
            badgeIconClassName: 'text-amber-100',
            badgeText: 'Order Kilat 24/7',
            titleGradientClass: 'bg-gradient-to-r from-rose-600 via-orange-500 to-amber-500 drop-shadow-[0_10px_20px_rgba(244,63,94,0.16)]',
            searchIconFocusClass: 'text-rose-600',
            searchInputFocusClass: 'focus:border-rose-500 focus:ring-rose-500/15',
        },
        landing: {
            loginButtonClass: 'bg-gradient-to-r from-rose-600 to-amber-500 hover:from-rose-700 hover:to-amber-600 shadow-rose-500/20',
            christmasLights: false,
            santaHat: false,
        },
        auth: {
            panelClass: 'bg-gradient-to-br from-[#FFF1F2] via-[#FFF7ED] to-[#FFFBEB]',
            badge: {
                text: 'Cepat & Praktis',
                icon: 'sun',
                className: 'bg-white/90 border-rose-200/80 text-rose-700',
                iconClassName: 'text-amber-500',
            },
        },
    },
    {
        id: 'royal',
        label: 'Royal Gold',
        description: 'Ungu gelap mewah berpadu aksen emas premium yang berkelas.',
        icon: 'crown',
        effects: [],
        background: {
            backgroundColor: '#FAF8FF',
            backgroundImage: `
                linear-gradient(to right, rgba(91, 33, 182, 0.04) 1px, transparent 1px),
                linear-gradient(to bottom, rgba(91, 33, 182, 0.04) 1px, transparent 1px),
                radial-gradient(circle at 12% 14%, rgba(253, 230, 138, 0.45) 0%, transparent 45%),
                radial-gradient(circle at 88% 84%, rgba(221, 214, 254, 0.65) 0%, transparent 48%),
                linear-gradient(180deg, #F5F3FF 0%, #FAF8FF 55%, #FFFDF7 100%)
            `,
            backgroundSize: '45px 45px, 45px 45px, 100% 100%, 100% 100%, 100% 100%',
        },
        topStrip: {
            text: 'Noxarianet — Layanan Digital Premium Berkualitas & Proses Otomatis.',
            icon: 'crown',
            className: 'bg-gradient-to-r from-slate-900 via-purple-900 to-amber-600 text-white',
            iconClassName: 'text-amber-300',
        },
        hero: {
            badgeBorderClass: 'border-amber-300/80 hover:border-purple-400 shadow-[0_4px_20px_-4px_rgba(91,33,182,0.18)]',
            badgePillClass: 'bg-gradient-to-r from-slate-900 via-purple-700 to-amber-600',
            badgeIcon: 'crown',
            badgeIconClassName: 'text-amber-300',
            badgeText: 'Layanan Premium 24/7',
            titleGradientClass: 'bg-gradient-to-r from-slate-900 via-purple-700 to-amber-600 drop-shadow-[0_10px_20px_rgba(91,33,182,0.14)]',
            searchIconFocusClass: 'text-purple-700',
            searchInputFocusClass: 'focus:border-purple-700 focus:ring-purple-700/15',
        },
        landing: {
            loginButtonClass: 'bg-gradient-to-r from-slate-900 via-purple-700 to-amber-600 hover:from-slate-800 hover:to-amber-700 shadow-purple-500/20',
            christmasLights: false,
            santaHat: false,
        },
        auth: {
            panelClass: 'bg-gradient-to-br from-[#F5F3FF] via-[#FAF8FF] to-[#FFFBEB]',
            badge: {
                text: 'Layanan Premium',
                icon: 'crown',
                className: 'bg-white/90 border-amber-300/80 text-purple-800',
                iconClassName: 'text-amber-500',
            },
        },
    },
];

export const THEME_PRESET_IDS = THEME_PRESETS.map((preset) => preset.id);
export const THEME_GREETING_IDS = THEME_PRESET_IDS.filter((id) => id !== DEFAULT_THEME_ID);

/**
 * Normalisasi ID tema ke preset yang valid; fallback ke default.
 * @param {unknown} value
 * @returns {string}
 */
export function normalizeThemeId(value) {
    if (typeof value !== 'string') return DEFAULT_THEME_ID;
    const id = value.trim().toLowerCase();
    return THEME_PRESET_IDS.includes(id) ? id : DEFAULT_THEME_ID;
}

/**
 * Ambil objek preset dasar berdasarkan ID (fallback ke default).
 * @param {unknown} themeId
 */
export function getThemePreset(themeId) {
    const id = normalizeThemeId(themeId);
    return THEME_PRESETS.find((preset) => preset.id === id) || THEME_PRESETS[0];
}

/**
 * Normalisasi peta teks ucapan custom per tema: hanya preset non-default,
 * string di-trim, entri kosong dibuang, panjang dipotong ke batas maksimum.
 * Urutan key mengikuti urutan preset agar perbandingan JSON stabil.
 *
 * @param {unknown} value
 * @returns {Record<string, string>}
 */
export function normalizeThemeGreetingTexts(value) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {};

    const result = {};
    for (const id of THEME_GREETING_IDS) {
        const raw = value[id];
        if (typeof raw !== 'string') continue;
        const text = raw.trim();
        if (!text) continue;
        result[id] = text.slice(0, THEME_GREETING_MAX_LENGTH);
    }
    return result;
}

/**
 * Terapkan teks ucapan custom ke preset: mengganti sekaligus teks banner atas,
 * badge hero, dan badge halaman login. Tema default tidak terpengaruh.
 *
 * @param {unknown} themeId
 * @param {unknown} greetingTexts
 */
export function resolveThemePreset(themeId, greetingTexts) {
    const id = normalizeThemeId(themeId);
    const base = THEME_PRESETS.find((preset) => preset.id === id) || THEME_PRESETS[0];
    if (id === DEFAULT_THEME_ID) return base;

    const customText = normalizeThemeGreetingTexts(greetingTexts)[id];
    if (!customText) return base;

    return {
        ...base,
        topStrip: base.topStrip ? { ...base.topStrip, text: customText } : base.topStrip,
        hero: { ...base.hero, badgeText: customText },
        auth: {
            ...base.auth,
            badge: base.auth.badge ? { ...base.auth.badge, text: customText } : base.auth.badge,
        },
    };
}

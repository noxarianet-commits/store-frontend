import { useEffect, useState } from 'react';
import { Search, X, Zap, Snowflake, Sparkles, MoonStar, Flag, Cpu, Ghost, Waves, Gem, Sun, Crown } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';

const BADGE_ICONS = {
    zap: Zap,
    snowflake: Snowflake,
    sparkles: Sparkles,
    moon: MoonStar,
    flag: Flag,
    cpu: Cpu,
    ghost: Ghost,
    waves: Waves,
    gem: Gem,
    sun: Sun,
    crown: Crown,
};

/**
 * HeroSection — Hero banner with status badge, heading, and typewriter search bar.
 */
const HeroSection = ({ settings, searchQuery, onSearchChange }) => {
    const [typedPlaceholder, setTypedPlaceholder] = useState('');
    const [isFocused, setIsFocused] = useState(false);
    const { theme } = useTheme();
    const { hero } = theme;
    const BadgeIcon = BADGE_ICONS[hero.badgeIcon] || Zap;

    // Typewriter Effect for Search Placeholder
    useEffect(() => {
        if (isFocused || searchQuery) return;

        const phrases = [
            'CapCut Premium',
            'Mobile Legends',
            'Jasa Pembuatan Website',
            'Free Fire',
            'Script Bot WhatsApp',
            'Spotify Premium',
            'Netflix Premium',
            'PUBG Mobile',
            'Canva Pro',
            'ChatGPT Plus',
        ];

        let phraseIdx = 0;
        let charIdx = 0;
        let isDeleting = false;
        let timeout;

        const tick = () => {
            const currentPhrase = phrases[phraseIdx];
            if (!isDeleting) {
                setTypedPlaceholder(currentPhrase.substring(0, charIdx + 1));
                charIdx++;
                if (charIdx === currentPhrase.length) {
                    isDeleting = true;
                    timeout = setTimeout(tick, 1500);
                    return;
                }
                timeout = setTimeout(tick, 80);
            } else {
                setTypedPlaceholder(currentPhrase.substring(0, charIdx - 1));
                charIdx--;
                if (charIdx === 0) {
                    isDeleting = false;
                    phraseIdx = (phraseIdx + 1) % phrases.length;
                    timeout = setTimeout(tick, 400);
                    return;
                }
                timeout = setTimeout(tick, 40);
            }
        };

        timeout = setTimeout(tick, 500);
        return () => clearTimeout(timeout);
    }, [isFocused, searchQuery]);

    const siteContent = settings.site_content || {
        heroTitle: 'Solusi Digital Cerdas,',
        heroSubtitle: 'Untuk Kebutuhan Tanpa Batas.',
        heroDesc: 'Tingkatkan produktivitas dan hiburanmu dengan layanan premium terjangkau.',
    };

    const rawShopStatus = settings?.shop_status;
    const isShopOpen = rawShopStatus === undefined || rawShopStatus === null
        ? true
        : typeof rawShopStatus === 'object'
            ? rawShopStatus.isOpen !== false
            : typeof rawShopStatus === 'boolean'
                ? rawShopStatus
                : typeof rawShopStatus === 'string'
                    ? rawShopStatus.trim().toUpperCase() === 'OPEN' || rawShopStatus.trim().toUpperCase() === 'TRUE' || rawShopStatus.trim() === '1'
                    : true;

    return (
        <section className="text-center pt-5 sm:pt-10 pb-2 sm:pb-3">
            {/* Badge Status */}
            <div className={`inline-flex items-center gap-2 bg-white/90 hover:bg-white backdrop-blur-md border rounded-full pl-3 pr-1.5 py-1 mb-3.5 sm:mb-5 transition-all duration-300 group cursor-default ${hero.badgeBorderClass}`}>
                <span className="relative flex h-2 w-2 shrink-0">
                    {isShopOpen ? (
                        <>
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.7)]"></span>
                        </>
                    ) : (
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500 shadow-[0_0_6px_rgba(244,63,94,0.6)]"></span>
                    )}
                </span>
                <span className={`text-[11px] sm:text-xs font-bold tracking-tight ${isShopOpen ? 'text-slate-800' : 'text-rose-600 pr-2'}`}>
                    {isShopOpen ? 'Online 24/7' : 'Toko Sedang Tutup'}
                </span>
                {isShopOpen && (
                    <>
                        <span className="h-3.5 w-px bg-slate-200/90" />
                        <span className={`relative overflow-hidden inline-flex items-center gap-1 text-[10.5px] sm:text-[11px] font-bold text-white px-2.5 py-0.5 rounded-full tracking-wide shadow-xs ${hero.badgePillClass}`}>
                            <span className="shimmer-silver-sweep opacity-40" />
                            <BadgeIcon size={10} className={`relative z-10 shrink-0 ${hero.badgeIconClass}`} />
                            <span className="relative z-10">
                                {hero.badgeText}
                            </span>
                        </span>
                    </>
                )}
            </div>

            {/* Heading */}
            <h1 className="text-[28px] sm:text-5xl md:text-6xl lg:text-[60px] font-black tracking-[-0.035em] text-slate-950 mb-2.5 sm:mb-4 leading-[1.12]">
                {siteContent.heroTitle}
                <br />
                <span className={`text-transparent bg-clip-text inline-block ${hero.titleGradientClass}`}>
                    {siteContent.heroSubtitle}
                </span>
            </h1>

            {/* Subtitle */}
            <p className="text-xs sm:text-base md:text-lg text-slate-500 max-w-xl mx-auto leading-relaxed mb-5 sm:mb-7 font-normal">
                {siteContent.heroDesc}
            </p>

            {/* Search Bar */}
            <div className="max-w-xl mx-auto mb-0.5">
                <div className="relative">
                    <Search 
                        size={17} 
                        className={`absolute left-3.5 sm:left-4 top-1/2 -translate-y-1/2 transition-colors ${
                            isFocused ? hero.searchIconFocusClass : 'text-slate-600'
                        }`} 
                    />
                    <input
                        type="text"
                        placeholder={isFocused ? 'Ketik nama produk...' : typedPlaceholder || 'Cari produk...'}
                        value={searchQuery}
                        onChange={(e) => onSearchChange(e.target.value)}
                        onFocus={() => setIsFocused(true)}
                        onBlur={() => setIsFocused(false)}
                        className={`w-full bg-white border-2 border-slate-300 hover:border-slate-400 rounded-2xl py-2.5 sm:py-3.5 pl-10 sm:pl-12 pr-10 sm:pr-11 text-xs sm:text-sm font-medium text-slate-900 placeholder-slate-500 focus:outline-none focus:ring-4 shadow-md shadow-slate-200/60 transition-all duration-200 ${hero.searchInputFocusClass}`}
                    />
                    {searchQuery && (
                        <button
                            type="button"
                            onClick={() => onSearchChange('')}
                            className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors"
                            title="Hapus pencarian"
                            aria-label="Hapus pencarian"
                        >
                            <X size={16} />
                        </button>
                    )}
                </div>
            </div>
        </section>
    );
};

export default HeroSection;

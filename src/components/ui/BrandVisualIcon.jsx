import {
    Gamepad2,
    Swords,
    Flame,
    Crosshair,
    Crown,
    Sparkles,
    Target,
    Trophy,
    Shield,
    Zap,
    Wallet,
} from 'lucide-react';

/**
 * Resolve rich brand/game visual config based on product name & category.
 * Gives OkeConnect and fallback Game / E-Wallet items a sharp, modern look.
 */
function resolveBrandVisual(product) {
    const name = (product?.name || '').toLowerCase();
    const category = (product?.category || '').toLowerCase();
    const isEwallet = category.includes('wallet') || /dana|ovo|gopay|gojek|shopee|linkaja|isaku|i\.saku|maxim|grab|sakuku|doku/i.test(name);
    const isGame = category.includes('game') || category.includes('top up') || category.includes('topup') ||
        /mobile legends|mlbb|free fire|pubg|valorant|genshin|honor of kings|hok|call of duty|codm|roblox|steam|clash|brawl|domino|aov|arena of valor|point blank|ragnarok|honkai|zenless|stumble|minecraft|fc mobile|efootball/i.test(name);

    // ═══ E-WALLET BRANDS ═══
    if (isEwallet) {
        if (/dana/i.test(name)) {
            return {
                type: 'ewallet',
                bg: 'bg-gradient-to-br from-[#118EEA] to-[#0B6BCB]',
                ring: 'border-[#38BDF8]/40',
                label: 'DANA',
                svg: (
                    <svg viewBox="0 0 36 36" fill="none" className="w-8 h-8 sm:w-9 sm:h-9">
                        <path d="M7 14.5C11.5 11 16.5 11 21 14C24.5 16.3 27.2 15.8 29 14.2V21.5C27.2 23.1 24.5 23.6 21 21.3C16.5 18.3 11.5 18.3 7 21.8V14.5Z" fill="#FFFFFF" />
                    </svg>
                ),
            };
        }
        if (/ovo/i.test(name)) {
            return {
                type: 'ewallet',
                bg: 'bg-gradient-to-br from-[#5B35B5] to-[#3B1E7A]',
                ring: 'border-purple-300/40',
                label: 'OVO',
                svg: (
                    <svg viewBox="0 0 36 36" fill="none" className="w-8 h-8 sm:w-9 sm:h-9">
                        <circle cx="18" cy="18" r="8.5" stroke="#FFFFFF" strokeWidth="3.8" />
                    </svg>
                ),
            };
        }
        if (/gopay|gojek/i.test(name)) {
            return {
                type: 'ewallet',
                bg: 'bg-gradient-to-br from-[#00AED6] to-[#0088B8]',
                ring: 'border-cyan-200/40',
                label: 'GOPAY',
                svg: (
                    <svg viewBox="0 0 36 36" fill="none" className="w-8 h-8 sm:w-9 sm:h-9">
                        <rect x="8" y="10" width="20" height="16" rx="4.5" fill="#FFFFFF" fillOpacity="0.2" stroke="#FFFFFF" strokeWidth="2.4" />
                        <circle cx="22.5" cy="18" r="2.6" fill="#FFFFFF" />
                        <path d="M11 10V8.5C11 7.67 11.67 7 12.5 7H21" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
                    </svg>
                ),
            };
        }
        if (/shopee/i.test(name)) {
            return {
                type: 'ewallet',
                bg: 'bg-gradient-to-br from-[#FF5722] to-[#E63917]',
                ring: 'border-orange-200/40',
                label: 'SPAY',
                svg: (
                    <svg viewBox="0 0 36 36" fill="none" className="w-8 h-8 sm:w-9 sm:h-9">
                        <path d="M13 13C13 10.2386 15.2386 8 18 8C20.7614 8 23 10.2386 23 13" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
                        <rect x="9" y="13" width="18" height="15" rx="3.5" fill="#FFFFFF" />
                        <path d="M20.5 18C19.8 17.3 18.8 17 17.8 17C16.4 17 15.5 17.7 15.5 18.6C15.5 19.6 16.5 20 18 20.3C19.6 20.6 20.7 21.1 20.7 22.3C20.7 23.4 19.6 24.2 18 24.2C16.7 24.2 15.7 23.8 15 23.1" stroke="#EE4D2D" strokeWidth="2.1" strokeLinecap="round" />
                    </svg>
                ),
            };
        }
        if (/linkaja/i.test(name)) {
            return {
                type: 'ewallet',
                bg: 'bg-gradient-to-br from-[#E82529] to-[#B91C1C]',
                ring: 'border-rose-200/40',
                label: 'LINKAJA',
                svg: (
                    <svg viewBox="0 0 36 36" fill="none" className="w-8 h-8 sm:w-9 sm:h-9">
                        <path d="M11 10V23.5H23" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
                        <circle cx="24" cy="12" r="3.2" fill="#FFFFFF" />
                    </svg>
                ),
            };
        }
        if (/maxim/i.test(name)) {
            return {
                type: 'ewallet',
                bg: 'bg-gradient-to-br from-[#FACC15] to-[#EAB308]',
                ring: 'border-yellow-200/60',
                label: 'MAXIM',
                darkText: true,
                svg: (
                    <svg viewBox="0 0 36 36" fill="none" className="w-8 h-8 sm:w-9 sm:h-9">
                        <path d="M9 24V12L14.5 19.5L18 14L21.5 19.5L27 12V24" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                ),
            };
        }
        if (/isaku|i\.saku/i.test(name)) {
            return {
                type: 'ewallet',
                bg: 'bg-gradient-to-br from-[#2563EB] to-[#1D4ED8]',
                ring: 'border-blue-300/40',
                label: 'i.SAKU',
                svg: (
                    <svg viewBox="0 0 36 36" fill="none" className="w-8 h-8 sm:w-9 sm:h-9">
                        <circle cx="18" cy="11.5" r="2.5" fill="#FACC15" />
                        <rect x="15.5" y="16" width="5" height="11" rx="2.5" fill="#FFFFFF" />
                    </svg>
                ),
            };
        }
        if (/grab/i.test(name)) {
            return {
                type: 'ewallet',
                bg: 'bg-gradient-to-br from-[#00B14F] to-[#008A3D]',
                ring: 'border-emerald-200/40',
                label: 'GRAB',
                Icon: Wallet,
            };
        }
        return {
            type: 'ewallet',
            bg: 'bg-gradient-to-br from-emerald-500 to-teal-600',
            ring: 'border-emerald-200/40',
            label: 'WALLET',
            Icon: Wallet,
        };
    }

    // ═══ GAME BRANDS ═══
    if (isGame) {
        if (/mobile legends|mlbb/i.test(name)) {
            return {
                type: 'game',
                bg: 'bg-gradient-to-br from-[#1E3A8A] via-[#3B82F6] to-[#1D4ED8]',
                ring: 'border-amber-300/50',
                badge: 'MLBB',
                badgeBg: 'bg-amber-400 text-slate-950',
                Icon: Swords,
                iconColor: 'text-amber-300',
            };
        }
        if (/free fire|ff\b/i.test(name)) {
            return {
                type: 'game',
                bg: 'bg-gradient-to-br from-[#991B1B] via-[#EA580C] to-[#F59E0B]',
                ring: 'border-orange-300/50',
                badge: 'FF',
                badgeBg: 'bg-white text-orange-700',
                Icon: Flame,
                iconColor: 'text-amber-200',
            };
        }
        if (/pubg/i.test(name)) {
            return {
                type: 'game',
                bg: 'bg-gradient-to-br from-[#1E293B] via-[#334155] to-[#0F172A]',
                ring: 'border-amber-400/50',
                badge: 'PUBGM',
                badgeBg: 'bg-amber-400 text-slate-950',
                Icon: Crosshair,
                iconColor: 'text-amber-400',
            };
        }
        if (/valorant/i.test(name)) {
            return {
                type: 'game',
                bg: 'bg-gradient-to-br from-[#0F172A] via-[#9F1239] to-[#E11D48]',
                ring: 'border-rose-300/50',
                badge: 'VAL',
                badgeBg: 'bg-rose-500 text-white',
                Icon: Target,
                iconColor: 'text-white',
            };
        }
        if (/honor of kings|hok/i.test(name)) {
            return {
                type: 'game',
                bg: 'bg-gradient-to-br from-[#312E81] via-[#4F46E5] to-[#B45309]',
                ring: 'border-amber-300/50',
                badge: 'HOK',
                badgeBg: 'bg-amber-300 text-slate-950',
                Icon: Crown,
                iconColor: 'text-amber-300',
            };
        }
        if (/genshin|honkai|zenless/i.test(name)) {
            return {
                type: 'game',
                bg: 'bg-gradient-to-br from-[#3B0764] via-[#7E22CE] to-[#0EA5E9]',
                ring: 'border-sky-300/50',
                badge: /honkai/i.test(name) ? 'HSR' : /zenless/i.test(name) ? 'ZZZ' : 'GI',
                badgeBg: 'bg-white/90 text-purple-800',
                Icon: Sparkles,
                iconColor: 'text-sky-200',
            };
        }
        if (/call of duty|codm|cod\b|point blank/i.test(name)) {
            return {
                type: 'game',
                bg: 'bg-gradient-to-br from-[#18181B] via-[#27272A] to-[#713F12]',
                ring: 'border-yellow-400/40',
                badge: /point blank/i.test(name) ? 'PB' : 'CODM',
                badgeBg: 'bg-yellow-400 text-slate-950',
                Icon: Crosshair,
                iconColor: 'text-yellow-300',
            };
        }
        if (/roblox/i.test(name)) {
            return {
                type: 'game',
                bg: 'bg-gradient-to-br from-[#1E293B] via-[#334155] to-[#DC2626]',
                ring: 'border-slate-300/40',
                badge: 'RBX',
                badgeBg: 'bg-white text-slate-900',
                Icon: Gamepad2,
                iconColor: 'text-white',
            };
        }
        if (/clash|brawl|arena of valor|aov/i.test(name)) {
            return {
                type: 'game',
                bg: 'bg-gradient-to-br from-[#1E40AF] via-[#6D28D9] to-[#4C1D95]',
                ring: 'border-amber-300/40',
                badge: /aov|arena/i.test(name) ? 'AOV' : 'GAME',
                badgeBg: 'bg-amber-400 text-slate-950',
                Icon: Shield,
                iconColor: 'text-amber-300',
            };
        }
        if (/fc mobile|efootball|fifa/i.test(name)) {
            return {
                type: 'game',
                bg: 'bg-gradient-to-br from-[#064E3B] via-[#059669] to-[#0F172A]',
                ring: 'border-emerald-300/40',
                badge: 'SPORT',
                badgeBg: 'bg-emerald-300 text-slate-950',
                Icon: Trophy,
                iconColor: 'text-emerald-200',
            };
        }
        return {
            type: 'game',
            bg: 'bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700',
            ring: 'border-purple-300/40',
            badge: 'GAME',
            badgeBg: 'bg-white/90 text-indigo-700',
            Icon: Gamepad2,
            iconColor: 'text-white',
        };
    }

    return null;
}

/**
 * Check whether an existing image URL comes from OkeConnect's generic/default CDN
 * so we can upgrade it with our cleaner vector visual.
 */
export function isOkeconnectDefaultImage(product) {
    const img = product?.image || product?.icon || '';
    if (!img) return true;
    return /okeconnect/i.test(img);
}

/**
 * BrandVisualIcon — Renders a crisp, themed emblem for Game & E-Wallet products.
 */
const BrandVisualIcon = ({ product, className = '' }) => {
    const visual = resolveBrandVisual(product);
    if (!visual) return null;

    const IconComp = visual.Icon || Zap;

    return (
        <div
            className={`relative w-full h-full flex flex-col items-center justify-center overflow-hidden select-none ${visual.bg} ${className}`}
        >
            {/* Subtle glossy top highlight */}
            <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/20 to-transparent pointer-events-none" />

            {visual.svg ? (
                <div className="relative z-10 flex items-center justify-center">
                    {visual.svg}
                </div>
            ) : (
                <IconComp
                    size={26}
                    className={`relative z-10 drop-shadow-xs ${visual.iconColor || 'text-white'}`}
                    strokeWidth={2.2}
                />
            )}

            {visual.type === 'game' && visual.badge && (
                <span
                    className={`relative z-10 mt-1 px-1.5 py-[1px] rounded text-[8px] font-black tracking-wider leading-tight shadow-2xs ${visual.badgeBg}`}
                >
                    {visual.badge}
                </span>
            )}
        </div>
    );
};

export { resolveBrandVisual };
export default BrandVisualIcon;

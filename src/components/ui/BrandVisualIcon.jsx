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
} from 'lucide-react';

/**
 * Resolve rich game visual config based on product name & category.
 * Gives OkeConnect and fallback Game items a sharp, modern look.
 */
function resolveBrandVisual(product) {
    const name = (product?.name || '').toLowerCase();
    const category = (product?.category || '').toLowerCase();

    // ═══ SPECIFIC E-WALLET UPGRADES (DOKU, inDriver, i.saku Indomaret, KasPro) ═══
    if (/doku/i.test(name)) {
        return {
            type: 'ewallet',
            forceOverride: true,
            bg: 'bg-gradient-to-br from-[#E11D48] via-[#DC2626] to-[#9F1239]',
            badge: 'DOKU',
            badgeBg: 'bg-white/95 text-[#BE123C]',
            svg: (
                <svg viewBox="0 0 36 36" fill="none" className="w-7 h-7 sm:w-8 sm:h-8">
                    <path d="M10 9.5H17.5C22.4706 9.5 26.5 13.3056 26.5 18C26.5 22.6944 22.4706 26.5 17.5 26.5H10V9.5Z" stroke="#FFFFFF" strokeWidth="3.2" strokeLinejoin="round" />
                    <circle cx="17.5" cy="18" r="3" fill="#FFFFFF" />
                </svg>
            ),
        };
    }

    if (/in\s*driver|indrive/i.test(name)) {
        return {
            type: 'ewallet',
            forceOverride: true,
            bg: 'bg-gradient-to-br from-[#16A34A] via-[#22C55E] to-[#15803D]',
            badge: 'inDrive',
            badgeBg: 'bg-[#BEF264] text-slate-950',
            svg: (
                <svg viewBox="0 0 36 36" fill="none" className="w-7 h-7 sm:w-8 sm:h-8">
                    <rect x="8" y="11" width="20" height="14" rx="4" fill="#FFFFFF" fillOpacity="0.18" stroke="#FFFFFF" strokeWidth="2.3" />
                    <circle cx="14" cy="15.5" r="1.6" fill="#BEF264" />
                    <path d="M14 19V22.5M18.5 22.5V17.5C18.5 16.4 19.4 15.5 20.5 15.5C21.6 15.5 22.5 16.4 22.5 17.5V22.5" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
                </svg>
            ),
        };
    }

    if (/i[\s.]*saku|indomaret/i.test(name)) {
        return {
            type: 'ewallet',
            forceOverride: true,
            bg: 'bg-gradient-to-br from-[#1D4ED8] via-[#2563EB] to-[#1E40AF]',
            badge: 'i.saku',
            badgeBg: 'bg-[#FACC15] text-slate-950',
            svg: (
                <svg viewBox="0 0 36 36" fill="none" className="w-7 h-7 sm:w-8 sm:h-8">
                    <rect x="8.5" y="10.5" width="19" height="15" rx="4" fill="#FFFFFF" fillOpacity="0.16" stroke="#FFFFFF" strokeWidth="2.2" />
                    <circle cx="18" cy="14.2" r="1.9" fill="#FACC15" />
                    <rect x="16.4" y="17.5" width="3.2" height="5.5" rx="1.6" fill="#FFFFFF" />
                </svg>
            ),
        };
    }

    if (/kaspro/i.test(name)) {
        return {
            type: 'ewallet',
            forceOverride: true,
            bg: 'bg-gradient-to-br from-[#7C3AED] via-[#5B21B6] to-[#3730A3]',
            badge: 'KASPRO',
            badgeBg: 'bg-cyan-300 text-slate-950',
            svg: (
                <svg viewBox="0 0 36 36" fill="none" className="w-7 h-7 sm:w-8 sm:h-8">
                    <rect x="8" y="10" width="20" height="16" rx="4" fill="#FFFFFF" fillOpacity="0.16" stroke="#FFFFFF" strokeWidth="2.2" />
                    <path d="M14.5 14V22M14.5 18L20.5 14M16.5 16.8L21 22" stroke="#FFFFFF" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            ),
        };
    }

    const isEwallet = category.includes('wallet') || /dana|ovo|gopay|gojek|shopee|linkaja|maxim|grab|sakuku|astrapay|flazz|brizzi|tapcash|e-money/i.test(name);
    if (isEwallet) return null;

    const isGame = category.includes('game') || category.includes('top up') || category.includes('topup') ||
        /mobile legends|mlbb|free fire|pubg|valorant|genshin|honor of kings|hok|call of duty|codm|roblox|steam|clash|brawl|domino|aov|arena of valor|point blank|ragnarok|honkai|zenless|stumble|minecraft|fc mobile|efootball/i.test(name);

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

            {(visual.type === 'game' || visual.type === 'ewallet') && visual.badge && (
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

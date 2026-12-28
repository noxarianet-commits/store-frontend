import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Zap, ChevronLeft, ChevronRight, Flame, Clock } from 'lucide-react';
import { ProductIcon } from './ProductCard';
import { iconMap } from '../../utils/iconConfig';
import { formatRp } from '../../utils/currencyUtils';
import api from '../../api';
import { getSessionStatus } from '../../utils/flashSaleStorage';

export function useTargetCountdown(targetIso) {
    const [nowMs, setNowMs] = useState(() => Date.now());

    useEffect(() => {
        const timer = setInterval(() => setNowMs(Date.now()), 1000);
        return () => clearInterval(timer);
    }, []);

    const targetMs = targetIso ? new Date(targetIso).getTime() : 0;
    const diffSec = Math.max(0, Math.floor((targetMs - nowMs) / 1000));

    const hours = String(Math.floor(diffSec / 3600)).padStart(2, '0');
    const minutes = String(Math.floor((diffSec % 3600) / 60)).padStart(2, '0');
    const seconds = String(diffSec % 60).padStart(2, '0');

    return { hours, minutes, seconds, nowMs };
}

export function FlashSaleCard({ item, isUpcoming, isFullGrid, isDesktopGrid }) {
    const isProductPromo = item.entryType === 'product' || item.isProductPromo;
    const remaining = Math.max(0, item.quota - item.sold);
    const isSoldOut = !isProductPromo && !isUpcoming && remaining === 0;
    const percentRemaining = item.quota > 0 ? Math.round((remaining / item.quota) * 100) : 0;
    const percentSold = item.quota > 0 ? Math.min(100, Math.round((item.sold / item.quota) * 100)) : 100;
    const isCritical = !isUpcoming && !isSoldOut && percentRemaining <= 25;
    const discountPercent = item.originalPrice > item.flashPrice
        ? Math.round(((item.originalPrice - item.flashPrice) / item.originalPrice) * 100)
        : 0;

    const FallbackIcon = iconMap[item.product?.icon || item.icon] || Zap;
    const displayProduct = item.product || {
        name: item.productName,
        category: item.category,
        icon: item.icon,
        image: item.image,
    };

    const targetLink = item.product
        ? (item.product.is_service_table ? `/service/${item.product.id}` : `/product/${item.product.id}`)
        : item.productId
            ? `/product/${item.productId}`
            : '/#katalog';

    const CardWrapper = isSoldOut || isUpcoming ? 'div' : Link;
    const wrapperProps = isSoldOut || isUpcoming ? {} : { to: targetLink };

    return (
        <CardWrapper
            {...wrapperProps}
            className={`group relative ${
                isFullGrid
                    ? 'w-full'
                    : isDesktopGrid
                        ? 'w-[136px] sm:w-[156px] lg:w-full shrink-0 snap-start'
                        : 'w-[136px] sm:w-[156px] shrink-0 snap-start'
            } rounded-xl sm:rounded-2xl bg-white border transition-all duration-200 p-2 sm:p-2.5 flex flex-col justify-between select-none ${
                isSoldOut
                    ? 'border-slate-200/80 opacity-65 cursor-not-allowed'
                    : isUpcoming
                        ? 'border-purple-100/90 opacity-90 cursor-default'
                        : 'border-purple-100/90 hover:border-purple-300/90 shadow-[0_2px_10px_rgba(124,58,237,0.04)] hover:shadow-[0_10px_22px_-6px_rgba(124,58,237,0.16)] hover:-translate-y-0.5 active:scale-[0.98]'
            }`}
        >
            {/* Discount / Sold Out Badge */}
            {isSoldOut ? (
                <span className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 z-10 text-[8px] sm:text-[9px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-500 border border-slate-200">
                    Habis
                </span>
            ) : discountPercent > 0 && (
                <span className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 z-10 inline-flex items-center text-[8.5px] sm:text-[9.5px] font-extrabold px-1.5 py-0.5 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-xs">
                    -{discountPercent}%
                </span>
            )}

            {/* Top: Compact Responsive Icon + Name + Variant */}
            <div className="flex flex-col items-center text-center pt-0.5">
                <ProductIcon
                    product={displayProduct}
                    fallbackIcon={FallbackIcon}
                    className="!w-9 !h-9 sm:!w-11 sm:!h-11 !mb-1.5 sm:!mb-2 !mt-0 !rounded-xl shadow-2xs"
                />
                <span className="hidden sm:block text-[8.5px] font-bold uppercase tracking-wider text-purple-600/80 mb-0.5">
                    {item.category}
                </span>
                <h3 className="text-[11px] sm:text-xs font-extrabold text-slate-900 leading-tight line-clamp-1 group-hover:text-purple-600 transition-colors">
                    {item.productName}
                </h3>
                <p className="text-[9.5px] sm:text-[10.5px] font-medium text-slate-500 line-clamp-1 mt-0.5">
                    {item.variantName}
                </p>
            </div>

            {/* Bottom: Compact Price + Quota Bar */}
            <div className="mt-2 pt-1.5 border-t border-slate-100/90">
                <div className="flex items-end justify-between gap-1 mb-1">
                    <div className="min-w-0">
                        <p className="text-[9px] text-slate-400 line-through leading-none">
                            {formatRp(item.originalPrice)}
                        </p>
                        <p className={`text-xs sm:text-[13px] font-black tracking-tight leading-tight mt-0.5 ${isSoldOut ? 'text-slate-500' : 'text-purple-700'}`}>
                            {formatRp(item.flashPrice)}
                        </p>
                    </div>
                    {!isSoldOut && Math.round((item.originalPrice - item.flashPrice) / 1000) > 0 && (
                        <span className="hidden sm:inline-block text-[8.5px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-1 py-0.5 rounded shrink-0">
                            -{Math.round((item.originalPrice - item.flashPrice) / 1000)}rb
                        </span>
                    )}
                </div>

                {/* Promo produk: tanpa kuota, jadi tidak ada progress bar */}
                {isProductPromo ? (
                    <div className="flex items-center justify-between text-[9px] font-semibold">
                        <span className="text-purple-600 font-bold truncate">
                            {isUpcoming ? 'Segera · Semua varian' : 'Promo semua varian · Tanpa kuota'}
                        </span>
                    </div>
                ) : (
                /* Quota Progress Bar */
                <div className="space-y-0.5">
                    <div className="w-full h-1 rounded-full bg-slate-100 overflow-hidden">
                        <div
                            className={`h-full rounded-full transition-all duration-500 ${
                                isSoldOut
                                    ? 'bg-slate-300'
                                    : isUpcoming
                                        ? 'bg-purple-200'
                                        : isCritical
                                            ? 'bg-gradient-to-r from-amber-400 via-amber-500 to-purple-600'
                                            : 'bg-gradient-to-r from-purple-500 to-indigo-500'
                            }`}
                            style={{ width: `${isUpcoming ? 15 : percentSold}%` }}
                        />
                    </div>
                    <div className="flex items-center justify-between text-[9px] font-semibold">
                        {isUpcoming ? (
                            <span className="text-purple-600 font-bold truncate">Segera · Kuota {item.quota}</span>
                        ) : isSoldOut ? (
                            <span className="text-slate-400">Kuota habis</span>
                        ) : isCritical ? (
                            <span className="inline-flex items-center gap-0.5 text-amber-600 font-bold">
                                <Flame className="w-2.5 h-2.5 fill-amber-500 text-amber-500 shrink-0" />
                                Sisa {remaining}!
                            </span>
                        ) : (
                            <span className="text-slate-500">
                                Sisa <span className="font-bold text-slate-700">{remaining}</span>/{item.quota}
                            </span>
                        )}
                    </div>
                </div>
                )}
            </div>
        </CardWrapper>
    );
}

export function FlashSaleLogo({ className = 'h-8 sm:h-9 lg:h-10 w-auto shrink-0 select-none' }) {
    return (
        <svg
            viewBox="0 0 134 48"
            fill="none"
            className={className}
            role="img"
            aria-label="Flash Sale"
        >
            <path
                d="M34 9H127L122 24H34V9Z"
                fill="#7C3AED"
                stroke="#1E293B"
                strokeWidth="2.2"
                strokeLinejoin="round"
            />
            <path
                d="M34 24H120L115 39H34V24Z"
                fill="#FFFFFF"
                stroke="#1E293B"
                strokeWidth="2.2"
                strokeLinejoin="round"
            />
            <text
                x="81"
                y="20"
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="11.5"
                fontWeight="900"
                fontStyle="italic"
                fontFamily="Outfit, Inter, sans-serif"
                letterSpacing="0.8"
            >
                FLASH
            </text>
            <text
                x="79"
                y="35"
                textAnchor="middle"
                fill="#0F172A"
                fontSize="11.5"
                fontWeight="900"
                fontStyle="italic"
                fontFamily="Outfit, Inter, sans-serif"
                letterSpacing="0.8"
            >
                SALE
            </text>
            <rect
                x="19.5"
                y="2.5"
                width="9"
                height="4"
                rx="1.2"
                fill="#FBBF24"
                stroke="#1E293B"
                strokeWidth="2"
            />
            <path d="M24 6.5V9.5" stroke="#1E293B" strokeWidth="2.4" />
            <circle
                cx="24"
                cy="26"
                r="16.5"
                fill="#FFFFFF"
                stroke="#1E293B"
                strokeWidth="2.4"
            />
            <path
                d="M35.5 14.5A16.5 16.5 0 0 1 12.5 37.5A15 15 0 0 0 35.5 14.5Z"
                fill="#F1F5F9"
            />
            <path
                d="M24 12.5V15M24 37V39.5M10.5 26H13M35 26H37.5M14.5 16.5L16.3 18.3M31.7 33.7L33.5 35.5M33.5 16.5L31.7 18.3M16.3 33.7L14.5 35.5"
                stroke="#1E293B"
                strokeWidth="1.8"
                strokeLinecap="round"
            />
            <path
                d="M17.5 23.5L24 26L32 23.5"
                stroke="#1E293B"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <circle cx="24" cy="26" r="2" fill="#7C3AED" />
        </svg>
    );
}

export function buildFlashSaleItems(session, allProducts = []) {
    if (!session) return [];
    const matchProduct = (productId, productName) => allProducts.find(
        (p) =>
            (productId && String(p.id) === String(productId)) ||
            (p.name || '').toLowerCase().includes((productName || '').toLowerCase())
    ) || null;

    const variantEntries = (session.items || []).map((item) => ({
        ...item,
        entryType: 'variant',
        product: matchProduct(item.productId, item.productName),
    }));

    const productEntries = (session.productPromos || [])
        .map((promo) => {
            const variants = promo.variants || [];
            if (variants.length === 0) return null;
            const cheapest = variants.reduce(
                (min, v) => (!min || v.flashPrice < min.flashPrice ? v : min),
                null
            );
            return {
                id: `promo-${promo.id}`,
                entryType: 'product',
                isProductPromo: true,
                productId: promo.productId,
                productName: promo.productName,
                category: promo.category,
                icon: promo.icon,
                image: promo.image,
                variantName: `Semua varian (${variants.length})`,
                originalPrice: cheapest.originalPrice,
                flashPrice: cheapest.flashPrice,
                quota: 0,
                sold: 0,
                product: matchProduct(promo.productId, promo.productName),
            };
        })
        .filter(Boolean);

    return [...variantEntries, ...productEntries].sort((a, b) => {
        const nameA = (a.productName || '').trim();
        const nameB = (b.productName || '').trim();
        const nameCmp = nameA.localeCompare(nameB, 'id', { sensitivity: 'base' });
        if (nameCmp !== 0) return nameCmp;

        const priceA = Number(a.originalPrice || a.flashPrice || 0);
        const priceB = Number(b.originalPrice || b.flashPrice || 0);
        return priceA - priceB;
    });
}

/**
 * FlashSaleShowcase — Full-width strip Flash Sale ala Shopee dengan slider horizontal
 * maksimal 6 produk di beranda + tombol Lihat Semua ke halaman khusus /flash-sale.
 */
export default function FlashSaleShowcase({ allProducts = [] }) {
    const scrollRef = useRef(null);
    const [sessions, setSessions] = useState([]);
    const [selectedSessionId, setSelectedSessionId] = useState(null);
    const [clockMs, setClockMs] = useState(() => Date.now());

    useEffect(() => {
        let active = true;

        const fetchSessions = async () => {
            try {
                const res = await api.getActiveFlashSales();
                const next = Array.isArray(res.data?.data) ? res.data.data : [];
                if (active) setSessions(next);
            } catch {
                // Beranda tetap tampil tanpa Flash Sale bila endpoint gagal.
            }
        };

        fetchSessions();
        const pollTimer = setInterval(fetchSessions, 60000);
        const clockTimer = setInterval(() => setClockMs(Date.now()), 30000);
        const handleVisibility = () => {
            if (document.visibilityState === 'visible') {
                setClockMs(Date.now());
                fetchSessions();
            }
        };
        document.addEventListener('visibilitychange', handleVisibility);

        return () => {
            active = false;
            clearInterval(pollTimer);
            clearInterval(clockTimer);
            document.removeEventListener('visibilitychange', handleVisibility);
        };
    }, []);

    // Hanya tampilkan sesi aktif yang sedang berlangsung (live) atau akan datang (upcoming)
    const visibleSessions = useMemo(() => {
        const now = clockMs;
        return sessions
            .filter((s) => {
                const st = getSessionStatus(s, now);
                const hasEntries = (s.items || []).length > 0 || (s.productPromos || []).length > 0;
                return (st === 'live' || st === 'upcoming') && hasEntries;
            })
            .sort((a, b) => new Date(a.startAt) - new Date(b.startAt));
    }, [sessions, clockMs]);

    const activeSession = useMemo(() => {
        if (visibleSessions.length === 0) return null;
        return visibleSessions.find((s) => s.id === selectedSessionId) || visibleSessions[0];
    }, [visibleSessions, selectedSessionId]);

    const activeStatus = activeSession ? getSessionStatus(activeSession, clockMs) : 'ended';
    const isUpcoming = activeStatus === 'upcoming';
    const countdownTarget = isUpcoming ? activeSession?.startAt : activeSession?.endAt;
    const { hours, minutes, seconds } = useTargetCountdown(countdownTarget);

    const items = useMemo(
        () => buildFlashSaleItems(activeSession, allProducts),
        [activeSession, allProducts]
    );
    const previewItems = useMemo(() => items.slice(0, 6), [items]);

    if (!activeSession || previewItems.length === 0) return null;

    const scroll = (direction) => {
        const el = scrollRef.current;
        if (!el) return;
        const step = el.clientWidth < 640 ? 220 : 380;
        el.scrollBy({
            left: direction === 'left' ? -step : step,
            behavior: 'smooth',
        });
    };

    const formatStartClock = (iso) => {
        const d = new Date(iso);
        if (Number.isNaN(d.getTime())) return '—';
        return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    };

    const isDesktopGrid = previewItems.length >= 6;

    return (
        <section
            className="w-full mt-3.5 sm:mt-5 mb-1.5 relative overflow-hidden select-none"
            style={{ contain: 'content' }}
        >
            {/* ═══ FULL-WIDTH EDGE-TO-EDGE STRIP (COMPACT) ═══ */}
            <div className="relative w-full py-2.5 sm:py-3.5 bg-gradient-to-r from-purple-50/95 via-violet-50/80 to-indigo-50/90 border-y border-purple-200/70 shadow-[0_6px_24px_-8px_rgba(124,58,237,0.08)]">
                {/* ═══ INNER CONTAINER (CENTERED SEJAJAR KATALOG) ═══ */}
                <div className="max-w-6xl mx-auto px-3.5 sm:px-6 relative z-10">
                    {/* Header Row (Responsif & Anti-Bentrok di Mobile) */}
                    <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 mb-2.5">
                        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                            <FlashSaleLogo className="h-7 sm:h-9 lg:h-10 w-auto shrink-0 select-none" />

                            <div className="min-w-0">
                                <span className={`inline-flex items-center gap-1 whitespace-nowrap text-[8.5px] sm:text-[9.5px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white border shadow-2xs shrink-0 ${
                                    isUpcoming ? 'text-indigo-700 border-indigo-200' : 'text-purple-700 border-purple-200'
                                }`}>
                                    <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${isUpcoming ? 'bg-indigo-500' : 'bg-purple-600 animate-pulse'}`} />
                                    {isUpcoming ? 'Akan Datang' : 'Live'}
                                </span>
                                <p className="text-[11px] sm:text-xs text-slate-500 hidden sm:block mt-0.5 truncate">
                                    Kuota terbatas, harga spesial sebelum waktu habis.
                                </p>
                            </div>
                        </div>

                        {/* Countdown + Scroll Controls + Lihat Semua */}
                        <div className="flex items-center justify-between sm:justify-end gap-1.5 sm:gap-2 w-full sm:w-auto shrink-0">
                            <div className="inline-flex items-center gap-1 sm:gap-2 bg-white border border-purple-200/80 px-2 sm:px-3 py-1 sm:py-1.5 rounded-xl shadow-xs">
                                <Clock className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                                <span className="text-[10.5px] font-semibold text-slate-500 hidden md:inline whitespace-nowrap">
                                    {isUpcoming ? 'Mulai dalam' : 'Berakhir dalam'}
                                </span>
                                <div className="flex items-center gap-0.5 sm:gap-1 font-mono text-[11px] sm:text-xs font-extrabold tabular-nums">
                                    <span className="inline-flex items-center justify-center min-w-[22px] sm:min-w-[26px] h-5.5 sm:h-6 bg-purple-50 text-purple-700 border border-purple-200/60 rounded-lg px-1">
                                        {hours}
                                    </span>
                                    <span className="text-purple-300 font-bold">:</span>
                                    <span className="inline-flex items-center justify-center min-w-[22px] sm:min-w-[26px] h-5.5 sm:h-6 bg-purple-50 text-purple-700 border border-purple-200/60 rounded-lg px-1">
                                        {minutes}
                                    </span>
                                    <span className="text-purple-300 font-bold">:</span>
                                    <span className="inline-flex items-center justify-center min-w-[22px] sm:min-w-[26px] h-5.5 sm:h-6 bg-purple-600 text-white rounded-lg px-1 shadow-2xs">
                                        {seconds}
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-center gap-1.5">
                                <div className={`hidden sm:flex ${isDesktopGrid ? 'lg:hidden' : ''} items-center gap-1`}>
                                    <button
                                        type="button"
                                        onClick={() => scroll('left')}
                                        aria-label="Geser Flash Sale ke kiri"
                                        className="w-8 h-8 rounded-xl bg-white border border-slate-200 hover:border-purple-300 text-slate-600 hover:text-purple-600 flex items-center justify-center transition-colors shadow-2xs cursor-pointer active:scale-95"
                                    >
                                        <ChevronLeft className="w-4 h-4" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => scroll('right')}
                                        aria-label="Geser Flash Sale ke kanan"
                                        className="w-8 h-8 rounded-xl bg-white border border-slate-200 hover:border-purple-300 text-slate-600 hover:text-purple-600 flex items-center justify-center transition-colors shadow-2xs cursor-pointer active:scale-95"
                                    >
                                        <ChevronRight className="w-4 h-4" />
                                    </button>
                                </div>

                                <Link
                                    to="/flash-sale"
                                    className="inline-flex items-center gap-1 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-[10.5px] sm:text-xs font-bold shadow-xs transition-colors whitespace-nowrap"
                                >
                                    <span>Lihat Semua</span>
                                    <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                                </Link>
                            </div>
                        </div>
                    </div>

                    {/* Tab Jadwal Jam Ala Shopee (Muncul jika ada >= 2 sesi) */}
                    {visibleSessions.length > 1 && (
                        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar mb-3 pb-0.5">
                            {visibleSessions.map((sess) => {
                                const isTabActive = sess.id === activeSession.id;
                                const sessStatus = getSessionStatus(sess);
                                return (
                                    <button
                                        key={sess.id}
                                        type="button"
                                        onClick={() => setSelectedSessionId(sess.id)}
                                        className={`px-3 py-1.5 rounded-xl text-left border transition-colors shrink-0 cursor-pointer ${
                                            isTabActive
                                                ? 'bg-purple-600 text-white border-purple-600 shadow-xs'
                                                : 'bg-white/90 hover:bg-white text-slate-700 border-purple-200/70'
                                        }`}
                                    >
                                        <span className="block text-xs font-extrabold leading-tight">
                                            {formatStartClock(sess.startAt)}
                                        </span>
                                        <span className={`block text-[9.5px] font-semibold ${isTabActive ? 'text-purple-100' : 'text-slate-400'}`}>
                                            {sessStatus === 'live' ? 'Sedang Berlangsung' : 'Akan Datang'}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    )}

                    {/* Slider Horizontal di Mobile/Tablet, Centered 6-Column Grid di Desktop */}
                    <div
                        ref={scrollRef}
                        className={`flex items-stretch gap-2 sm:gap-3 overflow-x-auto no-scrollbar snap-x snap-mandatory py-0.5 ${
                            isDesktopGrid
                                ? 'lg:grid lg:grid-cols-6 lg:overflow-visible'
                                : 'lg:justify-center'
                        }`}
                        style={{ WebkitOverflowScrolling: 'touch', scrollBehavior: 'smooth' }}
                    >
                        {previewItems.map((item) => (
                            <FlashSaleCard
                                key={item.id}
                                item={item}
                                isUpcoming={isUpcoming}
                                isFullGrid={false}
                                isDesktopGrid={isDesktopGrid}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}

import { useCallback, useEffect, useRef, useState } from 'react';
import {
    Layers,
    Smartphone,
    Gamepad2,
    Wallet,
    Code2,
    ChevronLeft,
    ChevronRight,
    LayoutGrid,
} from 'lucide-react';

/**
 * Category tab definitions with modern Lucide icons.
 * Strictly NO EMOJIS used.
 */
const CATEGORY_TABS = [
    { id: 'all', label: 'Semua Produk', Icon: Layers },
    { id: 'aplikasi-premium', label: 'Aplikasi Premium', Icon: Smartphone },
    { id: 'game', label: 'Game', Icon: Gamepad2 },
    { id: 'e-wallet', label: 'E-Wallet', Icon: Wallet },
    { id: 'layanan-jasa', label: 'Layanan Jasa', Icon: Code2 },
];

/**
 * CategoryTabs — Segmented control bar katalog dengan indikator scroll horizontal
 * di mobile dan transisi CSS ringan (tanpa animasi layout berat saat diklik).
 */
const CategoryTabs = ({ activeTab, onTabChange }) => {
    const scrollRef = useRef(null);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(false);

    const updateScrollState = useCallback(() => {
        const el = scrollRef.current;
        if (!el) return;
        const { scrollLeft, scrollWidth, clientWidth } = el;
        setCanScrollLeft(scrollLeft > 6);
        setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 6);
    }, []);

    useEffect(() => {
        updateScrollState();
        window.addEventListener('resize', updateScrollState);
        return () => window.removeEventListener('resize', updateScrollState);
    }, [updateScrollState]);

    const scrollByAmount = (direction) => {
        const el = scrollRef.current;
        if (!el) return;
        el.scrollBy({
            left: direction === 'left' ? -150 : 150,
            behavior: 'smooth',
        });
    };

    return (
        <section className="mb-5 sm:mb-6 select-none">
            {/* Label Ringkas Katalog + Petunjuk Geser (Mobile) */}
            <div className="flex items-center justify-between px-1 mb-2">
                <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-slate-600">
                    <LayoutGrid size={13} className="text-purple-600 shrink-0" />
                    <span>Pilih Kategori Katalog</span>
                </div>
                {canScrollRight && (
                    <span className="sm:hidden inline-flex items-center gap-0.5 text-[10px] font-semibold text-purple-600">
                        Geser <ChevronRight size={12} />
                    </span>
                )}
            </div>

            {/* Segmented Control Bar */}
            <div className="relative bg-white border border-purple-100/90 rounded-2xl p-1.5 shadow-[0_4px_20px_-6px_rgba(124,58,237,0.08)]">
                {/* Left Fade + Button (Mobile) */}
                {canScrollLeft && (
                    <div className="sm:hidden absolute left-1.5 top-1.5 bottom-1.5 z-20 flex items-center pl-0.5 pr-4 rounded-l-xl bg-gradient-to-r from-white via-white/95 to-transparent pointer-events-none">
                        <button
                            type="button"
                            onClick={() => scrollByAmount('left')}
                            aria-label="Geser kategori ke kiri"
                            className="pointer-events-auto w-6 h-6 rounded-lg bg-purple-50 border border-purple-200/80 text-purple-700 flex items-center justify-center shadow-2xs active:scale-95 transition-transform cursor-pointer"
                        >
                            <ChevronLeft size={14} />
                        </button>
                    </div>
                )}

                <div
                    ref={scrollRef}
                    onScroll={updateScrollState}
                    className="flex sm:grid sm:grid-cols-5 items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth"
                >
                    {CATEGORY_TABS.map((tab, idx) => {
                        const isActive = activeTab === tab.id;
                        const nextTab = CATEGORY_TABS[idx + 1];
                        const showDivider = Boolean(nextTab) && !isActive && activeTab !== nextTab.id;
                        const TabIcon = tab.Icon;

                        return (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => onTabChange(tab.id)}
                                className={`relative whitespace-nowrap px-3.5 py-2 sm:px-2 sm:py-2.5 rounded-xl text-xs font-bold transition-colors duration-150 flex-shrink-0 sm:flex-shrink flex items-center justify-center cursor-pointer group active:scale-[0.98] ${
                                    isActive
                                        ? 'bg-gradient-to-r from-purple-600 via-violet-600 to-indigo-600 text-white shadow-[0_3px_12px_-2px_rgba(124,58,237,0.35)]'
                                        : 'text-slate-600 hover:text-purple-700 hover:bg-purple-50/70'
                                }`}
                            >
                                {showDivider && (
                                    <span
                                        aria-hidden="true"
                                        className="pointer-events-none absolute -right-[3.5px] top-1/2 -translate-y-1/2 w-[1.5px] h-5 bg-purple-200 rounded-full"
                                    />
                                )}

                                <span className="relative z-10 flex items-center justify-center gap-1.5 sm:gap-2">
                                    <TabIcon
                                        size={14}
                                        className={`transition-colors flex-shrink-0 ${
                                            isActive
                                                ? 'text-white'
                                                : 'text-purple-500/75 group-hover:text-purple-600'
                                        }`}
                                    />
                                    <span className="tracking-tight">{tab.label}</span>
                                </span>
                            </button>
                        );
                    })}
                </div>

                {/* Right Fade + Button (Mobile) */}
                {canScrollRight && (
                    <div className="sm:hidden absolute right-1.5 top-1.5 bottom-1.5 z-20 flex items-center pr-0.5 pl-5 rounded-r-xl bg-gradient-to-l from-white via-white/95 to-transparent pointer-events-none">
                        <button
                            type="button"
                            onClick={() => scrollByAmount('right')}
                            aria-label="Geser kategori ke kanan"
                            className="pointer-events-auto w-6 h-6 rounded-lg bg-purple-50 border border-purple-200/80 text-purple-700 flex items-center justify-center shadow-2xs active:scale-95 transition-transform cursor-pointer"
                        >
                            <ChevronRight size={14} />
                        </button>
                    </div>
                )}
            </div>
        </section>
    );
};

export { CATEGORY_TABS };
export default CategoryTabs;

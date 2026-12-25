import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Clock, Flame, Loader2, Sparkles, Zap } from 'lucide-react';
import api from '../api';
import { formatSessionHourRange, getSessionStatus } from '../utils/flashSaleStorage';
import {
    FlashSaleCard,
    FlashSaleLogo,
    buildFlashSaleItems,
    useTargetCountdown,
} from '../components/home/FlashSaleShowcase';

const CATEGORY_FILTERS = ['Semua', 'Aplikasi Premium', 'Game', 'E-Wallet'];

const FlashSalePage = () => {
    const [sessions, setSessions] = useState([]);
    const [allProducts, setAllProducts] = useState([]);
    const [selectedSessionId, setSelectedSessionId] = useState(null);
    const [selectedCategory, setSelectedCategory] = useState('Semua');
    const [loading, setLoading] = useState(true);
    const [clockMs, setClockMs] = useState(() => Date.now());

    useEffect(() => {
        let active = true;

        const fetchData = async () => {
            try {
                const [flashRes, homeRes] = await Promise.allSettled([
                    api.getActiveFlashSales(),
                    api.get('/home'),
                ]);

                if (!active) return;

                if (flashRes.status === 'fulfilled') {
                    const next = Array.isArray(flashRes.value?.data?.data)
                        ? flashRes.value.data.data
                        : [];
                    setSessions(next);
                }

                if (homeRes.status === 'fulfilled') {
                    const prods = Array.isArray(homeRes.value?.data?.products)
                        ? homeRes.value.data.products
                        : [];
                    setAllProducts(prods);
                }
            } finally {
                if (active) setLoading(false);
            }
        };

        fetchData();
        const pollTimer = setInterval(fetchData, 60000);
        const clockTimer = setInterval(() => setClockMs(Date.now()), 30000);

        return () => {
            active = false;
            clearInterval(pollTimer);
            clearInterval(clockTimer);
        };
    }, []);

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

    const categoryCounts = useMemo(() => {
        const counts = { Semua: items.length };
        for (const cat of CATEGORY_FILTERS.slice(1)) {
            counts[cat] = items.filter(
                (item) => (item.category || '').toLowerCase() === cat.toLowerCase()
            ).length;
        }
        return counts;
    }, [items]);

    const filteredItems = useMemo(() => {
        if (selectedCategory === 'Semua') return items;
        return items.filter(
            (item) => (item.category || '').toLowerCase() === selectedCategory.toLowerCase()
        );
    }, [items, selectedCategory]);

    const formatStartClock = (iso) => {
        const d = new Date(iso);
        if (Number.isNaN(d.getTime())) return '—';
        return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    };

    return (
        <div className="min-h-screen font-sans text-slate-800">
            {/* Top Sticky Header */}
            <nav className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-purple-100/80 shadow-2xs">
                <div className="max-w-6xl mx-auto px-3.5 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between gap-2.5">
                    <Link
                        to="/"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-purple-700 bg-white border border-slate-200 hover:border-purple-200 px-3 py-1.5 rounded-xl transition-colors shadow-2xs shrink-0"
                    >
                        <ArrowLeft size={14} />
                        <span className="hidden xs:inline">Kembali ke Toko</span>
                        <span className="xs:hidden">Kembali</span>
                    </Link>

                    <FlashSaleLogo className="h-7 sm:h-9 w-auto shrink-0" />

                    {activeSession ? (
                        <div className="inline-flex items-center gap-1.5 bg-purple-50 border border-purple-200/80 px-2 sm:px-2.5 py-1 rounded-xl shrink-0">
                            <Clock className="w-3.5 h-3.5 text-purple-600 shrink-0 hidden sm:block" />
                            <div className="flex items-center gap-0.5 font-mono text-[11px] sm:text-xs font-extrabold tabular-nums">
                                <span className="bg-white text-purple-700 border border-purple-200/70 rounded-md px-1.5 py-0.5">
                                    {hours}
                                </span>
                                <span className="text-purple-400">:</span>
                                <span className="bg-white text-purple-700 border border-purple-200/70 rounded-md px-1.5 py-0.5">
                                    {minutes}
                                </span>
                                <span className="text-purple-400">:</span>
                                <span className="bg-purple-600 text-white rounded-md px-1.5 py-0.5">
                                    {seconds}
                                </span>
                            </div>
                        </div>
                    ) : (
                        <div className="w-16 shrink-0" />
                    )}
                </div>
            </nav>

            <main className="max-w-6xl mx-auto px-3.5 sm:px-6 py-5 sm:py-7">
                {loading ? (
                    <div className="bg-white/90 border border-purple-100 rounded-3xl p-12 flex flex-col items-center justify-center gap-3 text-slate-500 shadow-xs">
                        <Loader2 size={28} className="animate-spin text-purple-600" />
                        <p className="text-xs sm:text-sm font-semibold">Memuat jadwal Flash Sale...</p>
                    </div>
                ) : visibleSessions.length === 0 ? (
                    <div className="bg-white/95 border border-purple-100 rounded-3xl p-8 sm:p-12 text-center shadow-xs">
                        <div className="w-14 h-14 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center mx-auto mb-3.5 border border-purple-100 shadow-2xs">
                            <Zap size={24} />
                        </div>
                        <h1 className="text-lg sm:text-xl font-black text-slate-900">
                            Belum Ada Flash Sale Aktif
                        </h1>
                        <p className="text-xs sm:text-sm text-slate-500 mt-1.5 max-w-md mx-auto leading-relaxed">
                            Promo Flash Sale akan muncul di sini sesuai jam tayang yang dijadwalkan. Cek kembali nanti ya!
                        </p>
                        <Link
                            to="/"
                            className="inline-flex items-center gap-1.5 mt-5 px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs sm:text-sm font-bold shadow-sm transition-colors"
                        >
                            Lihat Semua Produk
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-5">
                        {/* Hero Banner Flash Sale */}
                        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-purple-600 via-violet-600 to-indigo-700 text-white p-4 sm:p-6 shadow-lg shadow-purple-500/15">
                            <div className="pointer-events-none absolute -top-16 -right-12 w-52 h-52 rounded-full bg-white/10 blur-2xl" />
                            <div className="pointer-events-none absolute -bottom-16 -left-10 w-44 h-44 rounded-full bg-fuchsia-400/15 blur-2xl" />

                            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div className="space-y-1.5">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/15 border border-white/25 backdrop-blur-xs">
                                            <span className={`w-1.5 h-1.5 rounded-full ${isUpcoming ? 'bg-amber-300' : 'bg-emerald-300 animate-pulse'}`} />
                                            {isUpcoming ? 'Akan Datang' : 'Sedang Berlangsung'}
                                        </span>
                                        <span className="text-xs font-bold text-purple-100">
                                            {formatSessionHourRange(activeSession)} WIB
                                        </span>
                                    </div>
                                    <h1 className="text-xl sm:text-2xl font-black tracking-tight flex items-center gap-2">
                                        <Flame className="w-5 h-5 sm:w-6 sm:h-6 text-amber-300 fill-amber-300 shrink-0" />
                                        <span>{activeSession.title || 'Flash Sale Noxarianet'}</span>
                                    </h1>
                                    <p className="text-xs sm:text-sm text-purple-100/90 max-w-xl">
                                        Pilih jam tayang di bawah untuk melihat seluruh produk promo dengan harga spesial dan kuota terbatas.
                                    </p>
                                </div>

                                <div className="flex items-center justify-between md:justify-end gap-3 bg-white/12 border border-white/20 backdrop-blur-sm rounded-2xl px-3.5 py-2.5 shrink-0">
                                    <div className="text-left md:text-right">
                                        <p className="text-[10px] font-bold uppercase tracking-wider text-purple-100">
                                            {isUpcoming ? 'Mulai Dalam' : 'Berakhir Dalam'}
                                        </p>
                                        <p className="text-[11px] font-semibold text-white/80">
                                            {filteredItems.length} Produk Promo
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-1 font-mono text-sm sm:text-base font-black tabular-nums">
                                        <span className="min-w-[32px] h-8 px-1.5 rounded-lg bg-white text-purple-700 flex items-center justify-center shadow-xs">
                                            {hours}
                                        </span>
                                        <span className="text-purple-200">:</span>
                                        <span className="min-w-[32px] h-8 px-1.5 rounded-lg bg-white text-purple-700 flex items-center justify-center shadow-xs">
                                            {minutes}
                                        </span>
                                        <span className="text-purple-200">:</span>
                                        <span className="min-w-[32px] h-8 px-1.5 rounded-lg bg-amber-300 text-slate-900 flex items-center justify-center shadow-xs">
                                            {seconds}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Panel Jam-Jam Tayang & Filter Kategori */}
                        <div className="bg-white/95 border border-purple-100/90 rounded-2xl p-3.5 sm:p-4 shadow-xs space-y-3.5">
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                                        <Sparkles size={13} className="text-purple-600" />
                                        Jam Tayang Flash Sale
                                    </span>
                                    <span className="text-[11px] font-semibold text-slate-400">
                                        {visibleSessions.length} sesi tersedia
                                    </span>
                                </div>

                                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                                    {visibleSessions.map((sess) => {
                                        const isTabActive = sess.id === activeSession.id;
                                        const sessStatus = getSessionStatus(sess, clockMs);
                                        const sessCount = (sess.items || []).length + (sess.productPromos || []).length;
                                        return (
                                            <button
                                                key={sess.id}
                                                type="button"
                                                onClick={() => {
                                                    setSelectedSessionId(sess.id);
                                                    setSelectedCategory('Semua');
                                                }}
                                                className={`px-3.5 py-2 rounded-xl text-left border transition-all shrink-0 cursor-pointer ${
                                                    isTabActive
                                                        ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white border-purple-600 shadow-sm shadow-purple-500/20'
                                                        : 'bg-slate-50/90 hover:bg-purple-50/70 text-slate-700 border-slate-200/80 hover:border-purple-200'
                                                }`}
                                            >
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm font-black leading-tight tabular-nums">
                                                        {formatStartClock(sess.startAt)}
                                                    </span>
                                                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                                                        isTabActive ? 'bg-white/20 text-white' : 'bg-white text-slate-500 border border-slate-200/70'
                                                    }`}>
                                                        {sessCount}
                                                    </span>
                                                </div>
                                                <span className={`block text-[10px] font-semibold mt-0.5 ${
                                                    isTabActive ? 'text-purple-100' : 'text-slate-400'
                                                }`}>
                                                    {sessStatus === 'live' ? 'Sedang Berlangsung' : 'Akan Datang'}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Filter Kategori */}
                            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-2.5 border-t border-slate-100">
                                {CATEGORY_FILTERS.map((cat) => {
                                    const count = categoryCounts[cat] || 0;
                                    if (cat !== 'Semua' && count === 0) return null;
                                    const isActiveCat = selectedCategory === cat;
                                    return (
                                        <button
                                            key={cat}
                                            type="button"
                                            onClick={() => setSelectedCategory(cat)}
                                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors shrink-0 cursor-pointer ${
                                                isActiveCat
                                                    ? 'bg-purple-600 text-white shadow-2xs'
                                                    : 'bg-slate-100 hover:bg-purple-50 text-slate-600 hover:text-purple-700'
                                            }`}
                                        >
                                            <span>{cat}</span>
                                            <span className={`text-[10px] px-1.5 py-0.5 rounded-md ${
                                                isActiveCat ? 'bg-white/20 text-white' : 'bg-white text-slate-500'
                                            }`}>
                                                {count}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Grid Semua Produk Flash Sale */}
                        {filteredItems.length === 0 ? (
                            <div className="bg-white/90 border border-slate-200/80 rounded-2xl p-8 text-center text-xs sm:text-sm text-slate-500">
                                Tidak ada produk Flash Sale di kategori <strong>{selectedCategory}</strong> pada jam tayang ini.
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2.5 sm:gap-3.5">
                                {filteredItems.map((item) => (
                                    <FlashSaleCard
                                        key={item.id}
                                        item={item}
                                        isUpcoming={isUpcoming}
                                        isFullGrid
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
};

export default FlashSalePage;

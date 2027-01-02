import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Megaphone, X, ChevronDown, ChevronUp, Clock, Smartphone, Zap, ShieldCheck, Star, Headphones, ExternalLink, Snowflake, Sparkles, MoonStar, Flag, Cpu, Ghost, HelpCircle, Waves, Gem, Sun, Crown } from 'lucide-react';
import api from '../api';
import { useTheme } from '../contexts/ThemeContext';
import HeroSection from '../components/home/HeroSection';
import FlashSaleShowcase from '../components/home/FlashSaleShowcase';
import FeaturedShowcase from '../components/home/FeaturedShowcase';
import CategoryTabs from '../components/home/CategoryTabs';
import StructuredProductList from '../components/home/StructuredProductList';
import TestimonialCarousel from '../components/home/TestimonialCarousel';
import { getWaNumber, getWaUrl, formatWaDisplay, getWaGroupLink } from '../utils/waUtils';
import {
    getLandingTabFromSearch,
    normalizeLandingTab,
    rememberLandingTab,
    saveLandingScroll,
    readLandingScroll,
} from '../utils/landingTab';
import { useAuth } from '../contexts/AuthContext';
import UserMenu from '../components/auth/UserMenu';

const TOP_STRIP_ICONS = {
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
 * Filter products by active tab and search query.
 * @param {Array} products - All products
 * @param {string} activeTab - Active category tab ID
 * @param {string} searchQuery - Search query string
 * @returns {Array} Filtered products
 */
function filterProducts(products, activeTab, searchQuery) {
    let filtered = products;

    // Filter by category tab
    switch (activeTab) {
        case 'featured':
            filtered = filtered.filter(p => p.is_featured);
            break;
        case 'aplikasi-premium':
            filtered = filtered.filter(p => p.category === 'Aplikasi Premium');
            break;
        case 'game':
            filtered = filtered.filter(p => p.category === 'Game');
            break;
        case 'e-wallet':
            filtered = filtered.filter(p => p.category === 'E-Wallet');
            break;
        case 'layanan-jasa':
            filtered = filtered.filter(p => p.is_service_table || p.category?.toLowerCase().includes('jasa'));
            break;
        case 'all':
        default:
            break;
    }

    // Filter by search query
    if (searchQuery) {
        const q = searchQuery.toLowerCase();
        filtered = filtered.filter(p =>
            p.name?.toLowerCase().includes(q) ||
            p.category?.toLowerCase().includes(q)
        );
    }

    return filtered;
}

/**
 * Compute product counts per tab for badge display.
 * @param {Array} products - All products
 * @returns {object} Counts keyed by tab ID
 */
function computeCounts(products) {
    return {
        all: products.length,
        'aplikasi-premium': products.filter(p => p.category === 'Aplikasi Premium').length,
        game: products.filter(p => p.category === 'Game').length,
        'e-wallet': products.filter(p => p.category === 'E-Wallet').length,
        'layanan-jasa': products.filter(p => p.is_service_table || p.category?.toLowerCase().includes('jasa')).length,
    };
}


const LandingPage = () => {
    const [homeData, setHomeData] = useState(null);
    const [servicesList, setServicesList] = useState([]);
    const [testimonials, setTestimonials] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchParams, setSearchParams] = useSearchParams();
    const activeTab = getLandingTabFromSearch(searchParams.toString());
    const initialTabRef = useRef(activeTab);
    const scrollRestoredRef = useRef(false);
    const scrollReadyRef = useRef(false);
    
    const { user, isLoading: authLoading } = useAuth();
    const { theme } = useTheme();
    const TopStripIcon = theme.topStrip
        ? (TOP_STRIP_ICONS[theme.topStrip.icon] || Sparkles)
        : null;

    // Info Modal state
    const [showInfoModal, setShowInfoModal] = useState(false);

    const settings = homeData?.settings || {
        shop_status: { isOpen: true, message: '' },
        site_content: { heroTitle: 'Solusi Digital Cerdas,', heroSubtitle: 'Untuk Kebutuhan Tanpa Batas.', heroDesc: 'Tingkatkan produktivitas dan hiburanmu dengan layanan premium terjangkau.' },
        info_modal_text: '',
        info_modal_active: true,
    };

    const handleCloseInfoModal = () => {
        try {
            sessionStorage.setItem('info_modal_session_dismissed', '1');
        } catch { /* ignore storage errors */ }
        setShowInfoModal(false);
    };

    const handleDismiss24h = () => {
        const expiryTime = Date.now() + 24 * 60 * 60 * 1000;
        try {
            localStorage.setItem('info_modal_dismissed_until', expiryTime.toString());
            sessionStorage.setItem('info_modal_session_dismissed', '1');
        } catch { /* ignore storage errors */ }
        setShowInfoModal(false);
    };

    const handleJoinWA = (e) => {
        const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
        if (isMobile) {
            e.preventDefault();
            window.location.href = getWaGroupLink(settings);
        }
    };

    // Helper to merge live Supabase testimonials, localStorage submissions, and homeData testimonials
    // Selalu diurutkan dari yang paling baru (created_at / id terbesar) di posisi paling depan
    const mergeTestimonialLists = (freshList = [], homeList = []) => {
        let localList = [];
        try {
            localList = JSON.parse(localStorage.getItem('nox_recent_testimonials') || '[]');
        } catch { /* ignore */ }

        const combined = [...localList, ...freshList, ...homeList];
        const seen = new Set();
        const unique = [];

        for (const item of combined) {
            if (!item) continue;
            const key = item.id ? `id_${item.id}` : `${item.name || ''}_${item.text || ''}`;
            if (!seen.has(key)) {
                seen.add(key);
                unique.push(item);
            }
        }

        const getTime = (item) => {
            const raw = item?.created_at || item?.createdAt || item?.updated_at;
            if (raw) {
                const ms = new Date(raw).getTime();
                if (!Number.isNaN(ms)) return ms;
            }
            return 0;
        };

        return unique.sort((a, b) => {
            const timeDiff = getTime(b) - getTime(a);
            if (timeDiff !== 0) return timeDiff;
            const idA = Number(a?.id);
            const idB = Number(b?.id);
            if (!Number.isNaN(idA) && !Number.isNaN(idB) && idA !== idB) {
                return idB - idA;
            }
            return 0;
        });
    };

    const fetchLiveTestimonials = async () => {
        try {
            const res = await api.get('/testimonials', { params: { _t: Date.now() } });
            if (Array.isArray(res.data) && res.data.length > 0) {
                setTestimonials(prev => mergeTestimonialLists(res.data, prev));
            }
        } catch {
            // Silently keep current testimonials on network failure
        }
    };

    // Parallel API call to fetch home data + real-time uncached testimonials
    useEffect(() => {
        const fetchHomeData = async () => {
            setLoading(true);
            try {
                const [homeRes, testiRes, servicesRes] = await Promise.allSettled([
                    api.get('/home'),
                    api.getTestimonials(),
                    api.get('/services')
                ]);

                if (homeRes.status === 'fulfilled' && homeRes.value?.data) {
                    setHomeData(homeRes.value.data);
                }

                if (servicesRes.status === 'fulfilled' && Array.isArray(servicesRes.value?.data)) {
                    setServicesList(servicesRes.value.data);
                }

                const freshTesti = (testiRes.status === 'fulfilled' && Array.isArray(testiRes.value?.data))
                    ? testiRes.value.data
                    : [];
                const homeTesti = (homeRes.status === 'fulfilled' && Array.isArray(homeRes.value?.data?.testimonials))
                    ? homeRes.value.data.testimonials
                    : [];

                setTestimonials(mergeTestimonialLists(freshTesti, homeTesti));
            } catch (err) {
                console.error('Failed to fetch home data', err);
            } finally {
                setLoading(false);
            }
        };

        fetchHomeData();

        // Listen for new testimonials submitted from ProductPage, Checkout, or Modal
        const handleNewTestimonial = (e) => {
            if (e.detail) {
                setTestimonials(prev => mergeTestimonialLists([e.detail], prev));
            }
            fetchLiveTestimonials();
        };
        window.addEventListener('testimonial:submitted', handleNewTestimonial);

        // Auto refresh testimonials when page regains focus + polling 30 detik agar real-time
        const handleVisibilityChange = () => {
            if (document.visibilityState === 'visible') {
                fetchLiveTestimonials();
            }
        };
        document.addEventListener('visibilitychange', handleVisibilityChange);
        const liveTestiTimer = setInterval(() => {
            if (document.visibilityState === 'visible') {
                fetchLiveTestimonials();
            }
        }, 30000);

        return () => {
            window.removeEventListener('testimonial:submitted', handleNewTestimonial);
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            clearInterval(liveTestiTimer);
        };
    }, []);

    // Opsi 2: Tunda kemunculan InfoModal (8 detik) & jangan munculkan lagi jika sudah ditutup di sesi ini
    useEffect(() => {
        if (loading || settings.info_modal_active === false) return undefined;

        try {
            if (sessionStorage.getItem('info_modal_session_dismissed') === '1') return undefined;
            const dismissedUntil = localStorage.getItem('info_modal_dismissed_until');
            if (dismissedUntil && Date.now() <= parseInt(dismissedUntil, 10)) return undefined;
        } catch {
            // ignore storage errors
        }

        const timer = setTimeout(() => {
            setShowInfoModal(true);
        }, 8000);

        return () => clearTimeout(timer);
    }, [loading, settings.info_modal_active]);

    // Simpan tab aktif sebagai fallback saat user kembali dari halaman produk.
    useEffect(() => {
        rememberLandingTab(activeTab);
    }, [activeTab]);

    // Restore posisi scroll tab saat refresh atau kembali dari halaman produk.
    // Dijalankan setelah data selesai dimuat supaya tinggi konten sudah tersedia.
    useEffect(() => {
        if (loading || scrollRestoredRef.current) return undefined;
        scrollRestoredRef.current = true;

        const saved = activeTab === initialTabRef.current ? readLandingScroll(activeTab) : null;
        if (saved === null) {
            scrollReadyRef.current = true;
            return undefined;
        }

        const frame = requestAnimationFrame(() => {
            window.scrollTo({ top: saved, left: 0, behavior: 'auto' });
            scrollReadyRef.current = true;
        });
        return () => cancelAnimationFrame(frame);
    }, [loading, activeTab]);

    useEffect(() => {
        if (loading) return undefined;
        let frame = null;
        const handleScroll = () => {
            if (!scrollReadyRef.current || frame !== null) return;
            frame = requestAnimationFrame(() => {
                frame = null;
                if (scrollReadyRef.current) saveLandingScroll(activeTab, window.scrollY);
            });
        };
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => {
            window.removeEventListener('scroll', handleScroll);
            if (frame !== null) cancelAnimationFrame(frame);
        };
    }, [loading, activeTab]);

    const handleTabChange = (nextTab) => {
        const normalized = normalizeLandingTab(nextTab);
        if (normalized === activeTab) return;

        // Posisi scroll saat ini dipakai untuk tab lama maupun tab tujuan.
        saveLandingScroll(activeTab, window.scrollY);
        saveLandingScroll(normalized, window.scrollY);

        const nextParams = new URLSearchParams(searchParams);
        if (normalized === 'all') nextParams.delete('tab');
        else nextParams.set('tab', normalized);
        setSearchParams(nextParams, { replace: true, preventScrollReset: true });
    };

    // Terapkan filter visibilitas Server 1 / 2 / 3 ke produk beranda agar status Tersedia/Habis akurat
    const serverVis = (homeData?.settings?.server_visibility && typeof homeData.settings.server_visibility === 'object')
        ? homeData.settings.server_visibility
        : {};

    const applyServerVisibility = (p) => {
        if (!p || !Array.isArray(p.servers) || p.servers.length === 0) return p;
        const enabledServers = p.servers.filter((_, idx) => serverVis[`server${idx + 1}`] !== false);
        const activeServers = enabledServers.length > 0 ? enabledServers : p.servers;
        const activeVariants = activeServers.flatMap(s => (s.variants || []).filter(v => !v.is_hidden));
        const hasStock = activeVariants.some(v => v.stock !== 0 && v.stock !== null && v.stock !== undefined);
        return {
            ...p,
            servers: activeServers,
            variants: activeVariants.length > 0 ? activeVariants : p.variants,
            status: hasStock ? 'available' : p.status,
        };
    };

    // All products from home data + active Layanan Jasa from /services (deduplicated)
    const baseProducts = (homeData?.all_products || []).map(applyServerVisibility);
    const existingServiceKeys = new Set(
        baseProducts
            .filter(p => p?.is_service_table)
            .map(p => String(p.id))
    );
    const extraServices = servicesList
        .filter(s => s && s.is_active !== false && !existingServiceKeys.has(String(s.id)))
        .map(s => ({ ...s, is_service_table: true }));
    const allProducts = [...baseProducts, ...extraServices];

    // Tampilkan HANYA produk yang diberi tanda bintang (Best Seller) dari dashboard admin
    const featuredMap = new Map();
    (homeData?.featured_products || []).map(applyServerVisibility).forEach(p => {
        if (p && p.id) featuredMap.set(p.id, p);
    });
    allProducts.filter(p => Boolean(p.is_featured)).forEach(p => {
        if (p && p.id) featuredMap.set(p.id, p);
    });
    const displayFeatured = Array.from(featuredMap.values());
    const filteredProducts = filterProducts(allProducts, activeTab, searchQuery);
    const counts = computeCounts(allProducts);

    return (
        <div className="w-full font-sans text-gray-200 min-h-screen bg-transparent">

            {/* ═══ FESTIVE THEME TOP STRIP ═══ */}
            {theme.topStrip && (
                theme.id === 'newyear' ? (
                    <div className={`w-full py-1.5 px-3 ${theme.topStrip.className}`}>
                        <div className="max-w-6xl mx-auto flex items-center justify-center gap-2 sm:gap-2.5 text-center">
                            <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4 shrink-0" aria-hidden="true">
                                <path d="M4 20L9.5 8.5L15.5 14.5L4 20Z" fill="#FDE68A" stroke="#FFFFFF" strokeWidth="1.5" strokeLinejoin="round" />
                                <path d="M13 6L14.5 3.5M17.5 10.5L20 9M16.5 6.5L19.5 4.5" stroke="#FEF08A" strokeWidth="1.7" strokeLinecap="round" />
                                <circle cx="19" cy="13" r="1.2" fill="#FFFFFF" />
                                <circle cx="11" cy="4.5" r="1.1" fill="#FDE047" />
                            </svg>
                            <p className="text-[11px] sm:text-xs font-bold tracking-wide leading-snug text-center">
                                {theme.topStrip.text}
                            </p>
                            <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4 shrink-0" aria-hidden="true">
                                <path d="M12 2.5V6.5M12 17.5V21.5M2.5 12H6.5M17.5 12H21.5M5.3 5.3L8.1 8.1M15.9 15.9L18.7 18.7M18.7 5.3L15.9 8.1M8.1 15.9L5.3 18.7" stroke="#FEF08A" strokeWidth="1.7" strokeLinecap="round" />
                                <circle cx="12" cy="12" r="2.2" fill="#FFFFFF" />
                            </svg>
                        </div>
                    </div>
                ) : TopStripIcon && (
                    <div className={`w-full py-1.5 px-3 text-center ${theme.topStrip.className}`}>
                        <p className="text-[11px] sm:text-xs font-bold tracking-wide inline-flex items-center justify-center gap-1.5">
                            <TopStripIcon size={13} className={`${theme.topStrip.iconClassName} shrink-0`} />
                            <span>{theme.topStrip.text}</span>
                            <TopStripIcon size={13} className={`${theme.topStrip.iconClassName} shrink-0 hidden sm:inline`} />
                        </p>
                    </div>
                )
            )}

            {/* ═══ MARQUEE STATUS ═══ */}
            {settings.shop_status?.message && (
                <div className={`w-full border-b py-2 overflow-hidden whitespace-nowrap ${
                    settings.shop_status.isOpen === false 
                        ? 'bg-red-600/10 border-red-500/10' 
                        : 'bg-purple-600/10 border-purple-500/10'
                }`}>
                    <div className={`animate-marquee inline-block text-[10px] font-bold uppercase tracking-[0.2em] ${
                        settings.shop_status.isOpen === false ? 'text-red-400' : 'text-purple-400'
                    }`}>
                        {Array(6).fill(
                            settings.shop_status.isOpen === false 
                                ? `🔴 TOKO SEDANG TUTUP — ${settings.shop_status.message}`
                                : settings.shop_status.message
                        ).join(' \u00A0•\u00A0 ')}
                    </div>
                </div>
            )}

            {/* ═══ INFO MODAL ═══ */}
            <InfoModal
                show={showInfoModal && settings.info_modal_active !== false}
                settings={settings}
                onClose={handleCloseInfoModal}
                onDismiss24h={handleDismiss24h}
                onJoinWA={handleJoinWA}
            />

            {/* ═══ HEADER ═══ */}
            <nav className="sticky top-0 z-50 bg-white/75 backdrop-blur-md border-b border-purple-100/50 shadow-sm shadow-purple-600/[0.01] relative">
                {theme.landing.christmasLights && <ChristmasLights />}
                <div className="max-w-6xl mx-auto px-3.5 sm:px-6 py-2.5 sm:py-4 flex justify-between items-center gap-2 sm:gap-4">
                    <Link to="/" className="flex items-center gap-1 min-w-0 shrink-0">
                        <div className="relative shrink-0">
                            {theme.landing.santaHat && (
                                <svg
                                    viewBox="0 0 36 28"
                                    fill="none"
                                    className="pointer-events-none absolute left-[56%] -translate-x-1/2 -top-3 sm:-top-3.5 w-9 h-7 sm:w-11 sm:h-8 -rotate-12 drop-shadow-sm z-10"
                                    aria-hidden="true"
                                >
                                    {/* Topi Merah Santa */}
                                    <path
                                        d="M7 18C9 9 17 4 27 6C24 9 23 13 24 18H7Z"
                                        fill="#DC2626"
                                        stroke="#991B1B"
                                        strokeWidth="1.2"
                                        strokeLinejoin="round"
                                    />
                                    {/* Pom-pom Putih */}
                                    <circle cx="28" cy="7" r="3.4" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1" />
                                    {/* List Bulu Putih Bawah */}
                                    <rect x="4.5" y="16.5" width="21.5" height="5.2" rx="2.6" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1" />
                                </svg>
                            )}
                            <img src="/logo.png" alt="Noxarianet" className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg object-contain shrink-0" />
                        </div>
                        <span className="text-base sm:text-xl font-bold tracking-tight text-slate-900 truncate">
                            Noxaria<span className="text-purple-600">net</span>
                        </span>
                    </Link>
                    
                    <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
                        {/* Tombol Download Aplikasi Resmi (Responsif Mobile & Desktop) */}
                        <Link
                            to="/download"
                            aria-label="Download Aplikasi Resmi Noxarianet"
                            className="inline-flex items-center gap-1.5 sm:gap-2 text-[10.5px] sm:text-xs font-bold text-purple-700 bg-purple-50 hover:bg-purple-100/80 border border-purple-200/80 hover:border-purple-300 px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-xl shadow-2xs transition-colors min-w-0"
                            title="Download Aplikasi Resmi Noxarianet"
                        >
                            <Smartphone size={13} className="text-purple-600 shrink-0 sm:w-3.5 sm:h-3.5" />
                            <span className="truncate">
                                Download Aplikasi<span className="hidden sm:inline"> Resmi</span>
                            </span>
                            <span className="hidden sm:inline-block text-[9px] font-extrabold uppercase tracking-wider bg-purple-600 text-white px-1.5 py-0.5 rounded-md shrink-0">
                                APK
                            </span>
                        </Link>

                        {!authLoading && (
                            user ? (
                                <UserMenu />
                            ) : (
                                <Link
                                    to="/auth"
                                    className={`text-xs sm:text-sm font-bold text-white px-3 sm:px-5 py-1.5 sm:py-2 rounded-xl transition-colors shadow-md shrink-0 ${theme.landing.loginButtonClass}`}
                                >
                                    Masuk
                                </Link>
                            )
                        )}
                    </div>
                </div>
            </nav>

            <main className="w-full">
                {/* ═══ HERO SECTION CONTAINER ═══ */}
                <div className="max-w-6xl mx-auto px-4 sm:px-6">
                    <HeroSection
                        settings={settings}
                        searchQuery={searchQuery}
                        onSearchChange={setSearchQuery}
                    />
                </div>

                {/* ═══ FLASH SALE (PREVIEW UI) ═══ */}
                {!searchQuery && (
                    <FlashSaleShowcase allProducts={allProducts} />
                )}

                {/* ═══ PRODUK UNGGULAN (FULL SCREEN WIDTH STRIP) ═══ */}
                {!searchQuery && displayFeatured.length > 0 && (
                    <FeaturedShowcase products={displayFeatured} />
                )}

                {/* ═══ MAIN STORE CONTENT BODY ═══ */}
                <div className="max-w-6xl mx-auto px-4 sm:px-6">
                    <CategoryTabs
                        activeTab={activeTab}
                        onTabChange={handleTabChange}
                    />

                {/* ═══ PRODUCT GRID ═══ */}
                <section className="mb-12">
                    {loading ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                            {Array.from({ length: 10 }).map((_, i) => (
                                <div key={i} className="bg-white border border-purple-100 rounded-2xl p-5 flex flex-col items-center text-center animate-pulse shadow-sm">
                                    <div className="w-12 h-12 rounded-xl bg-slate-100 mb-3" />
                                    <div className="w-10 h-2.5 rounded bg-slate-100 mb-2" />
                                    <div className="w-16 h-3.5 rounded bg-slate-100 mb-1" />
                                    <div className="w-12 h-2 rounded bg-slate-100" />
                                </div>
                            ))}
                        </div>
                    ) : filteredProducts.length === 0 ? (
                        <div className="text-center py-16">
                            <p className="text-sm text-gray-500">
                                {searchQuery
                                    ? `Tidak ada produk yang cocok dengan "${searchQuery}"`
                                    : 'Belum ada produk di kategori ini.'}
                            </p>
                        </div>
                    ) : (
                        <StructuredProductList
                            products={filteredProducts}
                            activeTab={activeTab}
                            searchQuery={searchQuery}
                        />
                    )}
                </section>

                {/* ═══ TRUST & PILLARS SECTION (EDITORIAL BENTO) ═══ */}
                <section className="mb-14 sm:mb-16">
                    <div className="bg-white border border-purple-100/90 rounded-2xl sm:rounded-3xl shadow-[0_6px_28px_-10px_rgba(124,58,237,0.08)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
                        {/* Left Editorial Summary */}
                        <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between bg-gradient-to-br from-purple-50/70 via-white to-indigo-50/40 border-b lg:border-b-0 lg:border-r border-purple-100/80 text-left">
                            <div>
                                <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-purple-600 mb-2">
                                    Standar Layanan Noxarianet
                                </p>
                                <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-snug">
                                    Cepat, resmi, dan <span className="text-purple-600">tergaransi</span> dari awal sampai aktif.
                                </h3>
                                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed mt-2.5">
                                    Semua pesanan diproses oleh sistem otomatis dengan dukungan CS langsung jika terjadi kendala.
                                </p>
                            </div>

                            {/* Typographic Proof Strip */}
                            <div className="grid grid-cols-3 gap-3 pt-6 mt-6 border-t border-purple-100/80">
                                <div>
                                    <p className="text-base sm:text-lg font-black text-slate-900 tracking-tight">24/7</p>
                                    <p className="text-[10.5px] font-medium text-slate-500">Proses Otomatis</p>
                                </div>
                                <div className="border-l border-purple-200/70 pl-3">
                                    <p className="text-base sm:text-lg font-black text-purple-700 tracking-tight">4.9/5</p>
                                    <p className="text-[10.5px] font-medium text-slate-500">10rb+ Pelanggan</p>
                                </div>
                                <div className="border-l border-purple-200/70 pl-3">
                                    <p className="text-base sm:text-lg font-black text-slate-900 tracking-tight">100%</p>
                                    <p className="text-[10.5px] font-medium text-slate-500">Garansi Aktif</p>
                                </div>
                            </div>
                        </div>

                        {/* Right 2x2 Divided Bento Quadrants */}
                        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 bg-white text-left">
                            {/* 1. Proses Kilat */}
                            <div className="p-5 sm:p-6 border-b border-slate-100 sm:border-r hover:bg-purple-50/35 transition-colors duration-150">
                                <div className="flex items-center justify-between mb-2.5">
                                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-900">
                                        <Zap size={15} className="text-amber-500 shrink-0" />
                                        Masuk Hitungan Detik
                                    </span>
                                    <span className="text-[10px] font-mono font-bold text-slate-300">01</span>
                                </div>
                                <p className="text-xs text-slate-500 leading-relaxed">
                                    Sistem H2H aktif 24 jam nonstop—begitu pembayaran terverifikasi, pesanan langsung diproses tanpa antre.
                                </p>
                            </div>

                            {/* 2. Garansi Jelas */}
                            <div className="p-5 sm:p-6 border-b border-slate-100 hover:bg-purple-50/35 transition-colors duration-150">
                                <div className="flex items-center justify-between mb-2.5">
                                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-900">
                                        <ShieldCheck size={15} className="text-emerald-600 shrink-0" />
                                        Garansi Ganti atau Refund
                                    </span>
                                    <span className="text-[10px] font-mono font-bold text-slate-300">02</span>
                                </div>
                                <p className="text-xs text-slate-500 leading-relaxed">
                                    Transaksi gagal otomatis dikembalikan ke saldo akun, dan produk bermasalah ditangani sesuai ketentuan garansi.
                                </p>
                            </div>

                            {/* 3. Teruji Ribuan Transaksi */}
                            <div className="p-5 sm:p-6 border-b sm:border-b-0 sm:border-r border-slate-100 hover:bg-purple-50/35 transition-colors duration-150">
                                <div className="flex items-center justify-between mb-2.5">
                                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-900">
                                        <Star size={15} className="text-purple-600 shrink-0" />
                                        Harga Transparan &amp; Hemat
                                    </span>
                                    <span className="text-[10px] font-mono font-bold text-slate-300">03</span>
                                </div>
                                <p className="text-xs text-slate-500 leading-relaxed">
                                    Nominal yang tampil saat checkout adalah harga final tanpa biaya tersembunyi, dipercaya ribuan pengguna.
                                </p>
                            </div>

                            {/* 4. CS Manusia Asli */}
                            <div className="p-5 sm:p-6 hover:bg-purple-50/35 transition-colors duration-150">
                                <div className="flex items-center justify-between mb-2.5">
                                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-900">
                                        <Headphones size={15} className="text-indigo-600 shrink-0" />
                                        Bantuan CS &amp; Tiket Live
                                    </span>
                                    <span className="text-[10px] font-mono font-bold text-slate-300">04</span>
                                </div>
                                <p className="text-xs text-slate-500 leading-relaxed">
                                    Butuh bantuan? Bisa langsung buat tiket bantuan real-time di web atau hubungi CS resmi via WhatsApp.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                <TestimonialCarousel
                    testimonials={testimonials.length > 0 ? testimonials : (homeData?.testimonials || [])}
                    onTestimonialAdded={(newTesti) => {
                        setTestimonials(prev => mergeTestimonialLists([newTesti], prev));
                    }}
                />

                <FAQSection />
                </div>
            </main>

            {/* ═══ FOOTER ═══ */}
            <footer className="border-t border-purple-100 bg-white/80 backdrop-blur-md">
                <div className="max-w-6xl mx-auto px-6 py-10">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-10">
                        <div>
                            <div className="flex items-center gap-2 mb-4">
                                <img src="/logo.png" alt="Noxarianet" className="w-7 h-7 rounded object-contain" />
                                <span className="text-lg font-bold text-slate-900">Noxaria<span className="text-purple-600">net</span></span>
                            </div>
                            <p className="text-[10px] font-extrabold text-slate-800 uppercase tracking-widest mb-1.5">Ekosistem Layanan Digital Otomatis</p>
                            <p className="text-xs text-slate-500 leading-relaxed">
                                Noxarianet adalah platform layanan digital terpercaya untuk beli aplikasi premium murah seperti CapCut Pro, Netflix, Canva, dan ChatGPT, top up diamond game, serta isi saldo e-wallet (DANA, GoPay, OVO, ShopeePay) dalam satu tempat. Proses otomatis 24 jam, bayar praktis pakai QRIS atau Top Up Saldo Akun.
                            </p>

                            {/* Sosial Media Resmi */}
                            <div className="mt-4 flex items-center gap-2.5">
                                {/* WhatsApp */}
                                <a
                                    href="https://wa.me/6285199605580"
                                    target="_blank"
                                    rel="noreferrer"
                                    aria-label="WhatsApp Noxarianet"
                                    title="WhatsApp Noxarianet"
                                    className="w-9 h-9 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white flex items-center justify-center shadow-sm hover:-translate-y-0.5 transition-all"
                                >
                                    <svg viewBox="0 0 24 24" className="w-4.5 h-4.5 fill-current" aria-hidden="true">
                                        <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2zm5.82 14.12c-.25.7-1.45 1.34-2.01 1.42-.52.08-1.18.11-1.91-.12-.44-.14-1-.33-1.72-.64-3.03-1.31-5.01-4.37-5.16-4.57-.15-.2-1.23-1.64-1.23-3.13 0-1.49.78-2.22 1.06-2.52.28-.3.61-.38.81-.38.2 0 .41.01.59.01.19 0 .45-.07.7.53.25.61.85 2.08.93 2.23.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.18-.32.39-.45.53-.15.15-.31.32-.13.62.18.3.8 1.32 1.72 2.14 1.18 1.05 2.18 1.38 2.48 1.53.3.15.48.13.66-.08.18-.2.76-.88.96-1.18.2-.3.4-.25.68-.15.28.1 1.76.83 2.06.98.3.15.5.23.58.35.08.13.08.73-.17 1.43z" />
                                    </svg>
                                </a>

                                {/* Instagram */}
                                <a
                                    href="https://www.instagram.com/noxarianetstore?jplx=MXBicG54ejB3ZjJ0dA=="
                                    target="_blank"
                                    rel="noreferrer"
                                    aria-label="Instagram Noxarianet"
                                    title="Instagram Noxarianet"
                                    className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white flex items-center justify-center shadow-sm hover:-translate-y-0.5 hover:opacity-95 transition-all"
                                >
                                    <svg viewBox="0 0 24 24" fill="none" className="w-4.5 h-4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                                        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                                        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                                    </svg>
                                </a>

                                {/* TikTok */}
                                <a
                                    href="https://www.tiktok.com/@noxarianet8?_r=1&_t=ZS-9CRVCqYFdFi"
                                    target="_blank"
                                    rel="noreferrer"
                                    aria-label="TikTok Noxarianet"
                                    title="TikTok Noxarianet"
                                    className="w-9 h-9 rounded-xl bg-[#0F0F0F] hover:bg-black text-white flex items-center justify-center shadow-sm hover:-translate-y-0.5 transition-all"
                                >
                                    <svg viewBox="0 0 24 24" className="w-4.5 h-4.5" fill="none" aria-hidden="true">
                                        <path
                                            d="M16.6 5.82s.51.5 0 0A4.278 4.278 0 0 1 15.54 3h-3.09v12.4a2.592 2.592 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48z"
                                            fill="#25F4EE"
                                            transform="translate(-0.6, -0.4)"
                                        />
                                        <path
                                            d="M16.6 5.82s.51.5 0 0A4.278 4.278 0 0 1 15.54 3h-3.09v12.4a2.592 2.592 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48z"
                                            fill="#FE2C55"
                                            transform="translate(0.6, 0.4)"
                                        />
                                        <path
                                            d="M16.6 5.82s.51.5 0 0A4.278 4.278 0 0 1 15.54 3h-3.09v12.4a2.592 2.592 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48z"
                                            fill="#FFFFFF"
                                        />
                                    </svg>
                                </a>
                            </div>
                        </div>
                        <div>
                            <h4 className="text-slate-900 font-bold text-sm mb-4">Layanan</h4>
                            <ul className="space-y-2.5 text-xs text-slate-500">
                                <li><Link to="/garansi" className="hover:text-purple-600 transition">Klaim Garansi</Link></li>
                                <li><Link to="/tos" className="hover:text-purple-600 transition">Syarat & Ketentuan</Link></li>
                                <li><Link to="/privacy" className="hover:text-purple-600 transition">Kebijakan Privasi</Link></li>
                                <li><Link to="/cara" className="hover:text-purple-600 transition">Cara Order</Link></li>
                                <li><Link to="/download" className="hover:text-purple-600 transition">Aplikasi Android</Link></li>
                                <li><Link to="/faq" className="hover:text-purple-600 transition">FAQ</Link></li>
                                <li>
                                    <a 
                                        href={getWaUrl(settings, 'Halo Admin Noxarianet, saya tertarik untuk membuat website. Boleh minta informasi lengkap mengenai paket, harga, dan estimasi waktu pembuatannya? Terima kasih.')}
                                        target="_blank" 
                                        rel="noreferrer" 
                                        className="hover:text-purple-600 transition font-medium text-purple-600 flex items-center gap-1"
                                    >
                                        Buat Website <span className="text-[10px] bg-purple-50 text-purple-600 px-1.5 py-0.5 rounded-md font-bold border border-purple-100">Hot</span>
                                    </a>
                                </li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="text-slate-900 font-bold text-sm mb-4">Hubungi Kami</h4>
                            <ul className="space-y-2.5 text-xs text-slate-500">
                                <li>Kab. Pekalongan, Jawa Tengah, Indonesia.</li>
                                <li>
                                    <a href={getWaUrl(settings)} target="_blank" rel="noreferrer" className="text-purple-600 hover:text-purple-700 transition font-medium">
                                        {formatWaDisplay(getWaNumber(settings))}
                                    </a>
                                </li>
                            </ul>
                            <div className="mt-5">
                                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mb-2">Metode Pembayaran</p>
                                <img src="/qris-logo.png" alt="QRIS" className="h-10 object-contain border border-slate-100 bg-white rounded-lg px-2 py-1" />
                            </div>
                        </div>
                    </div>
                    <div className="text-center text-[11px] text-slate-400 border-t border-slate-100 pt-6">
                        © 2027 Noxarianet. Seluruh hak cipta dilindungi undang-undang.
                    </div>
                </div>
            </footer>
        </div>
    );
};

/** Five FAQs shown on the home page with accordion interaction. */
const HOME_FAQS = [
    { id: 1, q: 'Apa itu Noxarianet?', a: 'Noxarianet adalah platform layanan digital yang menyediakan transfer e-wallet, aplikasi premium, top up game, dan berbagai kebutuhan digital lainnya dengan proses cepat, aman, dan praktis.' },
    { id: 2, q: 'Apakah DANA yang belum Premium bisa transfer?', a: 'Bisa. Kamu dapat transfer ke sesama DANA maupun ke berbagai e-wallet lainnya melalui layanan Noxarianet tanpa perlu upgrade ke DANA Premium.' },
    { id: 3, q: 'Bagaimana proses transaksinya?', a: 'Semua transaksi diproses secara otomatis melalui sistem sehingga lebih cepat, praktis, dan meminimalkan kesalahan.' },
    { id: 4, q: 'Pembayarannya bagaimana?', a: 'Pembayaran menggunakan QRIS Otomatis (Dynamic QRIS) sehingga lebih mudah, aman, dan praktis tanpa perlu konfirmasi manual.' },
    { id: 5, q: 'Berapa lama proses transaksi?', a: 'Sebagian besar transaksi diproses dalam hitungan detik hingga beberapa menit, tergantung jenis layanan dan kondisi sistem.' },
];

const FAQSection = () => {
    const [openId, setOpenId] = useState(1);
    const toggle = (id) => setOpenId(prev => (prev === id ? null : id));

    return (
        <section className="mb-14">
            {/* Section header */}
            <div className="flex items-center justify-between gap-3 mb-5">
                <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-purple-50 border border-purple-100 text-purple-600 flex items-center justify-center shrink-0 shadow-2xs">
                        <HelpCircle size={18} />
                    </div>
                    <div className="min-w-0">
                        <h2 className="text-base sm:text-lg font-black text-slate-900 tracking-tight truncate">
                            Pertanyaan Umum
                        </h2>
                        <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 truncate">
                            Jawaban cepat seputar layanan &amp; transaksi
                        </p>
                    </div>
                </div>
                <Link
                    to="/faq"
                    className="px-3.5 py-2 bg-white hover:bg-purple-50 text-purple-700 border border-purple-200/80 hover:border-purple-300 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-2xs shrink-0 active:scale-[0.98]"
                >
                    <span>Lihat Semua</span>
                    <span>→</span>
                </Link>
            </div>

            {/* Accordion items */}
            <div className="space-y-2.5">
                {HOME_FAQS.slice(0, 3).map((item, idx) => {
                    const isOpen = openId === item.id;
                    return (
                        <div
                            key={item.id}
                            className={`rounded-2xl border overflow-hidden transition-all duration-200 bg-white/95 backdrop-blur-xs ${
                                isOpen
                                    ? 'border-purple-300 shadow-[0_10px_26px_-10px_rgba(124,58,237,0.18)]'
                                    : 'border-slate-200/90 hover:border-purple-200 shadow-2xs'
                            }`}
                        >
                            <button
                                id={`home-faq-${item.id}`}
                                type="button"
                                onClick={() => toggle(item.id)}
                                aria-expanded={isOpen}
                                className="w-full flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 sm:py-4 text-left cursor-pointer"
                            >
                                <div className="flex items-center gap-3 min-w-0 flex-1">
                                    <span className={`w-6 h-6 rounded-lg text-[10px] font-black flex items-center justify-center shrink-0 transition-colors ${
                                        isOpen
                                            ? 'bg-purple-600 text-white'
                                            : 'bg-purple-50 text-purple-600 border border-purple-100'
                                    }`}>
                                        0{idx + 1}
                                    </span>
                                    <span className={`font-bold text-xs sm:text-sm leading-snug ${isOpen ? 'text-purple-800' : 'text-slate-800'}`}>
                                        {item.q}
                                    </span>
                                </div>
                                <span className={`flex-shrink-0 w-7 h-7 rounded-xl flex items-center justify-center transition-colors ${
                                    isOpen ? 'bg-purple-600 text-white shadow-2xs' : 'bg-slate-100 text-slate-500'
                                }`}>
                                    {isOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                                </span>
                            </button>
                            <AnimatePresence initial={false}>
                                {isOpen && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        transition={{ duration: 0.2, ease: 'easeInOut' }}
                                    >
                                        <div className="px-4 sm:px-5 pb-4 pt-3 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-purple-100/70 bg-purple-50/30">
                                            {item.a}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    );
                })}
            </div>
        </section>
    );
};

const WaSvg = () => (
    <svg className="w-4 h-4 fill-current flex-shrink-0" viewBox="0 0 24 24"><path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.591 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86s.274.072.376-.043c.101-.116.433-.506.549-.68.116-.173.231-.145.39-.087s1.011.477 1.184.564.289.13.332.202c.045.072.045.419-.099.824zm-3.423-14.416c-6.627 0-12 5.373-12 12s5.373 12 12 12 12-5.373 12-12-5.373-12-12-12zm.029 18.88c-1.161 0-2.305-.292-3.318-.844l-3.677.964.984-3.595c-.607-1.052-.927-2.246-.926-3.468.001-5.824 4.74-10.563 10.564-10.563 5.826 0 10.564 4.738 10.564 10.562s-4.738 10.564-10.564 10.564z"/></svg>
);

/**
 * Render announcement text with clickable URLs.
 * @param {string} text
 */
function renderAnnouncementText(text) {
    if (!text) return null;
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const parts = String(text).split(urlRegex);

    return parts.map((part, idx) => {
        if (/^https?:\/\//.test(part)) {
            return (
                <a
                    key={idx}
                    href={part}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-purple-600 hover:text-purple-700 underline decoration-purple-300 underline-offset-2 break-all transition-colors"
                >
                    <span>{part}</span>
                    <ExternalLink size={11} className="shrink-0" />
                </a>
            );
        }
        return <span key={idx}>{part}</span>;
    });
}

/**
 * Lampu hias Natal ringan di tepi bawah navbar (dari logo hingga tombol Masuk).
 */
const BULB_COLORS = [
    { bg: '#EF4444', glow: 'rgba(239,68,68,0.65)' },
    { bg: '#F59E0B', glow: 'rgba(245,158,11,0.65)' },
    { bg: '#10B981', glow: 'rgba(16,185,129,0.65)' },
    { bg: '#38BDF8', glow: 'rgba(56,189,248,0.65)' },
];

const ChristmasLights = () => {
    // 12 lengkungan garland (x dari 0..1200, tiap lengkungan selebar 100)
    const scallops = Array.from({ length: 12 }, (_, i) => {
        const x1 = i * 100 + 50;
        const x2 = (i + 1) * 100;
        return `Q ${x1} 16, ${x2} 2`;
    }).join(' ');

    // 25 bohlam mengikuti lengkungan kabel (titik puncak & lembah)
    const bulbs = Array.from({ length: 25 }, (_, i) => {
        const isDip = i % 2 === 1;
        return {
            i,
            isDip,
            color: BULB_COLORS[i % BULB_COLORS.length],
        };
    });

    return (
        <div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 right-0 -bottom-5 z-40 w-full overflow-hidden"
        >
            <div className="relative w-full h-7">
                {/* Kabel Melengkung-Lengkung Full Width */}
                <svg
                    viewBox="0 0 1200 20"
                    preserveAspectRatio="none"
                    className="w-full h-4 block"
                >
                    <path
                        d={`M 0 2 ${scallops}`}
                        fill="none"
                        stroke="#334155"
                        strokeWidth="1.6"
                    />
                </svg>

                {/* Deretan Bohlam Mengikuti Lengkungan */}
                <div className="absolute inset-x-0 top-0 flex items-start justify-between px-2 sm:px-4">
                    {bulbs.map(({ i, isDip, color }) => (
                        <div
                            key={i}
                            className={`flex flex-col items-center transition-transform ${
                                i % 2 === 1 && i > 12 ? 'hidden md:flex' : i % 3 === 1 ? 'hidden sm:flex' : 'flex'
                            }`}
                            style={{ marginTop: isDip ? '8px' : '1px' }}
                        >
                            <span className="w-1.5 h-1 bg-slate-700 rounded-t-[1px]" />
                            <span
                                className="nox-bulb w-2 h-2.5 sm:w-2.5 sm:h-3 rounded-b-full rounded-t-sm"
                                style={{
                                    backgroundColor: color.bg,
                                    boxShadow: `0 2px 8px ${color.glow}`,
                                    animationDelay: `${(i % 4) * 0.45}s`,
                                }}
                            />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

/**
 * InfoModal — Reusable info popup modal.
 */
const InfoModal = ({ show, settings, onClose, onDismiss24h, onJoinWA }) => {
    const waLink = getWaGroupLink(settings);
    const announcementText =
        settings?.info_modal_text ||
        'Bergabunglah dengan grup WhatsApp kami untuk mendapatkan info promo, update produk, dan penawaran eksklusif terbaru!';

    return (
        <AnimatePresence>
            {show && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-slate-950/60 backdrop-blur-md"
                        onClick={onClose}
                    />

                    <motion.div
                        initial={{ opacity: 0, scale: 0.94, y: 14 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.94, y: 14 }}
                        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                        className="relative w-full max-w-[380px] bg-white rounded-[26px] shadow-2xl border border-purple-100/90 overflow-hidden"
                    >
                        {/* Top Accent Header Band */}
                        <div className="relative bg-gradient-to-b from-purple-50/95 via-indigo-50/40 to-white px-6 pt-6 pb-4 text-center border-b border-slate-100/80">
                            <button
                                type="button"
                                onClick={onClose}
                                className="absolute top-3.5 right-3.5 w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-white/90 rounded-full transition-all cursor-pointer"
                                aria-label="Tutup"
                            >
                                <X size={17} />
                            </button>

                            <div className="relative inline-flex items-center justify-center mb-3">
                                <div className="w-14 h-14 bg-white rounded-2xl p-2 shadow-md shadow-purple-500/10 border border-purple-100 flex items-center justify-center">
                                    <img
                                        src="/logo.png"
                                        alt="Noxarianet"
                                        className="w-full h-full object-contain"
                                    />
                                </div>
                                <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-purple-600 text-white border-2 border-white flex items-center justify-center shadow-sm">
                                    <Megaphone size={12} />
                                </span>
                            </div>

                            <div>
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white border border-purple-100 text-purple-700 text-[10px] font-bold tracking-wider uppercase shadow-2xs mb-1.5">
                                    <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse" />
                                    Pemberitahuan Resmi
                                </span>
                                <h2 className="text-lg font-extrabold text-slate-900 tracking-tight">
                                    Info Penting
                                </h2>
                            </div>
                        </div>

                        {/* Body & Actions */}
                        <div className="px-5 pt-4 pb-5">
                            {/* Info Box — Readable Left-Aligned with Clickable Links */}
                            <div className="w-full bg-slate-50/90 border border-slate-200/70 rounded-2xl p-3.5 text-xs text-slate-600 leading-relaxed text-left whitespace-pre-line break-words max-h-[42vh] overflow-y-auto mb-4">
                                {renderAnnouncementText(announcementText)}
                            </div>

                            {/* Primary CTA */}
                            <div className="space-y-2">
                                <a
                                    href={waLink}
                                    target="_blank"
                                    rel="noreferrer"
                                    onClick={onJoinWA}
                                    className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-emerald-500/20 active:scale-[0.98] transition-all"
                                >
                                    <WaSvg />
                                    <span>Gabung Grup WhatsApp</span>
                                </a>

                                {/* Secondary Actions Side-by-Side */}
                                <div className="grid grid-cols-2 gap-2">
                                    <button
                                        type="button"
                                        onClick={onDismiss24h}
                                        className="py-2.5 px-2.5 rounded-xl bg-purple-50/80 hover:bg-purple-100/80 border border-purple-200/70 text-purple-700 font-semibold text-[11px] transition-all flex items-center justify-center gap-1.5 group active:scale-[0.98] cursor-pointer"
                                        title="Jangan tampilkan lagi selama 24 jam"
                                    >
                                        <Clock size={13} className="text-purple-500 shrink-0" />
                                        <span className="truncate">Sembunyikan 24j</span>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={onClose}
                                        className="py-2.5 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 text-slate-600 font-semibold text-[11px] active:scale-[0.98] transition-all cursor-pointer"
                                    >
                                        Tutup
                                    </button>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default LandingPage;

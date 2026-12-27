import { useRef, useEffect, useMemo, useState, useCallback } from 'react';
import {
    Star, CheckCircle2, ChevronLeft, ChevronRight, User
} from 'lucide-react';

/**
 * Curated fallback testimonials for rich social proof if backend has limited entries.
 */
const DEFAULT_TESTIMONIALS = [
    { name: '0831****3851', text: 'Mantap akun Picsart langsung aktif dalam hitungan detik, admin super ramah!', rating: 5, product: 'Picsart Pro' },
    { name: '0857****9021', text: 'Canva Pro lancar jaya, garansi aman dan beneran dipandu sampai selesai.', rating: 5, product: 'Canva Pro' },
    { name: '0812****4419', text: 'Top up ML diamond masuk secepat kilat. Selalu langganan di Noxarianet.', rating: 5, product: 'Mobile Legends' },
    { name: '0878****1290', text: 'ChatGPT Plus resmi murah meriah, proses otomatis gak pake ribet.', rating: 5, product: 'ChatGPT Plus' },
    { name: '0896****7732', text: 'Token PLN langsung keluar kodenya detik itu juga. Mantul banget!', rating: 5, product: 'Token PLN' },
    { name: '0821****8843', text: 'Alight Motion aman tanpa watermark, recommended seller noxaria!', rating: 5, product: 'Alight Motion' },
    { name: '0813****6290', text: 'Spotify Premium anti region lock, playlist aman semua. Makasih bro!', rating: 5, product: 'Spotify Premium' },
    { name: '0852****1108', text: 'Beli CapCut Pro auto diproses kilat, langsung bisa ekspor 4K!', rating: 5, product: 'CapCut Pro' },
];

/**
 * Mask customer phone/name for privacy
 */
const maskName = (name) => {
    if (!name) return 'Customer';
    const clean = String(name).trim();
    if (clean.length > 7) {
        return `${clean.substring(0, 4)}****${clean.substring(clean.length - 4)}`;
    }
    return clean;
};

/**
 * Single Testimonial Card — Clean white surface, natural typography, no heavy blur.
 */
function TestimonialCard({ item }) {
    const stars = item.rating || 5;

    let reviewText = item.text || item.message || 'Layanan sangat cepat dan terpercaya!';
    let productTag = item.product || item.product_name || '';

    if (!productTag && reviewText) {
        const match = reviewText.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
        if (match) {
            const rawBody = match[1].trim();
            reviewText = rawBody.length > 0 ? rawBody : 'Transaksi sukses dan memuaskan!';
            productTag = match[2].trim();
        }
    }
    if (!productTag) {
        productTag = 'Layanan Digital';
    }

    const customer = maskName(item.name || item.wa_number);

    return (
        <div className="w-[265px] sm:w-[305px] shrink-0 snap-start bg-white border border-purple-100/90 hover:border-purple-300 rounded-2xl p-4 shadow-[0_2px_12px_rgba(124,58,237,0.04)] hover:shadow-[0_10px_24px_-6px_rgba(124,58,237,0.12)] transition-all duration-200 flex flex-col justify-between select-none">
            {/* Top Row: Stars + Product Pill */}
            <div className="flex items-center justify-between gap-2 mb-2.5">
                <div className="flex items-center gap-0.5">
                    {[...Array(5)].map((_, i) => (
                        <Star
                            key={i}
                            size={12}
                            className={i < stars ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}
                        />
                    ))}
                </div>
                <span className="text-[9.5px] font-bold px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 border border-purple-100 truncate max-w-[130px]">
                    {productTag}
                </span>
            </div>

            {/* Review Text (Natural non-italic for better readability) */}
            <p className="text-xs text-slate-700 font-medium leading-relaxed line-clamp-3 mb-3">
                {reviewText}
            </p>

            {/* Bottom Row: Avatar + Customer Name + Verified */}
            <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-100">
                <div className="flex items-center gap-2 min-w-0">
                    <div className="w-6 h-6 rounded-full bg-purple-100/80 border border-purple-200/70 text-purple-700 flex items-center justify-center shrink-0">
                        <User size={12} />
                    </div>
                    <span className="text-[11px] font-bold text-slate-800 tracking-tight truncate">
                        {customer}
                    </span>
                </div>
                <span className="inline-flex items-center gap-1 text-[9px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-md border border-emerald-200/70 shrink-0">
                    <CheckCircle2 size={10} className="text-emerald-600" />
                    <span>Terverifikasi</span>
                </span>
            </div>
        </div>
    );
}

/**
 * TestimonialCarousel — Horizontal snap-slider ulasan pelanggan.
 * Otomatis pause saat user hover atau menyentuh kartu.
 */
const TestimonialCarousel = ({ testimonials = [] }) => {
    const scrollRef = useRef(null);
    const [isPaused, setIsPaused] = useState(false);

    const list = useMemo(() => {
        if (!testimonials || testimonials.length === 0) {
            return DEFAULT_TESTIMONIALS;
        }
        const sorted = [...testimonials].sort((a, b) => {
            const tA = a?.created_at || a?.createdAt ? new Date(a.created_at || a.createdAt).getTime() : 0;
            const tB = b?.created_at || b?.createdAt ? new Date(b.created_at || b.createdAt).getTime() : 0;
            if (!Number.isNaN(tA) && !Number.isNaN(tB) && tA !== tB) return tB - tA;
            const idA = Number(a?.id);
            const idB = Number(b?.id);
            if (!Number.isNaN(idA) && !Number.isNaN(idB) && idA !== idB) return idB - idA;
            return 0;
        });
        if (sorted.length < 6) {
            const existingTexts = new Set(sorted.map(t => (t.text || '').toLowerCase().trim()));
            const filteredDefaults = DEFAULT_TESTIMONIALS.filter(d => !existingTexts.has(d.text.toLowerCase().trim()));
            return [...sorted, ...filteredDefaults].slice(0, 10);
        }
        return sorted;
    }, [testimonials]);

    // Saat ada testimoni baru masuk di posisi #1, geser slider ke awal agar langsung terlihat
    const newestKey = list[0]?.id || list[0]?.text || '';
    useEffect(() => {
        if (scrollRef.current && newestKey) {
            scrollRef.current.scrollTo({ left: 0, behavior: 'smooth' });
        }
    }, [newestKey]);

    const scroll = useCallback((direction) => {
        const el = scrollRef.current;
        if (!el) return;
        const firstCard = el.querySelector('.snap-start');
        const cardWidth = firstCard ? firstCard.offsetWidth : 280;
        const gap = 14;
        const scrollAmount = cardWidth + gap;
        const maxScroll = el.scrollWidth - el.clientWidth;

        if (maxScroll <= 0) return;

        if (direction === 'left') {
            if (el.scrollLeft <= 10) {
                el.scrollTo({ left: maxScroll, behavior: 'smooth' });
            } else {
                el.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
            }
        } else {
            if (el.scrollLeft >= maxScroll - 10) {
                el.scrollTo({ left: 0, behavior: 'smooth' });
            } else {
                el.scrollBy({ left: scrollAmount, behavior: 'smooth' });
            }
        }
    }, []);

    // Auto-advance every 5s, paused while user hovers or touches
    useEffect(() => {
        if (isPaused) return undefined;
        const timer = setInterval(() => {
            scroll('right');
        }, 5000);
        return () => clearInterval(timer);
    }, [isPaused, scroll]);

    return (
        <section
            className="mb-14 sm:mb-16 relative select-none"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onTouchStart={() => setIsPaused(true)}
            onTouchEnd={() => setIsPaused(false)}
        >
            {/* Header Section */}
            <div className="flex items-end justify-between gap-3 mb-4 px-1">
                <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h3 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
                            Ulasan Pembeli Terbaru
                        </h3>
                        <span className="inline-flex items-center gap-1 text-[10.5px] font-extrabold text-amber-700 bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded-full">
                            <Star size={11} className="fill-amber-400 text-amber-500" />
                            <span>4.9 / 5.0</span>
                        </span>
                    </div>
                    <p className="text-[11px] sm:text-xs text-slate-500">
                        Testimoni langsung dari pelanggan setelah transaksi selesai.
                    </p>
                </div>

                {/* Right controls: Slider Arrows */}
                <div className="flex items-center gap-1.5 shrink-0">
                    <button
                        type="button"
                        onClick={() => scroll('left')}
                        className="w-8 h-8 rounded-xl bg-white hover:bg-purple-50 border border-purple-100 hover:border-purple-200 text-slate-600 hover:text-purple-600 flex items-center justify-center transition-colors cursor-pointer active:scale-95 shadow-2xs"
                        title="Geser ke kiri"
                        aria-label="Geser ke kiri"
                    >
                        <ChevronLeft size={16} />
                    </button>
                    <button
                        type="button"
                        onClick={() => scroll('right')}
                        className="w-8 h-8 rounded-xl bg-white hover:bg-purple-50 border border-purple-100 hover:border-purple-200 text-slate-600 hover:text-purple-600 flex items-center justify-center transition-colors cursor-pointer active:scale-95 shadow-2xs"
                        title="Geser ke kanan"
                        aria-label="Geser ke kanan"
                    >
                        <ChevronRight size={16} />
                    </button>
                </div>
            </div>

            {/* Horizontal Snap Scroll Carousel */}
            <div
                ref={scrollRef}
                className="flex items-stretch gap-3 sm:gap-3.5 overflow-x-auto no-scrollbar snap-x snap-mandatory py-1 px-1"
                style={{ WebkitOverflowScrolling: 'touch', scrollBehavior: 'smooth' }}
            >
                {list.map((item, index) => (
                    <TestimonialCard key={`${item.id || item.name || index}-${index}`} item={item} />
                ))}
            </div>
        </section>
    );
};

export default TestimonialCarousel;

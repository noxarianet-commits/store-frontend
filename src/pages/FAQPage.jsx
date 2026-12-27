import { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, HelpCircle, ChevronDown, ChevronUp, Search, MessageCircle, LifeBuoy } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api';
import { getWaUrl } from '../utils/waUtils';

const ALL_FAQS = [
    {
        id: 1,
        q: 'Apa itu Noxarianet?',
        a: 'Noxarianet adalah platform layanan digital yang menyediakan transfer e-wallet, aplikasi premium, top up game, dan berbagai kebutuhan digital lainnya dengan proses cepat, aman, dan praktis.',
    },
    {
        id: 2,
        q: 'Apakah DANA yang belum Premium bisa transfer?',
        a: 'Bisa. Kamu dapat transfer ke sesama DANA maupun ke berbagai e-wallet lainnya melalui layanan Noxarianet tanpa perlu upgrade ke DANA Premium.',
    },
    {
        id: 3,
        q: 'Bagaimana proses transaksinya?',
        a: 'Semua transaksi diproses secara otomatis melalui sistem sehingga lebih cepat, praktis, dan meminimalkan kesalahan.',
    },
    {
        id: 4,
        q: 'Pembayarannya bagaimana?',
        a: 'Pembayaran menggunakan QRIS Otomatis (Dynamic QRIS) atau Saldo Akun sehingga lebih mudah, aman, dan praktis tanpa perlu konfirmasi manual.',
    },
    {
        id: 5,
        q: 'Berapa lama proses transaksi?',
        a: 'Sebagian besar transaksi diproses dalam hitungan detik hingga beberapa menit, tergantung jenis layanan dan kondisi sistem.',
    },
    {
        id: 6,
        q: 'Apakah data transaksi aman di Noxarianet?',
        a: 'Ya. Data transaksi pelanggan dijaga dengan baik dan hanya digunakan untuk keperluan proses transaksi. Privasi pelanggan menjadi prioritas kami.',
    },
    {
        id: 7,
        q: 'Apakah layanan tersedia 24 jam?',
        a: 'Ya. Sistem kami beroperasi secara otomatis sehingga pelanggan dapat bertransaksi kapan saja sesuai ketersediaan layanan.',
    },
    {
        id: 8,
        q: 'Apakah tersedia produk digital lainnya?',
        a: 'Tentu. Selain transfer e-wallet, kami juga menyediakan aplikasi premium, top up game, layanan jasa pembuatan website, serta berbagai produk digital lainnya.',
    },
];

const FAQItem = ({ item, index, isOpen, onToggle }) => (
    <div
        className={`rounded-2xl border overflow-hidden transition-all duration-200 bg-white/95 backdrop-blur-xs ${
            isOpen
                ? 'border-purple-300 shadow-[0_10px_28px_-10px_rgba(124,58,237,0.18)]'
                : 'border-slate-200/90 hover:border-purple-200 shadow-2xs'
        }`}
    >
        <button
            type="button"
            onClick={onToggle}
            className="w-full flex items-center justify-between gap-3 px-4 sm:px-5 py-4 text-left cursor-pointer"
            id={`faq-item-${item.id}`}
            aria-expanded={isOpen}
        >
            <div className="flex items-center gap-3 min-w-0 flex-1">
                <span className={`w-7 h-7 rounded-lg text-[11px] font-black flex items-center justify-center shrink-0 transition-colors ${
                    isOpen
                        ? 'bg-purple-600 text-white'
                        : 'bg-purple-50 text-purple-600 border border-purple-100'
                }`}>
                    {String(index + 1).padStart(2, '0')}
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

const FAQPage = () => {
    const navigate = useNavigate();
    const [openId, setOpenId] = useState(1);
    const [searchQuery, setSearchQuery] = useState('');
    const [settings, setSettings] = useState({});

    useEffect(() => {
        api.get('/settings').then(res => setSettings(res.data || {})).catch(() => {});
    }, []);

    const filteredFaqs = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return ALL_FAQS;
        return ALL_FAQS.filter(
            (item) => item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q)
        );
    }, [searchQuery]);

    const toggle = (id) => setOpenId(prev => (prev === id ? null : id));

    return (
        <div className="min-h-screen text-slate-800 font-sans">
            {/* Sticky Header */}
            <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-purple-100/70 shadow-2xs">
                <div className="max-w-3xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
                    <Link to="/" className="flex items-center gap-1">
                        <img src="/logo.png" alt="Noxarianet" className="w-8 h-8 rounded-lg object-contain" />
                        <span className="text-lg font-bold tracking-tight text-slate-900">
                            Noxaria<span className="text-purple-600">net</span>
                        </span>
                    </Link>
                    <button
                        type="button"
                        onClick={() => navigate(-1)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white hover:bg-purple-50 border border-slate-200 hover:border-purple-200 text-slate-600 hover:text-purple-700 transition-colors text-xs font-bold shadow-2xs cursor-pointer"
                    >
                        <ArrowLeft size={14} /> Kembali
                    </button>
                </div>
            </nav>

            <main className="max-w-3xl mx-auto px-4 sm:px-6 py-7 sm:py-10">
                {/* Header Card + Search */}
                <div className="bg-white/95 border border-purple-100/90 rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-xs mb-6">
                    <div className="flex items-center gap-3.5 mb-4">
                        <div className="w-11 h-11 sm:w-12 sm:h-12 bg-gradient-to-br from-purple-600 to-indigo-600 text-white rounded-2xl flex items-center justify-center shadow-md shadow-purple-500/20 shrink-0">
                            <HelpCircle size={22} />
                        </div>
                        <div>
                            <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-purple-600">
                                Pusat Bantuan
                            </span>
                            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                                Semua Pertanyaan (FAQ)
                            </h1>
                        </div>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-500 mb-4 leading-relaxed">
                        Pertanyaan yang sering diajukan seputar layanan dan transaksi di Noxarianet.
                    </p>

                    <div className="relative">
                        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Cari pertanyaan (misal: QRIS, DANA, 24 jam)..."
                            className="w-full bg-slate-50/80 focus:bg-white border border-slate-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/10 rounded-xl py-2.5 pl-10 pr-4 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none transition-all"
                        />
                    </div>
                </div>

                {/* FAQ List */}
                {filteredFaqs.length === 0 ? (
                    <div className="bg-white/95 border border-slate-200/80 rounded-2xl p-8 text-center text-xs sm:text-sm text-slate-500">
                        Tidak ada pertanyaan yang cocok dengan kata kunci <strong>"{searchQuery}"</strong>.
                    </div>
                ) : (
                    <div className="space-y-2.5">
                        {filteredFaqs.map((item, idx) => (
                            <FAQItem
                                key={item.id}
                                item={item}
                                index={idx}
                                isOpen={openId === item.id}
                                onToggle={() => toggle(item.id)}
                            />
                        ))}
                    </div>
                )}

                {/* CTA */}
                <div className="mt-8 p-5 sm:p-6 rounded-2xl sm:rounded-3xl bg-white/95 border border-purple-100/90 shadow-xs text-center">
                    <h2 className="text-sm sm:text-base font-extrabold text-slate-900 mb-1">
                        Masih butuh bantuan?
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500 mb-4 max-w-md mx-auto">
                        Hubungi kami via WhatsApp atau buat tiket bantuan agar kendala Anda tercatat dan diproses tim CS.
                    </p>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
                        <a
                            href={getWaUrl(settings, 'Halo Admin, saya punya pertanyaan mengenai layanan Noxarianet.')}
                            target="_blank"
                            rel="noreferrer"
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-bold text-xs sm:text-sm px-5 py-3 rounded-xl transition-all shadow-sm shadow-emerald-500/20"
                        >
                            <MessageCircle size={16} />
                            <span>Chat via WhatsApp</span>
                        </a>
                        <Link
                            to="/ticket/new"
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-purple-50 hover:bg-purple-100/80 border border-purple-200/80 text-purple-700 font-bold text-xs sm:text-sm px-5 py-3 rounded-xl transition-colors"
                        >
                            <LifeBuoy size={16} />
                            <span>Buat Tiket Bantuan</span>
                        </Link>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default FAQPage;

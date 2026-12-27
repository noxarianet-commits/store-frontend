import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    ArrowLeft,
    Globe,
    Send,
    CheckCircle2,
    Check,
    Code,
    Layout,
    Monitor,
    Server,
    ShoppingBag,
    Palette,
    Wallet,
    FileText,
} from 'lucide-react';
import { notifySuccess, notifyWarning } from '../utils/notify';
import api from '../api';
import { getWaUrl } from '../utils/waUtils';

const budgetOptions = [
    { value: '100K - 1 Juta', label: 'Rp 100rb - Rp 1 Juta', tag: 'Starter' },
    { value: '1 Juta - 2 Juta', label: 'Rp 1 Juta - Rp 2 Juta', tag: 'Populer' },
    { value: '2 Juta - 5 Juta', label: 'Rp 2 Juta - Rp 5 Juta', tag: 'Profesional' },
    { value: '5 Juta - 10 Juta', label: 'Rp 5 Juta - Rp 10 Juta', tag: 'Enterprise' },
];

const websiteTypes = [
    { value: 'Website Statis', label: 'Website Statis', icon: Layout, desc: 'Halaman informasi ringan' },
    { value: 'Landing Page', label: 'Landing Page', icon: Monitor, desc: 'Halaman promosi & jualan' },
    { value: 'Company Profile', label: 'Company Profile', icon: Globe, desc: 'Profil bisnis profesional' },
    { value: 'Toko Online', label: 'Toko Online', icon: ShoppingBag, desc: 'Katalog & checkout produk' },
    { value: 'Web App', label: 'Web App', icon: Code, desc: 'Aplikasi web interaktif' },
    { value: 'Dashboard Admin', label: 'Dashboard Admin', icon: Server, desc: 'Panel kelola data & laporan' },
    { value: 'Custom / Lainnya', label: 'Custom / Lainnya', icon: Palette, desc: 'Sesuai kebutuhan khusus' },
];

const WebsiteOrderPage = () => {
    const navigate = useNavigate();
    const [budget, setBudget] = useState('');
    const [websiteType, setWebsiteType] = useState('');
    const [description, setDescription] = useState('');
    const [sending, setSending] = useState(false);
    const [settings, setSettings] = useState({});

    useEffect(() => {
        api.get('/settings').then(res => setSettings(res.data || {})).catch(() => {});
    }, []);

    const handleSendWA = () => {
        if (!budget) { notifyWarning('Pilih range budget terlebih dahulu!'); return; }
        if (!websiteType) { notifyWarning('Pilih jenis website terlebih dahulu!'); return; }
        if (!description.trim()) { notifyWarning('Jelaskan kebutuhan website Anda!'); return; }

        setSending(true);

        const message = [
            '🌐 *ORDER JASA PEMBUATAN WEBSITE*',
            '',
            `💰 *Budget:* ${budget}`,
            `🖥️ *Jenis Website:* ${websiteType}`,
            '',
            '📋 *Kebutuhan / Flow Website:*',
            description,
            '',
            'Mohon info lebih lanjut. Terima kasih!',
        ].join('\n');

        window.open(getWaUrl(settings, message), '_blank');

        setSending(false);
        notifySuccess('Pesanan dikirim ke WhatsApp!');
    };

    return (
        <div className="min-h-screen font-sans text-slate-800">
            {/* HEADER */}
            <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-purple-100/60 shadow-2xs">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3.5 flex justify-between items-center">
                    <Link to="/" className="flex items-center gap-1">
                        <img src="/logo.png" alt="Noxarianet" className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg object-contain" />
                        <span className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
                            Noxaria<span className="text-purple-600">net</span>
                        </span>
                    </Link>

                    <button
                        type="button"
                        onClick={() => { window.scrollTo(0, 0); navigate('/'); }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white hover:bg-purple-50 border border-slate-200 hover:border-purple-200 text-slate-600 hover:text-purple-700 transition-colors text-xs font-bold shadow-2xs cursor-pointer"
                    >
                        <ArrowLeft size={14} /> Kembali
                    </button>
                </div>
            </nav>

            <main className="max-w-3xl mx-auto px-4 sm:px-6 py-7 sm:py-10">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6 sm:mb-8"
                >
                    <div className="flex items-center gap-3.5 mb-2.5">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-purple-500/20 shrink-0">
                            <Globe size={22} />
                        </div>
                        <div>
                            <span className="text-[11px] font-extrabold text-purple-600 uppercase tracking-wider">Layanan Jasa</span>
                            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Pembuatan Website</h1>
                        </div>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                        Pilih estimasi budget, jenis website, dan jelaskan kebutuhan Anda. Konsultasi langsung terhubung ke WhatsApp tim kami.
                    </p>
                </motion.div>

                {/* Form */}
                <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.06 }}
                    className="space-y-5"
                >
                    {/* 1. Range Budget (Modern Card Selector) */}
                    <div className="bg-white/95 border border-purple-100/90 rounded-2xl p-4 sm:p-5 shadow-xs">
                        <div className="flex items-center justify-between gap-2 mb-3.5">
                            <div className="flex items-center gap-2">
                                <span className="w-7 h-7 rounded-lg bg-purple-50 border border-purple-100 text-purple-600 flex items-center justify-center shrink-0">
                                    <Wallet size={14} />
                                </span>
                                <label className="text-xs sm:text-sm font-extrabold text-slate-800">
                                    Range Budget
                                </label>
                            </div>
                            {budget && (
                                <span className="text-[11px] font-bold text-purple-700 bg-purple-50 border border-purple-200/80 px-2.5 py-0.5 rounded-full">
                                    {budget}
                                </span>
                            )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {budgetOptions.map((opt) => {
                                const isSelected = budget === opt.value;
                                return (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        onClick={() => setBudget(opt.value)}
                                        className={`group p-3.5 rounded-xl border text-left transition-all flex items-center justify-between gap-3 cursor-pointer active:scale-[0.99] ${
                                            isSelected
                                                ? 'border-purple-600 bg-purple-50/70 ring-1 ring-purple-600/30 shadow-xs'
                                                : 'border-slate-200/90 bg-white hover:border-purple-300 hover:bg-purple-50/20'
                                        }`}
                                    >
                                        <div className="min-w-0">
                                            <span className={`inline-block text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md mb-1 ${
                                                isSelected
                                                    ? 'bg-purple-600 text-white'
                                                    : 'bg-slate-100 text-slate-500 group-hover:bg-purple-100 group-hover:text-purple-700'
                                            }`}>
                                                {opt.tag}
                                            </span>
                                            <p className={`text-xs sm:text-sm font-extrabold tracking-tight ${
                                                isSelected ? 'text-purple-950' : 'text-slate-800'
                                            }`}>
                                                {opt.label}
                                            </p>
                                        </div>

                                        {isSelected ? (
                                            <span className="w-5 h-5 rounded-full bg-purple-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
                                                <Check size={12} strokeWidth={3} />
                                            </span>
                                        ) : (
                                            <span className="w-5 h-5 rounded-full border border-slate-300 group-hover:border-purple-400 shrink-0 transition-colors" />
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* 2. Jenis Website (Modern Icon Card Grid) */}
                    <div className="bg-white/95 border border-purple-100/90 rounded-2xl p-4 sm:p-5 shadow-xs">
                        <div className="flex items-center justify-between gap-2 mb-3.5">
                            <div className="flex items-center gap-2">
                                <span className="w-7 h-7 rounded-lg bg-purple-50 border border-purple-100 text-purple-600 flex items-center justify-center shrink-0">
                                    <Monitor size={14} />
                                </span>
                                <label className="text-xs sm:text-sm font-extrabold text-slate-800">
                                    Jenis Website
                                </label>
                            </div>
                            {websiteType && (
                                <span className="text-[11px] font-bold text-purple-700 bg-purple-50 border border-purple-200/80 px-2.5 py-0.5 rounded-full truncate max-w-[160px]">
                                    {websiteType}
                                </span>
                            )}
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                            {websiteTypes.map((opt, idx) => {
                                const Icon = opt.icon;
                                const isSelected = websiteType === opt.value;
                                const isLastOdd = idx === websiteTypes.length - 1;
                                return (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        onClick={() => setWebsiteType(opt.value)}
                                        className={`group p-3 rounded-xl border text-left transition-all flex flex-col justify-between gap-2 cursor-pointer active:scale-[0.99] ${
                                            isLastOdd ? 'col-span-2 sm:col-span-3' : ''
                                        } ${
                                            isSelected
                                                ? 'border-purple-600 bg-purple-50/70 ring-1 ring-purple-600/30 shadow-xs'
                                                : 'border-slate-200/90 bg-white hover:border-purple-300 hover:bg-purple-50/20'
                                        }`}
                                    >
                                        <div className="flex items-start justify-between gap-2 w-full">
                                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                                                isSelected
                                                    ? 'bg-purple-600 text-white'
                                                    : 'bg-purple-50 text-purple-600 border border-purple-100 group-hover:bg-purple-100'
                                            }`}>
                                                <Icon size={16} />
                                            </div>
                                            {isSelected ? (
                                                <span className="w-4.5 h-4.5 rounded-full bg-purple-600 text-white flex items-center justify-center shrink-0">
                                                    <Check size={10} strokeWidth={3} />
                                                </span>
                                            ) : (
                                                <span className="w-4.5 h-4.5 rounded-full border border-slate-300 group-hover:border-purple-400 shrink-0" />
                                            )}
                                        </div>
                                        <div>
                                            <p className={`text-xs sm:text-[13px] font-extrabold leading-snug ${
                                                isSelected ? 'text-purple-950' : 'text-slate-800'
                                            }`}>
                                                {opt.label}
                                            </p>
                                            <p className="text-[10.5px] text-slate-500 leading-snug mt-0.5">
                                                {opt.desc}
                                            </p>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* 3. Kebutuhan / Flow Website */}
                    <div className="bg-white/95 border border-purple-100/90 rounded-2xl p-4 sm:p-5 shadow-xs">
                        <div className="flex items-center gap-2 mb-3">
                            <span className="w-7 h-7 rounded-lg bg-purple-50 border border-purple-100 text-purple-600 flex items-center justify-center shrink-0">
                                <FileText size={14} />
                            </span>
                            <label className="text-xs sm:text-sm font-extrabold text-slate-800">
                                Kebutuhan / Flow Website
                            </label>
                        </div>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Jelaskan kebutuhan website Anda, contoh:&#10;- Saya butuh landing page untuk bisnis kopi&#10;- Ada halaman home, about, contact&#10;- Desain modern dan responsive&#10;- Integrasi WhatsApp"
                            rows={5}
                            className="w-full bg-slate-50/60 focus:bg-white border border-slate-200 rounded-xl px-4 py-3 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-purple-600 focus:ring-2 focus:ring-purple-600/10 transition-all resize-none"
                        />
                        <p className="text-[11px] text-slate-400 mt-2">
                            Semakin detail penjelasan Anda, semakin akurat estimasi yang kami berikan.
                        </p>
                    </div>

                    {/* Summary Preview */}
                    {(budget || websiteType || description) && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-purple-50/70 border border-purple-200/80 rounded-2xl p-4 sm:p-5"
                        >
                            <p className="text-[11px] font-extrabold text-purple-700 uppercase tracking-wider mb-3">
                                Ringkasan Pesanan
                            </p>
                            <div className="space-y-2 text-xs sm:text-sm">
                                {budget && (
                                    <div className="flex items-center gap-2">
                                        <CheckCircle2 size={14} className="text-purple-600 shrink-0" />
                                        <span className="text-slate-500">Budget:</span>
                                        <span className="text-slate-900 font-bold">{budget}</span>
                                    </div>
                                )}
                                {websiteType && (
                                    <div className="flex items-center gap-2">
                                        <CheckCircle2 size={14} className="text-purple-600 shrink-0" />
                                        <span className="text-slate-500">Jenis:</span>
                                        <span className="text-slate-900 font-bold">{websiteType}</span>
                                    </div>
                                )}
                                {description && (
                                    <div className="flex items-start gap-2">
                                        <CheckCircle2 size={14} className="text-purple-600 shrink-0 mt-0.5" />
                                        <div className="min-w-0">
                                            <span className="text-slate-500">Kebutuhan:</span>
                                            <p className="text-slate-800 text-xs mt-1 whitespace-pre-wrap break-words">{description}</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    )}

                    {/* Send Button */}
                    <button
                        type="button"
                        onClick={handleSendWA}
                        disabled={sending}
                        className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3.5 sm:py-4 rounded-xl transition-all flex items-center justify-center gap-2 text-sm shadow-md shadow-emerald-500/20 active:scale-[0.99] cursor-pointer"
                    >
                        {sending ? (
                            <>Mengirim...</>
                        ) : (
                            <><Send size={16} /> Kirim via WhatsApp</>
                        )}
                    </button>

                    <p className="text-center text-[11px] text-slate-400">
                        Pesanan akan dikirim ke WhatsApp Customer Service Noxarianet.
                    </p>
                </motion.div>
            </main>
        </div>
    );
};

export default WebsiteOrderPage;

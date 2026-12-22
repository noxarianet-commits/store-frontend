import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    AlertTriangle,
    ArrowLeft,
    Bell,
    CheckCircle2,
    Download,
    Eye,
    EyeOff,
    Gamepad2,
    History,
    Home,
    MessageSquare,
    Plus,
    Receipt,
    RefreshCw,
    ShieldCheck,
    ShoppingBag,
    Smartphone,
    User,
    Zap,
} from 'lucide-react';
import api from '../api';

function isHttpUrl(value) {
    if (typeof value !== 'string' || !value.trim()) return false;
    try {
        const url = new URL(value);
        return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
        return false;
    }
}

const INSTALL_STEPS = [
    {
        step: 'Langkah 01',
        title: 'Unduh file APK resmi',
        desc: 'Tekan tombol Unduh APK Resmi di atas, lalu tunggu hingga file .apk selesai terunduh ke penyimpanan HP Android kamu.',
    },
    {
        step: 'Langkah 02',
        title: 'Izinkan pemasangan aplikasi',
        desc: 'Buka file .apk yang sudah diunduh. Jika diminta izin keamanan, aktifkan "Izinkan dari sumber ini" pada browser atau pengelola file.',
    },
    {
        step: 'Langkah 03',
        title: 'Pasang & masuk ke akun',
        desc: 'Ketuk Instal sampai selesai, lalu buka aplikasi dan login memakai email serta password akun Noxarianet kamu.',
    },
];

const DownloadPage = () => {
    const [config, setConfig] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showBalance, setShowBalance] = useState(true);

    const loadConfig = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const res = await api.getMobileConfig();
            setConfig(res.data?.data || null);
        } catch (err) {
            setError(err.response?.data?.error || 'Informasi aplikasi belum bisa dimuat.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let active = true;

        api.getMobileConfig()
            .then((res) => {
                if (!active) return;
                setConfig(res.data?.data || null);
                setError('');
            })
            .catch((err) => {
                if (!active) return;
                setError(err.response?.data?.error || 'Informasi aplikasi belum bisa dimuat.');
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, []);

    const latestVersion = config?.latest_version || (loading ? '…' : '—');
    const minVersion = config?.min_version || '';
    const downloadUrl = isHttpUrl(config?.download_url) ? config.download_url.trim() : '';
    const releaseNotes = typeof config?.release_notes === 'string' ? config.release_notes.trim() : '';

    return (
        <div className="min-h-screen w-full font-sans text-slate-800 bg-grid-pattern overflow-x-hidden">
            {/* Navbar Ringan & Responsif */}
            <nav className="relative z-40 bg-white border-b border-purple-100/80 shadow-2xs">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 sm:py-3.5 flex items-center justify-between gap-3">
                    <Link to="/" className="flex items-center gap-2 min-w-0">
                        <img src="/logo.png" alt="Noxarianet" className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl object-contain shrink-0" />
                        <span className="text-lg sm:text-xl font-black tracking-tight text-slate-900 truncate">
                            Noxaria<span className="text-purple-600">net</span>
                        </span>
                    </Link>
                    <Link
                        to="/"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-purple-700 bg-white border border-slate-200 hover:border-purple-200 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl shadow-2xs transition-colors shrink-0"
                    >
                        <ArrowLeft size={14} />
                        <span>
                            <span className="hidden sm:inline">Kembali ke </span>Toko
                        </span>
                    </Link>
                </div>
            </nav>

            <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10 lg:py-12">
                {/* ═══ HERO SECTION (RESPONSIF MOBILE, TABLET & DESKTOP) ═══ */}
                <section className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-10 items-center">
                    {/* Kolom Kiri: Info & Download Terpadu */}
                    <div className="md:col-span-7 bg-white border border-purple-100/90 p-5 sm:p-8 lg:p-10 rounded-2xl sm:rounded-3xl shadow-[0_12px_36px_-12px_rgba(124,58,237,0.1)]">
                        {/* Label Platform */}
                        <div className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.14em] text-purple-700 bg-purple-50 border border-purple-200/80 rounded-lg px-2.5 py-1 mb-4">
                            <Smartphone size={13} className="text-purple-600 shrink-0" />
                            <span>Aplikasi Android Resmi</span>
                        </div>

                        {/* Heading */}
                        <h1 className="text-2xl sm:text-4xl lg:text-[44px] font-black tracking-tight text-slate-950 leading-[1.12] mb-3.5">
                            Satu aplikasi untuk{' '}
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-700 via-violet-600 to-indigo-600">
                                top up, PPOB, &amp; akun premium.
                            </span>
                        </h1>

                        {/* Description */}
                        <p className="text-xs sm:text-sm lg:text-[15px] text-slate-600 leading-relaxed max-w-xl mb-6">
                            Checkout lebih ringkas langsung dari HP Android, lengkap dengan layanan bayar tagihan
                            pascabayar, pantau saldo akun, dan notifikasi status pesanan secara realtime.
                        </p>

                        {/* Error / Loading / Download Box Terpadu */}
                        {error ? (
                            <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4 mb-5">
                                <p className="text-xs font-bold text-amber-800 flex items-center gap-1.5">
                                    <AlertTriangle size={14} className="shrink-0" /> {error}
                                </p>
                                <button
                                    type="button"
                                    onClick={loadConfig}
                                    disabled={loading}
                                    className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-bold text-amber-900 bg-amber-100 hover:bg-amber-200 border border-amber-300/70 px-3 py-1.5 rounded-xl transition-colors cursor-pointer"
                                >
                                    <RefreshCw size={12} className={loading ? 'animate-spin' : ''} /> Muat Ulang
                                </button>
                            </div>
                        ) : (
                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 mb-4">
                                {downloadUrl ? (
                                    <a
                                        href={downloadUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center justify-center gap-2.5 bg-gradient-to-r from-purple-600 via-violet-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white px-6 py-3.5 rounded-2xl text-sm font-bold shadow-md shadow-purple-500/20 active:scale-[0.99] transition-all"
                                    >
                                        <Download size={17} />
                                        <span>Unduh APK Resmi</span>
                                        <span className="text-[11px] bg-white/20 px-2 py-0.5 rounded-lg font-mono">
                                            v{latestVersion}
                                        </span>
                                    </a>
                                ) : (
                                    <button
                                        type="button"
                                        disabled
                                        className="inline-flex items-center justify-center gap-2 bg-slate-100 text-slate-500 px-6 py-3.5 rounded-2xl text-sm font-bold cursor-not-allowed border border-slate-200"
                                    >
                                        <Download size={17} />
                                        <span>{loading ? 'Memuat tautan…' : 'Tautan belum tersedia'}</span>
                                    </button>
                                )}

                                <Link
                                    to="/cs"
                                    className="inline-flex items-center justify-center gap-2 bg-white hover:bg-purple-50/60 border border-slate-200 hover:border-purple-200 text-slate-700 hover:text-purple-700 px-5 py-3.5 rounded-2xl text-sm font-bold transition-colors"
                                >
                                    Bantuan CS
                                </Link>
                            </div>
                        )}

                        {/* Meta Info Singkat di Bawah Tombol */}
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500 font-medium mb-5">
                            <span className="inline-flex items-center gap-1.5">
                                <ShieldCheck size={13} className="text-emerald-600" /> File APK Resmi &amp; Aman
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <CheckCircle2 size={13} className="text-purple-600" /> Gratis tanpa iklan
                            </span>
                            {minVersion && (
                                <span className="font-mono text-slate-400">Min. v{minVersion}</span>
                            )}
                        </div>

                        {/* Release Notes Ringkas jika ada */}
                        {releaseNotes && (
                            <div className="mb-5 rounded-xl bg-purple-50/60 border border-purple-100 p-3.5">
                                <p className="text-[10px] font-extrabold uppercase tracking-wider text-purple-700 mb-1">
                                    Catatan Rilis v{latestVersion}
                                </p>
                                <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                                    {releaseNotes}
                                </p>
                            </div>
                        )}

                        {/* 3 Highlight Keunggulan Nyata Aplikasi */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-5 border-t border-slate-100">
                            <div className="rounded-xl bg-slate-50/80 border border-slate-100 p-3">
                                <p className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5 mb-0.5">
                                    <Receipt size={13} className="text-purple-600 shrink-0" />
                                    <span>Bayar Tagihan PPOB</span>
                                </p>
                                <p className="text-[11px] text-slate-500 leading-snug">
                                    Cek &amp; bayar tagihan pascabayar langsung dari aplikasi.
                                </p>
                            </div>
                            <div className="rounded-xl bg-slate-50/80 border border-slate-100 p-3">
                                <p className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5 mb-0.5">
                                    <Bell size={13} className="text-amber-500 shrink-0" />
                                    <span>Notifikasi Pesanan</span>
                                </p>
                                <p className="text-[11px] text-slate-500 leading-snug">
                                    Info status transaksi &amp; top up masuk otomatis.
                                </p>
                            </div>
                            <div className="rounded-xl bg-slate-50/80 border border-slate-100 p-3">
                                <p className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5 mb-0.5">
                                    <User size={13} className="text-emerald-600 shrink-0" />
                                    <span>Sinkron Akun Web</span>
                                </p>
                                <p className="text-[11px] text-slate-500 leading-snug">
                                    Saldo &amp; riwayat transaksi sama persis dengan website.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Kolom Kanan: Mockup Android Sleek & Proporsional (9:19) */}
                    <div className="md:col-span-5 relative flex flex-col items-center">
                        {/* Soft Glow di Belakang HP */}
                        <div className="hidden sm:block absolute -inset-3 bg-gradient-to-br from-purple-200/50 via-violet-100/40 to-indigo-200/40 rounded-[2.5rem] blur-2xl pointer-events-none" aria-hidden="true" />

                        {/* Badge Versi Mengambang */}
                        <div className="hidden sm:inline-flex items-center gap-2 bg-white border border-purple-100 px-3.5 py-1.5 rounded-full shadow-md shadow-purple-500/10 text-[11px] font-bold text-purple-900 mb-3 relative z-20 self-center md:self-start md:ml-4">
                            <span className="w-2 h-2 rounded-full bg-emerald-500" />
                            <span>v{latestVersion} • Terverifikasi Aman</span>
                        </div>

                        <div className="relative w-full max-w-[275px] sm:max-w-[295px] lg:max-w-[305px] mx-auto rounded-[2.6rem] p-[5px] bg-slate-950 shadow-[0_24px_55px_-15px_rgba(79,40,150,0.35)] ring-1 ring-slate-800 z-10 select-none">
                            {/* Android Physical Side Buttons */}
                            <div className="absolute -right-[4px] top-24 w-[2.5px] h-10 bg-slate-700 rounded-r-sm" />
                            <div className="absolute -right-[4px] top-36 w-[2.5px] h-7 bg-slate-700 rounded-r-sm" />

                            {/* Phone Screen */}
                            <div className="relative rounded-[2.3rem] overflow-hidden bg-white text-slate-800 flex flex-col text-left">
                                {/* App Header with Android Punch-Hole Camera */}
                                <div className="bg-gradient-to-b from-[#230441] via-[#2d0955] to-[#431282] px-3.5 pt-2.5 pb-3.5 text-white">
                                    {/* Android Punch-Hole */}
                                    <div className="w-3 h-3 bg-slate-950 rounded-full mx-auto mb-2.5 ring-1 ring-white/15 flex items-center justify-center">
                                        <div className="w-1 h-1 rounded-full bg-cyan-400/75" />
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center p-0.5 shadow-sm shrink-0">
                                                <img src="/logo.png" alt="Noxarianet" className="w-4 h-4 object-contain" />
                                            </div>
                                            <span className="text-[11px] font-black tracking-wider text-white">NOXARIANET</span>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <div className="w-6 h-6 rounded-full bg-white/15 flex items-center justify-center">
                                                <MessageSquare size={11} className="text-white" />
                                            </div>
                                            <div className="w-6 h-6 rounded-full bg-white/15 relative flex items-center justify-center">
                                                <Bell size={11} className="text-white" />
                                                <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 bg-pink-500 rounded-full ring-1 ring-purple-900" />
                                            </div>
                                        </div>
                                    </div>

                                    <p className="text-[11px] font-bold mt-2.5 mb-1.5 text-white">Halo, Pelanggan</p>

                                    {/* Saldo Card */}
                                    <div className="bg-[#240748]/95 border border-purple-300/20 rounded-xl p-2.5 shadow-md">
                                        <div className="flex items-center justify-between">
                                            <span className="text-[9.5px] font-medium text-purple-200">Saldo Noxarianet</span>
                                            <div className="bg-white/10 px-2 py-0.5 rounded-full flex items-center gap-1">
                                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                                                <span className="text-[7.5px] font-extrabold tracking-wider text-emerald-300">SALDO AKTIF</span>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 mt-0.5">
                                            <span className="text-base font-extrabold text-white tracking-tight">
                                                {showBalance ? 'Rp 1.000.000' : 'Rp ••••••••'}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => setShowBalance(!showBalance)}
                                                className="text-purple-300 hover:text-white transition-colors cursor-pointer"
                                                aria-label="Sembunyikan atau tampilkan saldo"
                                            >
                                                {showBalance ? <Eye size={12} /> : <EyeOff size={12} />}
                                            </button>
                                        </div>
                                        <p className="text-[7.5px] text-purple-300/70 mt-0.5">Batas saldo Rp 1.000.000</p>
                                        <div className="grid grid-cols-2 gap-1.5 mt-2">
                                            <div className="bg-white text-purple-950 font-extrabold text-[8.5px] py-1.5 rounded-md flex items-center justify-center gap-1 shadow-sm">
                                                <Plus size={10} strokeWidth={3} /> Top up
                                            </div>
                                            <div className="bg-white/10 border border-white/20 text-white font-bold text-[8.5px] py-1.5 rounded-md flex items-center justify-center gap-1">
                                                <History size={10} /> Riwayat
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Body Sections (Proporsional & Lengkap) */}
                                <div className="bg-[#fafafa] p-3 space-y-3">
                                    {/* Kategori Section */}
                                    <div>
                                        <p className="text-[7px] font-extrabold tracking-widest text-slate-400 uppercase">JELAJAHI</p>
                                        <div className="flex items-center justify-between mb-1.5">
                                            <span className="text-[10.5px] font-black text-slate-800">Kategori</span>
                                            <span className="text-[8.5px] font-bold text-purple-700">Semua</span>
                                        </div>
                                        <div className="grid grid-cols-4 gap-1 text-center">
                                            <div className="flex flex-col items-center">
                                                <div className="w-9 h-9 rounded-full bg-[#eef4ff] border border-blue-100 flex items-center justify-center shadow-2xs">
                                                    <svg viewBox="0 0 32 32" className="w-4 h-4" fill="none">
                                                        <path d="M7 6C7 4.89543 7.89543 4 9 4H19L25 10V26C25 27.1046 24.1046 28 23 28H9C7.89543 28 7 27.1046 7 26V6Z" fill="#3B82F6" />
                                                        <path d="M19 4V10H25L19 4Z" fill="#93C5FD" />
                                                        <rect x="5" y="14" width="22" height="9" rx="3" fill="#FBBF24" stroke="#F59E0B" strokeWidth="0.5" />
                                                        <text x="16" y="20.5" textAnchor="middle" fill="#78350F" fontSize="6.5" fontWeight="900" fontFamily="sans-serif" letterSpacing="0.5">APK</text>
                                                    </svg>
                                                </div>
                                                <span className="text-[7.5px] font-bold text-slate-700 leading-tight mt-1">Aplikasi<br />Premium</span>
                                            </div>
                                            <div className="flex flex-col items-center">
                                                <div className="w-9 h-9 rounded-full bg-[#f6f0ff] border border-purple-100 flex items-center justify-center shadow-2xs">
                                                    <svg viewBox="0 0 32 32" className="w-4 h-4" fill="none">
                                                        <rect x="5" y="8" width="22" height="16" rx="4" fill="#8B5CF6" />
                                                        <path d="M5 12H27" stroke="#C4B5FD" strokeWidth="1.5" />
                                                        <rect x="18" y="15" width="6" height="5" rx="1.5" fill="#DDD6FE" />
                                                        <circle cx="21" cy="17.5" r="1" fill="#7C3AED" />
                                                    </svg>
                                                </div>
                                                <span className="text-[7.5px] font-bold text-slate-700 leading-tight mt-1">E-Wallet</span>
                                            </div>
                                            <div className="flex flex-col items-center">
                                                <div className="w-9 h-9 rounded-full bg-[#eef4ff] border border-blue-100 flex items-center justify-center shadow-2xs">
                                                    <Gamepad2 size={16} className="text-blue-500" />
                                                </div>
                                                <span className="text-[7.5px] font-bold text-slate-700 leading-tight mt-1">Game</span>
                                            </div>
                                            <div className="flex flex-col items-center">
                                                <div className="w-9 h-9 rounded-full bg-[#fff8ed] border border-amber-100 flex items-center justify-center shadow-2xs">
                                                    <Zap size={16} className="text-amber-500 fill-amber-500" />
                                                </div>
                                                <span className="text-[7.5px] font-bold text-slate-700 leading-tight mt-1">Token PLN</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Tagihan Section */}
                                    <div>
                                        <p className="text-[7px] font-extrabold tracking-widest text-slate-400 uppercase">BAYAR TAGIHAN</p>
                                        <div className="flex items-center justify-between mb-1">
                                            <span className="text-[10.5px] font-black text-slate-800">Kategori tagihan</span>
                                            <span className="text-[8.5px] font-bold text-purple-700">Semua</span>
                                        </div>
                                        <div className="flex items-center gap-1.5 overflow-hidden">
                                            <div className="inline-flex items-center gap-1 bg-[#e8f7f5] border border-[#a7f3d0] text-[#0d766e] px-2 py-0.5 rounded-full text-[8px] font-extrabold shrink-0">
                                                <Receipt size={10} /> Tagihan &amp; PPOB
                                            </div>
                                            <div className="inline-flex items-center gap-1 bg-white border border-slate-200 text-slate-600 px-2 py-0.5 rounded-full text-[8px] font-bold shrink-0">
                                                <Receipt size={10} /> Pascabayar
                                            </div>
                                        </div>
                                    </div>

                                    {/* Pilihan Cepat Section */}
                                    <div>
                                        <p className="text-[7px] font-extrabold tracking-widest text-slate-400 uppercase">PALING DICARI</p>
                                        <div className="flex items-center justify-between mb-1.5">
                                            <span className="text-[10.5px] font-black text-slate-800">Pilihan cepat</span>
                                            <span className="text-[8.5px] font-bold text-purple-700">Lihat semua</span>
                                        </div>
                                        <div className="grid grid-cols-2 gap-1.5">
                                            <div className="p-1.5 rounded-lg border border-slate-100 bg-white shadow-2xs flex items-center gap-1.5">
                                                <div className="w-6 h-6 rounded-md bg-slate-900 flex items-center justify-center shrink-0">
                                                    <svg viewBox="0 0 32 32" className="w-4 h-4">
                                                        <path d="M8 22C12 22 14 16 16 11C18 6 20 8 24 16" stroke="#00E5FF" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                                                        <path d="M10 22C13 22 15 17 17 13C19 9 21 11 23 16" stroke="#D946EF" strokeWidth="2" strokeLinecap="round" fill="none" />
                                                    </svg>
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="text-[8.5px] font-bold text-slate-800 truncate">Alight Motion</p>
                                                    <p className="text-[7px] text-purple-600 font-semibold">Pro</p>
                                                </div>
                                            </div>

                                            <div className="p-1.5 rounded-lg border border-slate-100 bg-white shadow-2xs flex items-center gap-1.5">
                                                <div className="w-6 h-6 rounded-md bg-gradient-to-tr from-[#00c4cc] to-[#7d2ae8] flex items-center justify-center shrink-0">
                                                    <span className="text-white font-serif italic text-[8px] font-bold">Canva</span>
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="text-[8.5px] font-bold text-slate-800 truncate">Canva Pro</p>
                                                    <p className="text-[7px] text-purple-600 font-semibold">Premium</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Bottom Navigation Bar */}
                                <div className="bg-white border-t border-slate-100 px-3 pt-1.5 pb-1 flex items-center justify-around">
                                    <div className="flex flex-col items-center text-purple-700">
                                        <Home size={13} />
                                        <span className="text-[7px] font-extrabold mt-0.5">Beranda</span>
                                    </div>
                                    <div className="flex flex-col items-center text-slate-400">
                                        <ShoppingBag size={13} />
                                        <span className="text-[7px] font-medium mt-0.5">Katalog</span>
                                    </div>
                                    <div className="flex flex-col items-center text-slate-400">
                                        <Receipt size={13} />
                                        <span className="text-[7px] font-medium mt-0.5">Pesanan</span>
                                    </div>
                                    <div className="flex flex-col items-center text-slate-400">
                                        <User size={13} />
                                        <span className="text-[7px] font-medium mt-0.5">Akun</span>
                                    </div>
                                </div>

                                {/* Android Gesture Navigation Pill */}
                                <div className="bg-white pb-1.5 pt-0.5 flex justify-center">
                                    <div className="w-24 h-1 bg-slate-300 rounded-full" />
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* SECTION: CARA MEMASANG */}
                <section className="mt-10 sm:mt-14">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-4 sm:mb-5">
                        <div>
                            <p className="text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-purple-600 mb-1">
                                Panduan Instalasi Android
                            </p>
                            <h2 className="text-lg sm:text-2xl font-black tracking-tight text-slate-900">
                                Cara memasang aplikasi
                            </h2>
                        </div>
                        <span className="text-[11px] font-semibold text-slate-500 bg-white border border-purple-100 px-3 py-1 rounded-full">
                            Estimasi &lt; 1 menit
                        </span>
                    </div>

                    <div className="bg-white border border-purple-100/90 rounded-2xl sm:rounded-3xl shadow-2xs overflow-hidden grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
                        {INSTALL_STEPS.map((item, index) => (
                            <div
                                key={item.title}
                                className="p-5 sm:p-6 hover:bg-purple-50/25 transition-colors duration-150 flex flex-col justify-between"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2 mb-3">
                                        <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-purple-700 bg-purple-50 border border-purple-200/70 px-2.5 py-0.5 rounded-md">
                                            {item.step}
                                        </span>
                                        <span className="text-xs font-mono font-black text-slate-300">
                                            0{index + 1}
                                        </span>
                                    </div>
                                    <h3 className="text-sm sm:text-base font-extrabold text-slate-900 mb-1.5">
                                        {item.title}
                                    </h3>
                                    <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                                        {item.desc}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* SECTION: BANTUAN & UPDATE */}
                <section className="mt-6 sm:mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                    <div className="bg-white border border-purple-100/90 rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-2xs flex items-start gap-3.5">
                        <div className="w-10 h-10 rounded-xl bg-purple-50 border border-purple-200/70 text-purple-600 flex items-center justify-center shrink-0">
                            <RefreshCw size={18} />
                        </div>
                        <div>
                            <h3 className="text-sm sm:text-base font-extrabold text-slate-900 mb-1">
                                Sudah pasang versi sebelumnya?
                            </h3>
                            <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                                Cukup unduh APK terbaru lalu instal langsung menimpa aplikasi lama—tidak perlu
                                uninstall. Saldo, data akun, dan riwayat transaksi tetap aman.
                            </p>
                        </div>
                    </div>

                    <div className="bg-white border border-purple-100/90 rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-2xs flex items-start gap-3.5">
                        <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200/70 text-emerald-600 flex items-center justify-center shrink-0">
                            <MessageSquare size={18} />
                        </div>
                        <div className="flex-1">
                            <h3 className="text-sm sm:text-base font-extrabold text-slate-900 mb-1">
                                Mengalami kendala instalasi?
                            </h3>
                            <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed mb-3">
                                Jika file gagal dipasang atau muncul error di perangkat kamu, tim CS siap memandu
                                sampai aplikasi bisa dipakai.
                            </p>
                            <Link
                                to="/cs"
                                className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-700 hover:text-purple-800 bg-purple-50 hover:bg-purple-100/80 border border-purple-200/80 px-3.5 py-2 rounded-xl transition-colors"
                            >
                                <span>Hubungi Bantuan CS</span>
                                <span>→</span>
                            </Link>
                        </div>
                    </div>
                </section>
            </main>

            <footer className="border-t border-purple-100/80 bg-white mt-10 sm:mt-14">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
                    <span>© {new Date().getFullYear()} Noxarianet Store. Hak Cipta Dilindungi.</span>
                    <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
                        <Link to="/" className="hover:text-purple-600 transition font-medium">Beranda</Link>
                        <Link to="/faq" className="hover:text-purple-600 transition font-medium">FAQ</Link>
                        <Link to="/privacy" className="hover:text-purple-600 transition font-medium">Kebijakan Privasi</Link>
                        <Link to="/cs" className="hover:text-purple-600 transition font-medium">Bantuan CS</Link>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default DownloadPage;

import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, MessageCircle, LifeBuoy, ChevronRight, BadgeCheck, HelpCircle, ShieldCheck } from 'lucide-react';
import api from '../api';
import { formatWaDisplay, getWaNumber } from '../utils/waUtils';

const CSContactPage = () => {
    const navigate = useNavigate();
    const [settings, setSettings] = useState({});

    useEffect(() => {
        api.get('/settings').then(res => setSettings(res.data || {})).catch(() => {});
    }, []);

    const waNum = getWaNumber(settings);

    const handleBack = () => {
        if (window.history.length > 1) {
            navigate(-1);
        } else {
            navigate('/');
        }
    };

    return (
        <div className="min-h-screen text-slate-800 px-4 py-6 sm:p-6 md:p-12 font-sans">
            <div className="max-w-3xl mx-auto">
                <button
                    type="button"
                    onClick={handleBack}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 hover:text-purple-600 transition-all mb-6 sm:mb-8 text-sm font-medium shadow-sm cursor-pointer"
                >
                    <ArrowLeft size={16} /> Kembali
                </button>

                <div className="flex items-center gap-3.5 mb-8">
                    <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-green-500 bg-white shadow-sm shrink-0">
                        <img src="/logocs.png" alt="CS Support" className="w-full h-full object-cover" />
                    </div>
                    <div className="min-w-0">
                        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">Bantuan CS</h1>
                        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                            Pilih cara menghubungi tim Customer Service Noxarianet Store.
                        </p>
                    </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <a
                        href="https://wa.me/csnoxarianet"
                        target="_blank"
                        rel="noreferrer"
                        className="group bg-white border border-green-200 hover:border-green-400 hover:shadow-lg rounded-3xl p-6 transition-all hover:-translate-y-0.5 flex flex-col justify-between"
                    >
                        <div>
                            <div className="flex items-start justify-between gap-3 mb-4">
                                <div className="w-12 h-12 rounded-2xl bg-green-100 flex items-center justify-center group-hover:bg-green-500 transition-colors shrink-0">
                                    <MessageCircle className="text-green-600 group-hover:text-white transition-colors" size={24} />
                                </div>
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sky-50 border border-sky-200/80 text-sky-700 text-[11px] font-bold">
                                    <BadgeCheck size={14} className="text-sky-500 fill-sky-500/15 shrink-0" />
                                    <span>Terverifikasi WA</span>
                                </span>
                            </div>

                            <div className="flex items-center justify-between gap-2 mb-1.5">
                                <h2 className="font-bold text-slate-900">Chat via WhatsApp</h2>
                                <ChevronRight size={18} className="text-slate-300 group-hover:text-green-500 transition-colors shrink-0" />
                            </div>

                            <div className="inline-flex items-center gap-1.5 mb-2">
                                <span className="text-xs font-bold text-slate-800">Cs Noxarianet Resmi</span>
                                <BadgeCheck size={15} className="fill-sky-500 text-white shrink-0" title="Akun WhatsApp Resmi Terverifikasi" />
                            </div>

                            <p className="text-xs text-slate-500 leading-relaxed">
                                Respons cepat untuk pertanyaan umum &amp; bantuan langsung. Nomor resmi: <span className="font-semibold text-slate-700">{formatWaDisplay(waNum)}</span>.
                            </p>
                        </div>
                    </a>

                    <Link
                        to="/ticket/new"
                        className="group bg-white border border-purple-200 hover:border-purple-400 hover:shadow-lg rounded-3xl p-6 transition-all hover:-translate-y-0.5 flex flex-col justify-between"
                    >
                        <div>
                            <div className="w-12 h-12 rounded-2xl bg-purple-100 flex items-center justify-center mb-4 group-hover:bg-purple-600 transition-colors">
                                <LifeBuoy className="text-purple-600 group-hover:text-white transition-colors" size={24} />
                            </div>
                            <div className="flex items-center justify-between gap-2 mb-1.5">
                                <h2 className="font-bold text-slate-900">Buat Tiket</h2>
                                <ChevronRight size={18} className="text-slate-300 group-hover:text-purple-500 transition-colors shrink-0" />
                            </div>
                            <p className="text-xs text-slate-500 leading-relaxed">
                                Kendala tercatat dan diproses tim CS. Cocok untuk masalah pesanan atau klaim garansi.
                            </p>
                        </div>
                    </Link>
                </div>

                {/* Aksi Cepat: Lihat Tiket, FAQ & Garansi */}
                <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
                    <Link
                        to="/ticket"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white hover:bg-purple-50 border border-slate-200 hover:border-purple-200 text-xs font-semibold text-slate-700 hover:text-purple-700 transition-all shadow-2xs"
                    >
                        <LifeBuoy size={14} className="text-purple-600" />
                        <span>Lihat Tiket Saya</span>
                    </Link>
                    <Link
                        to="/faq"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white hover:bg-purple-50 border border-slate-200 hover:border-purple-200 text-xs font-semibold text-slate-700 hover:text-purple-700 transition-all shadow-2xs"
                    >
                        <HelpCircle size={14} className="text-slate-500" />
                        <span>Cek FAQ</span>
                    </Link>
                    <Link
                        to="/garansi"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-200 text-xs font-semibold text-slate-700 hover:text-emerald-700 transition-all shadow-2xs"
                    >
                        <ShieldCheck size={14} className="text-emerald-600" />
                        <span>Ketentuan Garansi</span>
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default CSContactPage;

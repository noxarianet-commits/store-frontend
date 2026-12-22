import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, MessageCircle, LifeBuoy, ChevronRight, BadgeCheck, AlertTriangle } from 'lucide-react';
import api from '../api';
import { getWaUrl, formatWaDisplay, getWaNumber } from '../utils/waUtils';

const CSContactPage = () => {
    const navigate = useNavigate();
    const [settings, setSettings] = useState({});

    useEffect(() => {
        api.get('/settings').then(res => setSettings(res.data || {})).catch(() => {});
    }, []);

    const waNum = getWaNumber(settings);

    return (
        <div className="min-h-screen text-slate-800 px-4 py-6 sm:p-8 md:p-12 font-sans">
            <div className="max-w-3xl mx-auto">
                <button
                    type="button"
                    onClick={() => navigate(-1)}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 hover:text-purple-600 transition-colors mb-6 sm:mb-8 text-xs sm:text-sm font-bold shadow-2xs cursor-pointer"
                >
                    <ArrowLeft size={15} /> Kembali
                </button>

                {/* Header Bantuan CS (Sejajar & Responsif) */}
                <div className="flex items-center gap-3.5 mb-6 sm:mb-8">
                    <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-2xl overflow-hidden border-2 border-emerald-500 bg-white shadow-xs shrink-0">
                        <img src="/logocs.png" alt="CS Support" className="w-full h-full object-cover" />
                    </div>
                    <div className="min-w-0">
                        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-tight">
                            Bantuan CS
                        </h1>
                        <p className="text-xs sm:text-sm text-slate-500 mt-0.5 leading-snug">
                            Pilih cara menghubungi tim Customer Service Noxarianet Store.
                        </p>
                    </div>
                </div>

                {/* Grid Pilihan Kanal (Horizontal Ringkas di Mobile, 2 Kolom di Desktop) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                    <a
                        href={getWaUrl(settings, 'Halo Cs Noxarianet Resmi, saya butuh bantuan')}
                        target="_blank"
                        rel="noreferrer"
                        className="group bg-white border border-emerald-200 hover:border-emerald-400 hover:shadow-lg rounded-2xl sm:rounded-3xl p-4 sm:p-6 transition-all hover:-translate-y-0.5 flex sm:block items-start gap-3.5"
                    >
                        <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-emerald-100 flex items-center justify-center sm:mb-4 group-hover:bg-emerald-500 transition-colors shrink-0">
                            <MessageCircle className="text-emerald-600 group-hover:text-white transition-colors" size={22} />
                        </div>
                        <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2 mb-1">
                                <h2 className="text-sm sm:text-base font-extrabold text-slate-900">Chat via WhatsApp</h2>
                                <ChevronRight size={17} className="text-slate-300 group-hover:text-emerald-500 transition-colors shrink-0" />
                            </div>
                            <div className="inline-flex items-center gap-1.5 mb-1.5">
                                <span className="text-xs font-bold text-slate-800">Cs Noxarianet Resmi</span>
                                <BadgeCheck size={14} className="fill-sky-500 text-white shrink-0" title="Terverifikasi WhatsApp" />
                            </div>
                            <p className="text-xs text-slate-500 leading-relaxed">
                                Respons cepat untuk pertanyaan umum. Hubungi {formatWaDisplay(waNum)}.
                            </p>
                        </div>
                    </a>

                    <Link
                        to="/ticket/new"
                        className="group bg-white border border-purple-200 hover:border-purple-400 hover:shadow-lg rounded-2xl sm:rounded-3xl p-4 sm:p-6 transition-all hover:-translate-y-0.5 flex sm:block items-start gap-3.5"
                    >
                        <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-purple-100 flex items-center justify-center sm:mb-4 group-hover:bg-purple-600 transition-colors shrink-0">
                            <LifeBuoy className="text-purple-600 group-hover:text-white transition-colors" size={22} />
                        </div>
                        <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2 mb-1">
                                <h2 className="text-sm sm:text-base font-extrabold text-slate-900">Buat Tiket</h2>
                                <ChevronRight size={17} className="text-slate-300 group-hover:text-purple-500 transition-colors shrink-0" />
                            </div>
                            <p className="text-xs text-slate-500 leading-relaxed">
                                Kendala tercatat dan diproses tim CS. Cocok untuk masalah pesanan atau garansi.
                            </p>
                        </div>
                    </Link>
                </div>

                <div className="mt-5 bg-amber-50/90 border border-amber-200/90 rounded-2xl p-4 flex items-start gap-3 text-left shadow-2xs">
                    <div className="w-8 h-8 rounded-xl bg-amber-100 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0 mt-0.5">
                        <AlertTriangle size={17} />
                    </div>
                    <div className="text-xs leading-relaxed text-amber-950">
                        <p className="font-extrabold text-amber-900 mb-0.5">
                            Waspada Penipuan Mengatasnamakan Noxarianet!
                        </p>
                        <p className="text-amber-900/90">
                            CS Noxarianet <strong>tidak pernah meminta PIN, password, atau kode OTP</strong> apa pun.
                            Nomor WhatsApp resmi CS Noxarianet hanya{' '}
                            <span className="font-mono font-extrabold text-slate-900 whitespace-nowrap">
                                {formatWaDisplay(waNum)}
                            </span>
                            .
                        </p>
                    </div>
                </div>

                <div className="mt-6 text-center">
                    <Link
                        to="/ticket"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-700 hover:text-purple-800 bg-white hover:bg-purple-50 border border-purple-200/80 px-4 py-2.5 rounded-xl shadow-2xs transition-colors"
                    >
                        <span>Lihat tiket saya</span>
                        <span>→</span>
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default CSContactPage;

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { X, Loader2, QrCode, CheckCircle2, RefreshCw, Clock, Info, AlertCircle, Wallet, Check } from 'lucide-react';
import api from '../../api';
import { formatRp } from '../../utils/currencyUtils';
import notify from '../../utils/notify';
import { createPoller } from '../../utils/poller';

const PRESET_AMOUNTS = [10000, 25000, 50000, 100000, 250000, 500000];
const EWALLET_LIST = ['DANA', 'GoPay', 'OVO', 'ShopeePay', 'LinkAja', 'M-Banking'];

export default function TopUpModal({ isOpen, onClose, balanceLimit, currentBalance, onSuccess, initialTopup = null }) {
    const [amount, setAmount] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isChecking, setIsChecking] = useState(false);
    const [isCancelling, setIsCancelling] = useState(false);
    const [error, setError] = useState('');
    const [topupData, setTopupData] = useState(null);
    const [isSuccess, setIsSuccess] = useState(false);

    const resetState = useCallback(() => {
        setAmount('');
        setError('');
        setTopupData(null);
        setIsSuccess(false);
        setIsLoading(false);
        setIsChecking(false);
        setIsCancelling(false);
    }, []);

    const handleClose = useCallback(() => {
        // Jangan hapus pending topup di server agar user bisa melihat kembali QRIS-nya
        setError('');
        onClose();
    }, [onClose]);

    // Inisialisasi: jika ada initialTopup atau pending topup di database
    useEffect(() => {
        if (!isOpen) return;

        if (initialTopup) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setTopupData(initialTopup);
            return;
        }

        // Cek apakah ada top-up pending yang aktif
        let isCancelled = false;
        const checkPending = async () => {
            try {
                const res = await api.getPendingTopup();
                if (!isCancelled && res.data?.data) {
                    setTopupData(res.data.data);
                }
            } catch {
                // Ignore
            }
        };
        checkPending();

        return () => { isCancelled = true; };
    }, [isOpen, initialTopup]);

    // Polling status pembayaran. Self-scheduling so a slow request cannot
    // overlap the next tick, and paused while the tab is hidden.
    useEffect(() => {
        const refId = topupData?.topup_id || topupData?.reference_id || topupData?.id;
        if (!isOpen || !refId || isSuccess) return undefined;

        let poller = null;

        const handleError = (err) => {
            if (err?.code === 'ERR_CANCELED' || err?.name === 'CanceledError') return;
            if ([401, 403, 404].includes(err?.response?.status)) {
                poller?.stop();
            }
        };

        poller = createPoller({
            initialDelayMs: 8000,
            maxDurationMs: 35 * 60 * 1000,
            task: async () => {
                const res = await api.getTopupStatus(refId);
                const status = res.data?.status;

                if (status === 'completed' || status === 'success') {
                    setIsSuccess(true);
                    setTimeout(() => {
                        onSuccess();
                        resetState();
                    }, 2000);
                    return false;
                }

                if (status === 'failed' || status === 'cancelled' || status === 'expired') {
                    setError('Top up gagal, dibatalkan, atau kadaluarsa.');
                    setTopupData(null);
                    return false;
                }

                return true;
            },
            onError: handleError,
        });

        const handleVisibility = () => {
            if (document.hidden) poller.pause();
            else poller.resume();
        };

        document.addEventListener('visibilitychange', handleVisibility);
        poller.start();
        if (document.hidden) poller.pause();

        return () => {
            document.removeEventListener('visibilitychange', handleVisibility);
            poller.stop();
        };
    }, [isOpen, topupData, isSuccess, onSuccess, resetState]);

    const handleManualCheck = async () => {
        const refId = topupData?.topup_id || topupData?.reference_id || topupData?.id;
        if (!refId) return;

        setIsChecking(true);
        try {
            const res = await api.getTopupStatus(refId);
            const status = res.data?.status;
            if (status === 'completed' || status === 'success') {
                setIsSuccess(true);
                setTimeout(() => {
                    onSuccess();
                    resetState();
                }, 1800);
            } else if (status === 'failed' || status === 'cancelled' || status === 'expired') {
                setError('Top up gagal, dibatalkan, atau kadaluarsa.');
                setTopupData(null);
            } else {
                notify.info('Pembayaran belum terdeteksi. Silakan coba beberapa saat lagi.');
            }
        } catch {
            notify.error('Gagal memeriksa status pembayaran');
        } finally {
            setIsChecking(false);
        }
    };

    const handleCancelTopup = async () => {
        const refId = topupData?.topup_id || topupData?.reference_id || topupData?.id;
        if (!refId) {
            setTopupData(null);
            return;
        }

        setIsCancelling(true);
        try {
            await api.cancelPendingTopup(refId);
            setTopupData(null);
            setError('');
            notify.info('Top up dibatalkan.');
        } catch (err) {
            notify.error(err.response?.data?.error || 'Gagal membatalkan top up');
        } finally {
            setIsCancelling(false);
        }
    };

    const maxAllowed = balanceLimit - (currentBalance || 0);

    const handleAmountChange = (e) => {
        const val = e.target.value.replace(/\D/g, '');
        setAmount(val);
        setError('');
    };

    const handlePresetClick = (val) => {
        setAmount(val.toString());
        setError('');
    };

    const handleSubmit = async () => {
        const numAmount = parseInt(amount, 10);
        if (!numAmount || numAmount < 10000) {
            setError('Minimal top up adalah Rp 10.000');
            return;
        }
        if (numAmount > maxAllowed) {
            setError(`Maksimal top up adalah ${formatRp(maxAllowed)}`);
            return;
        }

        setIsLoading(true);
        setError('');
        
        try {
            const res = await api.createTopup({ amount: numAmount });
            setTopupData(res.data);
        } catch (err) {
            setError(err.response?.data?.error || 'Gagal membuat top up');
        } finally {
            setIsLoading(false);
        }
    };

    if (!isOpen) return null;

    const qrLink = topupData?.qr_link || topupData?.pg_qr_link;
    const totalPay = topupData?.total || topupData?.pg_total || topupData?.amount;
    const refCode = topupData?.topup_id || topupData?.reference_id || topupData?.id;
    const expiredAt = topupData?.pg_expired_at || topupData?.expired_at;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
            <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={handleClose} />
            
            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                className="bg-white rounded-3xl w-full max-w-md relative z-10 overflow-hidden shadow-2xl my-auto max-h-[92vh] flex flex-col"
            >
                {/* Header */}
                <div className="px-4 py-3 sm:px-5 sm:py-4 border-b border-slate-100 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                            <QrCode className="w-4 h-4" />
                        </div>
                        <h3 className="text-base sm:text-lg font-bold text-slate-800">Top Up Saldo</h3>
                    </div>
                    <button 
                        type="button"
                        onClick={handleClose} 
                        className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-4 sm:p-5 overflow-y-auto flex-1">
                    {isSuccess ? (
                        <div className="text-center py-6 sm:py-8">
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                className="w-16 h-16 sm:w-20 sm:h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4"
                            >
                                <CheckCircle2 className="w-8 h-8 sm:w-10 sm:h-10 text-emerald-600" />
                            </motion.div>
                            <h4 className="text-lg sm:text-xl font-bold text-slate-800 mb-2">Top Up Berhasil!</h4>
                            <p className="text-xs sm:text-sm text-slate-600">Saldo Anda telah ditambahkan secara otomatis.</p>
                        </div>
                    ) : topupData ? (
                        <div className="text-center space-y-4">
                            <div>
                                <p className="text-[11px] text-slate-400 uppercase tracking-wider mb-1 font-semibold">Total Pembayaran</p>
                                <p className="text-2xl sm:text-3xl font-extrabold text-purple-600 font-mono tracking-tight">{formatRp(totalPay)}</p>
                                {refCode && (
                                    <p className="text-[11px] text-slate-400 mt-1">Ref ID: <span className="font-mono text-slate-600 font-semibold">{refCode}</span></p>
                                )}
                            </div>

                            <div className="bg-slate-50 p-3 sm:p-4 rounded-2xl border border-slate-100 inline-block shadow-inner max-w-full">
                                {qrLink ? (
                                    <img src={qrLink} alt="QRIS" className="w-44 h-44 sm:w-52 sm:h-52 mx-auto rounded-xl object-contain shadow-xs bg-white p-1" />
                                ) : (
                                    <div className="w-44 h-44 sm:w-52 sm:h-52 flex items-center justify-center text-slate-400 text-xs">Memuat QRIS...</div>
                                )}
                            </div>

                            {expiredAt && (
                                <div>
                                    <span className="inline-flex items-center gap-1.5 text-[11px] text-amber-700 bg-amber-50 py-1 px-3 rounded-full border border-amber-200/60 font-semibold">
                                        <Clock className="w-3.5 h-3.5 text-amber-600" />
                                        <span>Berlaku hingga: {new Date(expiredAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB</span>
                                    </span>
                                </div>
                            )}

                            <div className="bg-purple-50 text-purple-800 p-3 rounded-xl text-xs flex items-start gap-2.5 text-left font-medium border border-purple-100">
                                <Loader2 className="w-4 h-4 animate-spin text-purple-600 shrink-0 mt-0.5" />
                                <span>
                                    Scan QRIS di atas pakai <strong>DANA, GoPay, OVO, ShopeePay</strong>, atau aplikasi M-Banking kesayangan Anda. Saldo otomatis masuk setelah lunas.
                                </span>
                            </div>

                            <div className="text-[11px] text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-100 leading-relaxed text-left flex items-start gap-2">
                                <Info className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
                                <div>
                                    <strong className="text-slate-700">Info:</strong> Jika Anda tidak sengaja menutup jendela ini, QRIS tetap dapat dilihat kembali kapan saja melalui menu <strong>Saldo & Top Up</strong> atau tombol <strong>Lihat QRIS</strong> di Riwayat Transaksi.
                                </div>
                            </div>

                            <div className="flex flex-col sm:flex-row gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={handleManualCheck}
                                    disabled={isChecking}
                                    className="flex-1 py-3 px-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 disabled:opacity-50 shadow-sm"
                                >
                                    {isChecking ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                                    <span>Cek Pembayaran</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={handleCancelTopup}
                                    disabled={isCancelling}
                                    className="py-3 px-4 bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-red-600 rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50 border border-slate-200/60"
                                >
                                    {isCancelling && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                                    <span>Batalkan Top-Up</span>
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-3.5">
                            {error && (
                                <div className="flex items-start gap-2 p-2.5 bg-red-50 text-red-600 rounded-xl text-xs border border-red-100">
                                    <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                                    <span>{error}</span>
                                </div>
                            )}

                            {/* Info Metode Pembayaran E-Wallet & QRIS (Ringkas) */}
                            <div className="rounded-xl bg-purple-50/70 border border-purple-100 px-3 py-2.5 flex items-start gap-2.5">
                                <Wallet className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
                                <p className="text-[11px] text-slate-600 leading-snug">
                                    <strong className="text-purple-900">Bisa bayar pakai E-Wallet kesayangan Anda:</strong>{' '}
                                    {EWALLET_LIST.join(', ')} via QRIS.
                                </p>
                            </div>

                            <div>
                                <div className="flex items-center justify-between mb-1.5">
                                    <label className="text-xs sm:text-sm font-bold text-slate-800">Pilih Nominal Top Up</label>
                                    <span className="text-[10.5px] font-semibold text-slate-400">Min. Rp 10.000</span>
                                </div>
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 sm:gap-2">
                                    {PRESET_AMOUNTS.map((preset) => {
                                        const isSelected = parseInt(amount, 10) === preset;
                                        const isDisabled = preset > maxAllowed;
                                        return (
                                            <button
                                                key={preset}
                                                type="button"
                                                onClick={() => handlePresetClick(preset)}
                                                disabled={isDisabled}
                                                className={`px-3 py-2 sm:py-2.5 rounded-xl border flex items-center justify-between gap-1.5 transition-all cursor-pointer ${
                                                    isSelected
                                                        ? 'border-purple-600 bg-purple-50/80 ring-1 ring-purple-600/30 shadow-2xs'
                                                        : isDisabled
                                                            ? 'border-slate-100 bg-slate-50 text-slate-400 cursor-not-allowed opacity-50'
                                                            : 'border-slate-200 bg-white hover:border-purple-300 hover:bg-purple-50/30'
                                                }`}
                                            >
                                                <span className={`text-xs sm:text-[13px] font-extrabold font-mono tracking-tight ${isSelected ? 'text-purple-800' : 'text-slate-900'}`}>
                                                    {formatRp(preset)}
                                                </span>
                                                {isSelected && (
                                                    <span className="w-4 h-4 rounded-full bg-purple-600 text-white flex items-center justify-center shrink-0">
                                                        <Check size={10} strokeWidth={3} />
                                                    </span>
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            <div>
                                <label className="text-xs sm:text-sm font-bold text-slate-800 block mb-1.5">Atau Masukkan Nominal Lain</label>
                                <div className="relative">
                                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 font-bold text-xs sm:text-sm">Rp</span>
                                    <input
                                        type="text"
                                        value={amount ? parseInt(amount, 10).toLocaleString('id-ID') : ''}
                                        onChange={handleAmountChange}
                                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50/60 focus:bg-white border border-slate-200 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-500/10 outline-none text-sm sm:text-base font-extrabold font-mono text-slate-900 transition-colors"
                                        placeholder="10.000"
                                    />
                                </div>
                                <p className="text-[11px] text-slate-500 mt-1">
                                    Maksimal top up saat ini: <span className="font-bold text-slate-700">{formatRp(maxAllowed)}</span>
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={handleSubmit}
                                disabled={isLoading || !amount}
                                className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 active:scale-[0.99] text-white py-3 rounded-xl font-bold text-xs sm:text-sm transition-all shadow-md shadow-purple-600/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
                            >
                                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <QrCode className="w-4 h-4" />}
                                <span>Lanjutkan Bayar via QRIS / E-Wallet</span>
                            </button>
                        </div>
                    )}
                </div>
            </motion.div>
        </div>
    );
}

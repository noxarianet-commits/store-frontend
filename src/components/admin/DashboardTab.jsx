import { useState, useEffect, useCallback } from 'react';
import {
    BarChart3,
    CheckCircle2,
    Clock,
    XCircle,
    Copy,
    Check,
    RefreshCw,
    TrendingUp,
    TrendingDown,
} from 'lucide-react';
import api from '../../api';
import SmoothAreaChart from '../ui/SmoothAreaChart';
import { formatRp } from '../../utils/currencyUtils';

const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

const wibDateKey = (offsetDays = 0) =>
    new Date(Date.now() + WIB_OFFSET_MS + offsetDays * DAY_MS).toISOString().slice(0, 10);

const formatShortWibDate = (dateStr) => {
    const d = new Date(`${dateStr}T00:00:00Z`);
    if (Number.isNaN(d.getTime())) return dateStr;
    return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
        timeZone: 'UTC',
    }).format(d);
};

const VENDOR_BADGE = {
    sekalipay: { label: 'Sekalipay', cls: 'bg-purple-50 text-purple-700 border-purple-200' },
    okeconnect: { label: 'OkeConnect', cls: 'bg-sky-50 text-sky-700 border-sky-200' },
};

const DashboardTab = ({ orders = [] }) => {
    const [period, setPeriod] = useState('7d');
    const [copiedKey, setCopiedKey] = useState(null);
    const [todayReport, setTodayReport] = useState(null);
    const [reportHistory, setReportHistory] = useState([]);
    const [liveRecentOrders, setLiveRecentOrders] = useState([]);
    const [refreshing, setRefreshing] = useState(false);

    const handleCopy = (value, key) => {
        if (!value) return;
        navigator.clipboard.writeText(String(value));
        setCopiedKey(key);
        setTimeout(() => setCopiedKey(null), 1800);
    };

    const fetchRealtimeDashboard = useCallback(async ({ silent = false } = {}) => {
        if (!silent) setRefreshing(true);
        const today = wibDateKey(0);
        try {
            const [todayRes, historyRes, recentRes] = await Promise.allSettled([
                api.generateDailyReport(today),
                api.getDailyReportHistory(30),
                api.get('/orders', { params: { page: 1, limit: 8 } }),
            ]);

            if (todayRes.status === 'fulfilled') {
                setTodayReport(todayRes.value?.data?.data || null);
            }
            if (historyRes.status === 'fulfilled' && Array.isArray(historyRes.value?.data?.data)) {
                setReportHistory(historyRes.value.data.data);
            }
            if (recentRes.status === 'fulfilled') {
                const list = Array.isArray(recentRes.value?.data)
                    ? recentRes.value.data
                    : (recentRes.value?.data?.orders || []);
                setLiveRecentOrders(list.slice(0, 8));
            }
        } catch (err) {
            console.error('Gagal memuat data dashboard real-time:', err);
        } finally {
            if (!silent) setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchRealtimeDashboard();

        const intervalId = setInterval(() => {
            if (!document.hidden) fetchRealtimeDashboard({ silent: true });
        }, 30000);

        const handleVisibility = () => {
            if (!document.hidden) fetchRealtimeDashboard({ silent: true });
        };
        document.addEventListener('visibilitychange', handleVisibility);

        return () => {
            clearInterval(intervalId);
            document.removeEventListener('visibilitychange', handleVisibility);
        };
    }, [fetchRealtimeDashboard]);

    const getStats = () => {
        // Bangun peta omzet dari Laporan Harian (WIB) agar 100% sama dengan tab Laporan Harian
        const reportMap = new Map();
        (reportHistory || []).forEach((r) => {
            if (r?.report_date) {
                reportMap.set(r.report_date, Number(r.revenue ?? r.total_revenue) || 0);
            }
        });
        if (todayReport?.report_date) {
            reportMap.set(todayReport.report_date, Number(todayReport.revenue ?? todayReport.total_revenue) || 0);
        }

        const days = period === '30d' ? 30 : 7;
        const chartData = [...Array(days)].map((_, i) => {
            const dateKey = wibDateKey(-(days - 1 - i));
            return {
                date: formatShortWibDate(dateKey),
                value: reportMap.get(dateKey) || 0,
            };
        });

        const todayRevenue = reportMap.get(wibDateKey(0)) || 0;
        const yesterdayRevenue = reportMap.get(wibDateKey(-1)) || 0;
        const periodTotalRevenue = chartData.reduce((sum, d) => sum + (Number(d.value) || 0), 0);
        const diffRevenue = todayRevenue - yesterdayRevenue;
        const diffPercent = yesterdayRevenue > 0
            ? Math.round((diffRevenue / yesterdayRevenue) * 100)
            : (todayRevenue > 0 ? 100 : 0);

        // Pesanan terkini diambil dari /orders terbaru; fallback ke props orders jika belum termuat
        const fallbackRecent = [...(orders || [])]
            .sort((a, b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0))
            .slice(0, 8);
        const recentOrders = liveRecentOrders.length > 0 ? liveRecentOrders : fallbackRecent;

        return {
            chartData,
            recentOrders,
            todayRevenue,
            yesterdayRevenue,
            periodTotalRevenue,
            diffRevenue,
            diffPercent,
        };
    };

    const {
        chartData,
        recentOrders,
        todayRevenue,
        yesterdayRevenue,
        periodTotalRevenue,
        diffRevenue,
        diffPercent,
    } = getStats();

    const getStatusBadge = (status) => {
        const s = (status || '').toUpperCase();
        switch (s) {
            case 'COMPLETED':
                return (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <CheckCircle2 size={10} className="text-emerald-600" /> Selesai
                    </span>
                );
            case 'PROCESSING':
            case 'PROCESSING_LOCK':
                return (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                        <Clock size={10} className="text-blue-600 animate-pulse" /> Diproses
                    </span>
                );
            case 'PENDING':
                return (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                        <Clock size={10} className="text-amber-600" /> Menunggu
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                        <XCircle size={10} className="text-rose-600" /> Batal/Gagal
                    </span>
                );
        }
    };

    const renderVendorCell = (ord) => {
        const rawVendor = String(ord.vendor || '').trim();
        const key = rawVendor.toLowerCase();
        const cfg = VENDOR_BADGE[key];
        const vendorLabel = cfg?.label || (rawVendor ? rawVendor : 'Manual');
        const vendorCls = cfg?.cls || 'bg-slate-100 text-slate-700 border-slate-200';
        const vendorId = ord.vendor_invoice || ord.vendor_ref || ord.provider_order_id || '';
        const copyToken = `vendor-id-${ord.id}`;

        return (
            <div className="space-y-1">
                {vendorId ? (
                    <div className="flex items-center gap-1.5 font-mono text-[11px]">
                        <span className="font-semibold text-slate-800 max-w-[160px] truncate" title={String(vendorId)}>
                            {vendorId}
                        </span>
                        <button
                            type="button"
                            onClick={() => handleCopy(vendorId, copyToken)}
                            className="p-1 rounded-md text-slate-400 hover:text-purple-600 hover:bg-purple-50 transition-colors cursor-pointer shrink-0"
                            title={`Salin ID Vendor (${vendorId})`}
                        >
                            {copiedKey === copyToken ? (
                                <Check size={12} className="text-emerald-600" />
                            ) : (
                                <Copy size={12} />
                            )}
                        </button>
                    </div>
                ) : (
                    <span className="text-[11px] text-slate-400 font-mono">—</span>
                )}
                <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-bold border ${vendorCls}`}>
                    {vendorLabel}
                </span>
            </div>
        );
    };

    return (
        <div className="space-y-5">
            {/* Grafik Pendapatan (Sinkron dengan Laporan Harian WIB) */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-xs">
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                            Grafik Omzet Laporan Harian (WIB)
                        </h3>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                            {period === '30d' ? 'Data sinkron 30 hari terakhir (transaksi selesai)' : 'Data sinkron 7 hari terakhir (transaksi selesai)'}
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => fetchRealtimeDashboard()}
                            disabled={refreshing}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 text-[11px] font-bold transition-colors cursor-pointer"
                            title="Segarkan data real-time"
                        >
                            <RefreshCw size={12} className={refreshing ? 'animate-spin text-purple-600' : ''} />
                            <span className="hidden sm:inline">Segarkan</span>
                        </button>
                        <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                            <BarChart3 size={18} />
                        </div>
                    </div>
                </div>
                {/* Ringkasan Perbandingan Omzet Hari Ini vs Kemarin */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4 p-3.5 rounded-xl bg-slate-50/80 border border-slate-100">
                    <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Omzet Hari Ini (WIB)
                        </p>
                        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                            <span className="text-base sm:text-lg font-black text-slate-900 font-mono">
                                {formatRp(todayRevenue)}
                            </span>
                            <span className={`inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${
                                diffRevenue > 0
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : diffRevenue < 0
                                        ? 'bg-rose-50 text-rose-700 border-rose-200'
                                        : 'bg-slate-100 text-slate-600 border-slate-200'
                            }`}>
                                {diffRevenue > 0 ? (
                                    <TrendingUp size={10} />
                                ) : diffRevenue < 0 ? (
                                    <TrendingDown size={10} />
                                ) : null}
                                {diffRevenue > 0 ? `+${diffPercent}%` : `${diffPercent}%`} vs kemarin
                            </span>
                        </div>
                    </div>

                    <div className="sm:border-l sm:border-slate-200/80 sm:pl-4">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Omzet Kemarin
                        </p>
                        <p className="text-sm sm:text-base font-extrabold text-slate-700 font-mono mt-0.5">
                            {formatRp(yesterdayRevenue)}
                        </p>
                        <p className="text-[10.5px] text-slate-500">
                            Selisih:{' '}
                            <span className={`font-bold font-mono ${diffRevenue >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                                {diffRevenue >= 0 ? '+' : '-'}{formatRp(Math.abs(diffRevenue))}
                            </span>
                        </p>
                    </div>

                    <div className="sm:border-l sm:border-slate-200/80 sm:pl-4">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Total {period === '30d' ? '30 Hari' : '7 Hari'} Terakhir
                        </p>
                        <p className="text-sm sm:text-base font-extrabold text-purple-700 font-mono mt-0.5">
                            {formatRp(periodTotalRevenue)}
                        </p>
                        <p className="text-[10.5px] text-slate-500">Akumulasi omzet laporan harian</p>
                    </div>
                </div>

                <SmoothAreaChart data={chartData} period={period} onPeriodChange={setPeriod} />
            </div>

            {/* Pesanan Terkini Real-Time + Vendor */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-xs">
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                            Pesanan Terkini
                        </h3>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                            Transaksi terbaru yang baru masuk secara real-time beserta vendornya
                        </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        Real-Time
                    </span>
                </div>

                {recentOrders.length === 0 ? (
                    <div className="text-center py-8 text-slate-400 text-xs">
                        Belum ada pesanan terbaru tercatat.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-slate-100 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                                    <th className="py-2.5 px-3">ID Pesanan</th>
                                    <th className="py-2.5 px-3">Produk / Layanan</th>
                                    <th className="py-2.5 px-3">ID Vendor</th>
                                    <th className="py-2.5 px-3">Nominal</th>
                                    <th className="py-2.5 px-3">Waktu</th>
                                    <th className="py-2.5 px-3 text-right">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                                {recentOrders.map((ord) => (
                                    <tr key={ord.id} className="hover:bg-slate-50/70 transition-colors">
                                        <td className="py-3 px-3">
                                            <div className="flex items-center gap-1.5 font-mono text-[11px]">
                                                <span className="font-semibold text-slate-800">{ord.id}</span>
                                                <button
                                                    type="button"
                                                    onClick={() => handleCopy(ord.id, `id-${ord.id}`)}
                                                    className="p-1 rounded-md text-slate-400 hover:text-purple-600 hover:bg-purple-50 transition-colors cursor-pointer"
                                                    title="Salin ID Pesanan"
                                                >
                                                    {copiedKey === `id-${ord.id}` ? (
                                                        <Check size={12} className="text-emerald-600" />
                                                    ) : (
                                                        <Copy size={12} />
                                                    )}
                                                </button>
                                            </div>
                                        </td>
                                        <td className="py-3 px-3">
                                            <div className="font-bold text-slate-900 leading-snug">
                                                {ord.product || ord.product_name || 'Produk'}
                                            </div>
                                            {ord.variant && (
                                                <div className="text-[10px] text-slate-500">{ord.variant}</div>
                                            )}
                                        </td>
                                        <td className="py-3 px-3 whitespace-nowrap">
                                            {renderVendorCell(ord)}
                                        </td>
                                        <td className="py-3 px-3 font-mono font-bold text-slate-900 whitespace-nowrap">
                                            {formatRp(ord.price || 0)}
                                        </td>
                                        <td className="py-3 px-3 text-[11px] text-slate-500 whitespace-nowrap">
                                            {ord.timestamp
                                                ? new Date(ord.timestamp).toLocaleDateString('id-ID', {
                                                    day: 'numeric',
                                                    month: 'short',
                                                    hour: '2-digit',
                                                    minute: '2-digit',
                                                })
                                                : '-'}
                                        </td>
                                        <td className="py-3 px-3 text-right whitespace-nowrap">
                                            {getStatusBadge(ord.status)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DashboardTab;

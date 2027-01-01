import { useMemo, useState } from 'react';
import { Search, Loader2, Package, CheckCircle2, DollarSign, Zap,
    ChevronDown, Eye, EyeOff, StickyNote, SlidersHorizontal } from 'lucide-react';
import ChannelToggle from './ChannelToggle';
import MarkupTiersCard from './MarkupTiersCard';
import api from '../../api';
import { notifyError, notifySuccess, notifyWarning, confirmAction } from '../../utils/notify';

function nominalOf(variant) {
    const fromMeta = Number(variant?.provider_meta?.nominal_value) || 0;
    if (fromMeta > 0) return fromMeta;
    const digits = String(variant?.name || '').replace(/\D/g, '');
    return digits ? parseInt(digits, 10) || 0 : 0;
}

function groupByNominal(variants = []) {
    const groups = new Map();
    for (const variant of variants) {
        const nominal = nominalOf(variant);
        const key = nominal > 0 ? `n:${nominal}` : `name:${String(variant.name || '').toLowerCase()}`;
        if (!groups.has(key)) groups.set(key, { key, nominal, variants: [] });
        groups.get(key).variants.push(variant);
    }
    return [...groups.values()]
        .map(g => ({ ...g, variants: [...g.variants].sort((a, b) => (a.sell_price || 0) - (b.sell_price || 0)) }))
        .sort((a, b) => (a.nominal - b.nominal) || a.key.localeCompare(b.key));
}

// SKU yang sedang "menang" di nominal ini: termurah di antara yang tampil &
// aktif. Kalau tidak ada yang tampil, kembalikan termurah yang aktif supaya
// toggle mata di header nominal tetap punya target yang masuk akal.
function displayWinnerOf(variants = []) {
    const visibleActive = variants.filter(v => !v.is_hidden && v.is_active !== false);
    const active = variants.filter(v => v.is_active !== false);
    const pool = visibleActive.length > 0 ? visibleActive : (active.length > 0 ? active : variants);
    return [...pool].sort((a, b) => (a.sell_price || 0) - (b.sell_price || 0))[0] || null;
}

function cheapestOf(variants = []) {
    const active = variants.filter(v => v.is_active !== false);
    const pool = active.length > 0 ? active : variants;
    return [...pool].sort((a, b) => (a.sell_price || 0) - (b.sell_price || 0))[0] || null;
}

const MeloTab = ({
    meloProducts,
    meloBalance, meloSync, meloLoading,
    meloSearch, setMeloSearch,
    handleSync, handleMarkupUpdate, handleToggleProduct,
    handleSetChannels,
    syncInProgress, onReloadProducts,
    expandedProduct, setExpandedProduct,
    handleToggleVariantHidden, onEditVariantNote
}) => {
    const [expandedNominals, setExpandedNominals] = useState({});
    const [rangeTargetProductId, setRangeTargetProductId] = useState('all');
    const [rangeMin, setRangeMin] = useState('1000');
    const [rangeMax, setRangeMax] = useState('300000');
    const [rangeProgress, setRangeProgress] = useState(null);

    const rangeStats = useMemo(() => {
        const minVal = Math.max(0, Number(rangeMin) || 0);
        const maxRaw = String(rangeMax || '').trim();
        const maxVal = maxRaw === '' ? Infinity : Number(maxRaw);
        const validRange = Number.isFinite(minVal) && (maxVal === Infinity || (Number.isFinite(maxVal) && maxVal >= minVal));

        const targetProducts = rangeTargetProductId === 'all'
            ? (meloProducts || [])
            : (meloProducts || []).filter((p) => String(p.id) === String(rangeTargetProductId));

        const toHideOutside = [];
        const toShowInside = [];
        let insideCount = 0;
        let outsideCount = 0;

        if (validRange) {
            for (const prod of targetProducts) {
                for (const v of prod.variants || []) {
                    const nom = nominalOf(v) || Number(v.base_price || 0);
                    const isInside = nom >= minVal && nom <= maxVal;
                    if (isInside) {
                        insideCount++;
                        if (v.is_hidden) toShowInside.push(v);
                    } else {
                        outsideCount++;
                        if (!v.is_hidden) toHideOutside.push(v);
                    }
                }
            }
        }

        return {
            validRange,
            minVal,
            maxVal,
            insideCount,
            outsideCount,
            toHideOutside,
            toShowInside,
        };
    }, [meloProducts, rangeTargetProductId, rangeMin, rangeMax]);

    const applyBulkVisibilityRange = async (mode) => {
        if (!rangeStats.validRange) {
            return notifyWarning('Range nominal tidak valid. Pastikan "Sampai Maksimal" >= "Dari Nominal".');
        }

        const targets = mode === 'hide_outside'
            ? rangeStats.toHideOutside
            : [...rangeStats.toHideOutside, ...rangeStats.toShowInside];

        if (targets.length === 0) {
            return notifySuccess('Semua SKU sudah sesuai batas nominal tersebut.');
        }

        const maxLabel = rangeStats.maxVal === Infinity ? '∞' : `Rp ${rangeStats.maxVal.toLocaleString('id-ID')}`;
        const confirmed = await confirmAction({
            title: mode === 'hide_outside' ? 'Sembunyikan SKU di luar batas?' : 'Terapkan batas tampil nominal?',
            text: mode === 'hide_outside'
                ? `${targets.length} SKU di luar range Rp ${rangeStats.minVal.toLocaleString('id-ID')} – ${maxLabel} akan disembunyikan.`
                : `${rangeStats.toHideOutside.length} SKU di luar batas akan disembunyikan dan ${rangeStats.toShowInside.length} SKU di dalam batas akan ditampilkan.`,
            confirmText: 'Ya, Proses',
        });
        if (!confirmed) return;

        setRangeProgress({ done: 0, total: targets.length });
        let successCount = 0;
        let failCount = 0;

        try {
            const CHUNK_SIZE = 5;
            for (let i = 0; i < targets.length; i += CHUNK_SIZE) {
                const chunk = targets.slice(i, i + CHUNK_SIZE);
                const results = await Promise.allSettled(
                    chunk.map((v) => api.toggleVariantHidden(v.id || v.db_id))
                );
                for (const r of results) {
                    if (r.status === 'fulfilled') successCount++;
                    else failCount++;
                }
                setRangeProgress({ done: Math.min(targets.length, i + chunk.length), total: targets.length });
            }
            await onReloadProducts?.();
            if (failCount === 0) {
                notifySuccess(`Berhasil memperbarui ${successCount} SKU sesuai batas nominal.`);
            } else {
                notifySuccess(`${successCount} SKU diperbarui (${failCount} gagal).`);
            }
        } catch (err) {
            notifyError(err.response?.data?.error || 'Gagal menerapkan batas nominal');
        } finally {
            setRangeProgress(null);
        }
    };

    const filtered = (meloProducts || []).filter(p =>
        p.name?.toLowerCase().includes((meloSearch || '').toLowerCase()) ||
        p.category?.toLowerCase().includes((meloSearch || '').toLowerCase()) ||
        p.brand?.toLowerCase().includes((meloSearch || '').toLowerCase())
    );

    const grouped = {};
    filtered.forEach(p => {
        const cat = p.category || 'Lainnya';
        if (!grouped[cat]) grouped[cat] = [];
        grouped[cat].push(p);
    });

    const totalVariants = (meloProducts || []).reduce((sum, p) => sum + (p.variants || []).length, 0);
    const isSandbox = Boolean(meloBalance?.is_sandbox_mode ?? meloBalance?.data?.is_sandbox_mode);
    const balanceValue = meloBalance?.balance ?? meloBalance?.data?.balance ?? 0;

    const toggleNominal = (keyName) => {
        setExpandedNominals(prev => ({ ...prev, [keyName]: !prev[keyName] }));
    };

    return (
        <div className="space-y-5">
            {/* Sync Status & Balance Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs">
                    <div className="flex items-center justify-between mb-2">
                        <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Saldo Melo</p>
                        <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
                            <DollarSign size={16} />
                        </div>
                    </div>
                    <h4 className="text-xl font-bold text-slate-900 font-mono">
                        {meloBalance ? `Rp ${Number(balanceValue).toLocaleString('id-ID')}` : '—'}
                    </h4>
                    {isSandbox && (
                        <span className="inline-block mt-1.5 text-[9px] bg-amber-50 text-amber-700 border border-amber-200 px-1.5 py-0.5 rounded uppercase font-bold">
                            Mode Sandbox
                        </span>
                    )}
                </div>
                <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs">
                    <div className="flex items-center justify-between mb-2">
                        <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Produk E-Wallet</p>
                        <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
                            <Package size={16} />
                        </div>
                    </div>
                    <h4 className="text-xl font-bold text-slate-900 font-mono">{(meloProducts || []).length}</h4>
                    <p className="text-[11px] text-slate-500 mt-1 font-medium">
                        {totalVariants.toLocaleString('id-ID')} SKU dari semua brand
                    </p>
                </div>
                <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs">
                    <div className="flex items-center justify-between mb-2">
                        <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Sync Terakhir</p>
                        <div className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center border border-sky-100">
                            <CheckCircle2 size={16} />
                        </div>
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 truncate">
                        {meloSync?.synced_at ? new Date(meloSync.synced_at).toLocaleString('id-ID') : 'Belum pernah sync'}
                    </h4>
                    {meloSync?.type && (
                        <p className="text-[10px] text-slate-500 mt-1 font-medium">Tipe: {meloSync.type} • {meloSync.productCount || 0} produk</p>
                    )}
                </div>
            </div>

            {/* Sync Actions */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                        <h3 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                            <Zap size={18} className="text-amber-500" />
                            Sinkronisasi Produk Melo
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Menarik katalog E-Wallet reguler Melo H2H per brand. Satu nominal bisa punya beberapa SKU route — yang termurah tampil ke customer.
                        </p>
                    </div>
                    <button
                        onClick={() => handleSync('full')}
                        disabled={syncInProgress}
                        className="text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-xs transition-all disabled:opacity-50 flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700"
                    >
                        {syncInProgress ? <Loader2 size={14} className="animate-spin" /> : <Zap size={14} />}
                        Full Sync Melo
                    </button>
                </div>
            </div>

            {/* Markup by range */}
            <MarkupTiersCard
                vendor="melo"
                title="Markup per Range Harga Dasar — Melo"
                description="Range dibandingkan ke harga dasar. Berlaku ke semua SKU route (termasuk yang hidden). Varian di luar semua range tidak diubah."
                onApplied={onReloadProducts}
            />

            {/* Batas Nominal Tampil Massal (Contoh: Max 300rb agar tidak klik 1 per 1 sampai 5jt) */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                            <SlidersHorizontal size={16} className="text-purple-600" />
                            Batas Nominal Tampil (Massal)
                        </h3>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                            Sembunyikan semua nominal di luar batas (misal di atas Rp 300.000) sekaligus tanpa perlu klik satu per satu.
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                            Target Produk
                        </label>
                        <select
                            value={rangeTargetProductId}
                            onChange={(e) => setRangeTargetProductId(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:border-purple-500"
                        >
                            <option value="all">Semua Produk Melo ({(meloProducts || []).length})</option>
                            {(meloProducts || []).map((p) => (
                                <option key={p.id} value={p.id}>{p.name}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                            Tampilkan Dari (Rp)
                        </label>
                        <input
                            type="number"
                            min="0"
                            value={rangeMin}
                            onChange={(e) => setRangeMin(e.target.value)}
                            placeholder="1000"
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:border-purple-500"
                        />
                    </div>
                    <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                            Sampai Maksimal (Rp)
                        </label>
                        <input
                            type="number"
                            min="0"
                            value={rangeMax}
                            onChange={(e) => setRangeMax(e.target.value)}
                            placeholder="300000"
                            className="w-full bg-slate-50 border border-purple-200 rounded-xl px-3 py-2 text-xs font-bold text-purple-700 focus:outline-none focus:border-purple-500"
                        />
                    </div>
                </div>

                <div className="bg-slate-50 border border-slate-200/70 rounded-xl px-3.5 py-2.5 text-[11px] text-slate-600 flex flex-wrap items-center justify-between gap-2">
                    <span>
                        Dalam batas: <strong className="text-emerald-700">{rangeStats.insideCount} SKU</strong> · Di luar batas: <strong className="text-rose-600">{rangeStats.outsideCount} SKU</strong>
                    </span>
                    <span className="text-slate-500">
                        Perlu disembunyikan: <strong>{rangeStats.toHideOutside.length}</strong> · Perlu ditampilkan: <strong>{rangeStats.toShowInside.length}</strong>
                    </span>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                    <button
                        type="button"
                        disabled={Boolean(rangeProgress) || rangeStats.toHideOutside.length === 0}
                        onClick={() => applyBulkVisibilityRange('hide_outside')}
                        className="flex-1 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                        {rangeProgress ? <Loader2 size={14} className="animate-spin" /> : <EyeOff size={14} />}
                        <span>
                            {rangeProgress
                                ? `Memproses ${rangeProgress.done}/${rangeProgress.total} SKU...`
                                : `Sembunyikan di Luar Batas (${rangeStats.toHideOutside.length} SKU)`}
                        </span>
                    </button>
                    <button
                        type="button"
                        disabled={Boolean(rangeProgress) || (rangeStats.toHideOutside.length + rangeStats.toShowInside.length === 0)}
                        onClick={() => applyBulkVisibilityRange('sync_both')}
                        className="flex-1 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white text-xs font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                        {rangeProgress ? <Loader2 size={14} className="animate-spin" /> : <Eye size={14} />}
                        <span>Terapkan Penuh (Tampil &amp; Sembunyikan)</span>
                    </button>
                </div>
            </div>

            {/* Search */}
            <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                    type="text"
                    placeholder="Cari produk Melo (DANA, OVO, GoPay...)"
                    value={meloSearch}
                    onChange={(e) => setMeloSearch(e.target.value)}
                    className="w-full bg-white border border-slate-200/80 rounded-2xl py-3.5 pl-12 pr-4 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-purple-500 shadow-xs transition-all"
                />
            </div>

            {/* Product List */}
            {meloLoading ? (
                <div className="py-20 flex justify-center"><div className="w-8 h-8 border-2 border-purple-600 border-t-transparent rounded-full animate-spin" /></div>
            ) : Object.keys(grouped).length === 0 ? (
                <div className="text-center py-10 text-slate-500 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
                    {(meloProducts || []).length === 0
                        ? 'Belum ada produk. Klik "Full Sync Melo" untuk menarik daftar produk.'
                        : 'Tidak ada produk yang cocok dengan pencarian.'}
                </div>
            ) : (
                <div className="space-y-6">
                    {Object.entries(grouped).map(([catName, catProducts]) => (
                        <div key={catName}>
                            <h3 className="text-xs font-bold text-emerald-700 uppercase tracking-wider mb-2.5 flex items-center gap-2">
                                <Package size={15} /> {catName}
                                <span className="text-[11px] text-slate-400 font-medium lowercase">({catProducts.length} produk)</span>
                            </h3>
                            <div className="space-y-2">
                                {catProducts.map(product => {
                                    const variants = product.variants || [];
                                    const nominalGroups = groupByNominal(variants);
                                    const visibleVariants = variants.filter(v => !v.is_hidden && v.is_active !== false).length;
                                    const isExpanded = expandedProduct === product.id;

                                    return (
                                        <div key={product.id} className={`bg-white border rounded-2xl transition-all shadow-xs ${
                                            product.is_active ? 'border-slate-200/80 hover:border-emerald-300' : 'border-rose-200 bg-rose-50/20 opacity-70'
                                        }`}>
                                            {/* Product Header */}
                                            <div
                                                className="p-4 flex items-center justify-between cursor-pointer"
                                                onClick={() => setExpandedProduct(isExpanded ? null : product.id)}
                                            >
                                                <div className="flex items-center gap-3 flex-1 min-w-0">
                                                    <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-500 border border-slate-200">
                                                        <Package size={18} />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <h4 className="font-bold text-slate-900 text-sm truncate">{product.name}</h4>
                                                        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                                                            <span className="text-[11px] text-slate-500 font-medium">{nominalGroups.length} nominal</span>
                                                            <span className="text-[11px] text-slate-400 font-medium">{variants.length} SKU</span>
                                                            <span className="text-[11px] text-emerald-600 font-semibold">{visibleVariants} tampil</span>
                                                            {!product.is_active && <span className="text-[9px] bg-rose-50 border border-rose-200 text-rose-700 px-1.5 py-0.5 rounded uppercase font-bold">Produk Nonaktif</span>}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <ChannelToggle product={product} onChange={handleSetChannels} />
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); handleToggleProduct(product.id); }}
                                                        className={`p-2 rounded-xl transition-all text-xs border ${
                                                            product.is_active ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100' : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                                                        }`}
                                                        title={product.is_active ? 'Sembunyikan Produk' : 'Tampilkan Produk'}
                                                    >
                                                        {product.is_active ? <Eye size={14} /> : <EyeOff size={14} />}
                                                    </button>
                                                    <ChevronDown size={16} className={`text-slate-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                                                </div>
                                            </div>

                                            {/* Expanded: nominal groups */}
                                            {isExpanded && (
                                                <div className="border-t border-slate-100 p-4 bg-slate-50/40 rounded-b-2xl space-y-2">
                                                    <MarkupTiersCard
                                                        productId={product.id}
                                                        title={`Range Markup Produk — ${product.name}`}
                                                        description="Range dibandingkan ke harga dasar. Hanya SKU produk ini yang berubah (termasuk yang hidden); di luar semua range tidak diubah."
                                                        onApplied={onReloadProducts}
                                                    />
                                                    {nominalGroups.map(group => {
                                                        const groupKey = `${product.id}:${group.key}`;
                                                        const isGroupExpanded = Boolean(expandedNominals[groupKey]);
                                                        const winner = displayWinnerOf(group.variants);
                                                        const cheapest = cheapestOf(group.variants);
                                                        const label = group.nominal > 0
                                                            ? `Rp ${group.nominal.toLocaleString('id-ID')}`
                                                            : (group.variants[0]?.name || '-');

                                                        return (
                                                            <div key={group.key} className="bg-white border border-slate-200/80 rounded-xl overflow-hidden">
                                                                <div
                                                                    className="px-3.5 py-2.5 flex items-center justify-between gap-2 cursor-pointer hover:bg-slate-50"
                                                                    onClick={() => toggleNominal(groupKey)}
                                                                >
                                                                    <div className="flex items-center gap-2 min-w-0 flex-wrap">
                                                                        <span className="text-sm font-bold text-slate-900">{label}</span>
                                                                        <span className="text-[11px] text-slate-400 font-medium">{group.variants.length} SKU route</span>
                                                                        {cheapest && (
                                                                            <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 py-0.5 rounded font-bold">
                                                                                Termurah Rp {(cheapest.sell_price || 0).toLocaleString('id-ID')}
                                                                            </span>
                                                                        )}
                                                                        {!winner && (
                                                                            <span className="text-[10px] bg-rose-50 text-rose-700 border border-rose-200 px-1.5 py-0.5 rounded font-bold uppercase">
                                                                                Semua hidden
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                    <div className="flex items-center gap-1.5 shrink-0">
                                                                        {winner && (
                                                                            <button
                                                                                onClick={(e) => { e.stopPropagation(); handleToggleVariantHidden(product.id, winner.id || winner.db_id); }}
                                                                                className={`p-1.5 rounded-lg transition-all text-xs border ${winner.is_hidden ? 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100' : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'}`}
                                                                                title={winner.is_hidden ? 'Tampilkan SKU termurah ini ke customer' : 'Sembunyikan SKU yang sedang tampil'}
                                                                            >
                                                                                {winner.is_hidden ? <EyeOff size={13} /> : <Eye size={13} />}
                                                                            </button>
                                                                        )}
                                                                        <ChevronDown size={15} className={`text-slate-400 transition-transform ${isGroupExpanded ? 'rotate-180' : ''}`} />
                                                                    </div>
                                                                </div>

                                                                {isGroupExpanded && (
                                                                    <div className="border-t border-slate-100 px-3.5 py-3 space-y-1 bg-slate-50/40">
                                                                        <div className="overflow-x-auto no-scrollbar pb-1">
                                                                            <div className="min-w-[640px]">
                                                                                <div className="grid grid-cols-12 gap-2 mb-2 px-2">
                                                                                    <span className="col-span-3 text-[10px] text-slate-400 uppercase tracking-wider font-bold">SKU Route</span>
                                                                                    <span className="col-span-2 text-[10px] text-slate-400 uppercase tracking-wider font-bold text-right">Harga Dasar</span>
                                                                                    <span className="col-span-2 text-[10px] text-slate-400 uppercase tracking-wider font-bold text-right">Markup</span>
                                                                                    <span className="col-span-2 text-[10px] text-slate-400 uppercase tracking-wider font-bold text-right">Harga Jual</span>
                                                                                    <span className="col-span-1 text-[10px] text-slate-400 uppercase tracking-wider font-bold text-right">Status</span>
                                                                                    <span className="col-span-2 text-[10px] text-slate-400 uppercase tracking-wider font-bold text-center">Tampilkan</span>
                                                                                </div>
                                                                                <div className="space-y-1">
                                                                                    {group.variants.map(variant => {
                                                                                        const isWinner = winner && (variant.id || variant.db_id) === (winner.id || winner.db_id);
                                                                                        const typeName = variant.provider_meta?.type_name || '';
                                                                                        const isPotongan = /^potongan/i.test(typeName);
                                                                                        return (
                                                                                            <div key={variant.db_id || variant.id} className={`grid grid-cols-12 gap-2 items-center rounded-xl px-2.5 py-2 transition-all border ${
                                                                                                variant.is_hidden || variant.is_active === false ? 'bg-rose-50/30 border-rose-100 opacity-60' : 'bg-white border-slate-200/60 hover:border-emerald-300'
                                                                                            }`}>
                                                                                                <div className="col-span-3">
                                                                                                    <div className="flex items-center gap-1.5 flex-wrap">
                                                                                                        {variant.is_hidden && <span className="text-[8px] bg-rose-50 text-rose-700 px-1 py-0.5 rounded font-bold uppercase border border-rose-200">Hidden</span>}
                                                                                                        {isWinner && !variant.is_hidden && <span className="text-[8px] bg-emerald-50 text-emerald-700 px-1 py-0.5 rounded font-bold uppercase border border-emerald-200">Tampil</span>}
                                                                                                        <p className={`text-xs font-semibold truncate ${variant.is_hidden ? 'text-slate-400 line-through' : 'text-slate-900'}`}>{variant.name}</p>
                                                                                                    </div>
                                                                                                    <p className="text-[10px] text-slate-400 font-mono">{variant.id || variant.sku || '—'}</p>
                                                                                                    <div className="flex items-center gap-1 mt-0.5 flex-wrap">
                                                                                                        {typeName && (
                                                                                                            <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold border ${isPotongan ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-sky-50 text-sky-700 border-sky-200'}`}>
                                                                                                            {typeName}
                                                                                                            </span>
                                                                                                        )}
                                                                                                        {variant.provider_meta?.server_name && (
                                                                                                            <span className="text-[9px] text-slate-400 font-medium">{variant.provider_meta.server_name}</span>
                                                                                                        )}
                                                                                                    </div>
                                                                                                    {variant.note && (
                                                                                                        <p className="mt-0.5 max-w-[190px] truncate text-[9px] text-amber-700 font-medium" title={variant.note}>
                                                                                                            {variant.note.split('\n')[0]}
                                                                                                        </p>
                                                                                                    )}
                                                                                                </div>
                                                                                                <p className="col-span-2 text-xs text-slate-600 font-mono text-right">Rp {(variant.base_price || 0).toLocaleString('id-ID')}</p>
                                                                                                <div className="col-span-2">
                                                                                                    <input
                                                                                                        type="number"
                                                                                                        defaultValue={variant.markup || 0}
                                                                                                        onBlur={(e) => {
                                                                                                            const newMarkup = parseInt(e.target.value) || 0;
                                                                                                            if (newMarkup !== (variant.markup || 0)) {
                                                                                                                handleMarkupUpdate(product.id, variant.id || variant.db_id, newMarkup);
                                                                                                            }
                                                                                                        }}
                                                                                                        onKeyDown={(e) => { if (e.key === 'Enter') e.target.blur(); }}
                                                                                                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-xs text-right text-slate-900 font-semibold focus:outline-none focus:bg-white focus:border-emerald-500"
                                                                                                    />
                                                                                                </div>
                                                                                                <p className="col-span-2 text-xs text-emerald-700 font-bold font-mono text-right">Rp {(variant.sell_price || 0).toLocaleString('id-ID')}</p>
                                                                                                <div className="col-span-1 text-right">
                                                                                                    <span className={`text-[11px] font-bold ${variant.is_active !== false ? 'text-slate-800' : 'text-rose-600'}`}>
                                                                                                        {variant.is_active !== false ? 'Aktif' : 'Habis'}
                                                                                                    </span>
                                                                                                </div>
                                                                                                <div className="col-span-2 flex justify-center gap-1">
                                                                                                    <button
                                                                                                        onClick={() => onEditVariantNote?.(product, variant)}
                                                                                                        className={`p-1.5 rounded-lg transition-all text-xs border ${variant.note ? 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'}`}
                                                                                                        title={variant.note ? 'Edit catatan varian' : 'Tambah catatan varian'}
                                                                                                    >
                                                                                                        <StickyNote size={13} />
                                                                                                    </button>
                                                                                                    <button
                                                                                                        onClick={() => handleToggleVariantHidden(product.id, variant.id || variant.db_id)}
                                                                                                        className={`p-1.5 rounded-lg transition-all text-xs border ${variant.is_hidden ? 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100' : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'}`}
                                                                                                        title={variant.is_hidden ? 'Tampilkan varian di store' : 'Sembunyikan varian'}
                                                                                                    >
                                                                                                        {variant.is_hidden ? <EyeOff size={13} /> : <Eye size={13} />}
                                                                                                    </button>
                                                                                                </div>
                                                                                            </div>
                                                                                        );
                                                                                    })}
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        );
                                                    })}

                                                    <div className="pt-2 flex items-center gap-2">
                                                        <span className="text-[11px] text-slate-500 font-medium">Markup semua varian:</span>
                                                        <div className="flex items-center gap-1">
                                                            <span className="text-[11px] text-slate-400">Rp</span>
                                                            <input
                                                                type="number"
                                                                placeholder="1000"
                                                                className="w-24 bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs text-slate-900 text-right focus:outline-none focus:border-emerald-500"
                                                                onKeyDown={(e) => {
                                                                    if (e.key === 'Enter') {
                                                                        handleMarkupUpdate(product.id, null, parseInt(e.target.value) || 0);
                                                                        e.target.value = '';
                                                                    }
                                                                }}
                                                            />
                                                        </div>
                                                        <span className="text-[10px] text-slate-400">(tekan Enter)</span>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MeloTab;

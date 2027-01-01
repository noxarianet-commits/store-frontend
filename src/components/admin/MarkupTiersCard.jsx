import { useEffect, useState } from 'react';
import { DollarSign, Loader2, Plus, Save, Trash2, Zap } from 'lucide-react';
import api from '../../api';
import { notifySuccess, notifyError, notifyWarning, confirmAction } from '../../utils/notify';

function blankRow(id) {
    return { id: id || Date.now() + Math.random(), min: '', max: '', markup: '' };
}

function tiersToRows(tiers) {
    if (!Array.isArray(tiers) || tiers.length === 0) return [blankRow(1)];
    return tiers.map((tier, idx) => ({
        id: idx + 1,
        min: String(tier.min ?? ''),
        max: tier.max === null || tier.max === undefined ? '' : String(tier.max),
        markup: String(tier.markup ?? ''),
    }));
}

/**
 * Markup by range (tiers) for one vendor — or for one product when
 * `productId` is given. Tiers are matched against each variant's
 * base_price; an empty "Sampai" means open-ended (∞) and is only
 * valid on the last row — the backend validates overlaps and ranges.
 */
const MarkupTiersCard = ({ vendor, productId, title = 'Markup per Range Harga Dasar', description, onApplied }) => {
    const isProductMode = productId !== undefined && productId !== null && productId !== '';
    const [rows, setRows] = useState(() => [blankRow(1)]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [applying, setApplying] = useState(false);

    useEffect(() => {
        let active = true;
        (async () => {
            setLoading(true);
            try {
                const res = isProductMode
                    ? await api.getProductMarkupTiers(productId)
                    : await api.getVendorMarkupTiers(vendor);
                if (active) setRows(tiersToRows(res.data?.tiers || []));
            } catch (err) {
                if (active) notifyError(err.response?.data?.error || 'Gagal memuat range markup');
            } finally {
                if (active) setLoading(false);
            }
        })();
        return () => { active = false; };
    }, [vendor, productId, isProductMode]);

    const updateRow = (id, field, value) => {
        setRows(prev => prev.map(row => (row.id === id ? { ...row, [field]: value } : row)));
    };

    const addRow = () => setRows(prev => [...prev, blankRow()]);

    const removeRow = (id) => {
        setRows(prev => (prev.length > 1 ? prev.filter(row => row.id !== id) : prev));
    };

    const parseRows = () => {
        const tiers = [];
        for (const row of rows) {
            const min = Number(row.min);
            const markup = Number(row.markup);
            const maxRaw = String(row.max || '').trim();
            const max = maxRaw === '' ? null : Number(maxRaw);
            if (!Number.isInteger(min) || !Number.isInteger(markup) || (max !== null && !Number.isInteger(max))) {
                return { error: 'Semua range harus terisi angka bulat. Kosongkan "Sampai" hanya untuk range tanpa batas.' };
            }
            tiers.push({ min, max, markup });
        }
        return { tiers };
    };

    const handleSave = async () => {
        const { tiers, error } = parseRows();
        if (error) return notifyWarning(error);

        setSaving(true);
        try {
            const res = isProductMode
                ? await api.saveProductMarkupTiers(productId, tiers)
                : await api.saveVendorMarkupTiers(vendor, tiers);
            setRows(tiersToRows(res.data?.tiers || tiers));
            notifySuccess('Range markup berhasil disimpan');
        } catch (err) {
            notifyError(err.response?.data?.error || 'Gagal menyimpan range markup');
        } finally {
            setSaving(false);
        }
    };

    const handleApply = async () => {
        const { tiers, error } = parseRows();
        if (error) return notifyWarning(error);

        const confirmed = await confirmAction({
            title: 'Terapkan range markup?',
            text: isProductMode
                ? 'Markup & harga jual semua varian produk ini akan ditulis ulang sesuai range harga dasar. Varian di luar semua range tidak berubah.'
                : 'Markup & harga jual varian prepaid akan ditulis ulang sesuai range harga dasar. Varian di luar semua range tidak berubah.',
            confirmText: 'Ya, Terapkan',
        });
        if (!confirmed) return;

        setApplying(true);
        try {
            if (isProductMode) {
                await api.saveProductMarkupTiers(productId, tiers);
            } else {
                await api.saveVendorMarkupTiers(vendor, tiers);
            }
            const res = isProductMode
                ? await api.applyProductMarkupTiers(productId, tiers)
                : await api.applyVendorMarkupTiers(vendor, tiers);
            const data = res.data || {};
            notifySuccess(`Range markup diterapkan ke ${data.updated || 0} varian (${data.outOfRange || 0} di luar range tidak berubah)`);
            onApplied?.();
        } catch (err) {
            notifyError(err.response?.data?.error || 'Gagal menerapkan range markup');
        } finally {
            setApplying(false);
        }
    };

    const busy = saving || applying;

    return (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs">
            <div className="flex items-center justify-between gap-2 mb-1">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <DollarSign size={16} className="text-emerald-600" /> {title}
                </h3>
                <button
                    type="button"
                    onClick={addRow}
                    className="inline-flex items-center gap-1 text-[10.5px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2.5 py-1 rounded-lg cursor-pointer"
                >
                    <Plus size={12} /> Tambah Range
                </button>
            </div>
            <p className="text-[11px] text-slate-500 mb-3">
                {description || 'Range dibandingkan ke harga dasar (base price). Varian di luar semua range tidak diubah.'}
            </p>

            {loading ? (
                <div className="py-6 flex items-center justify-center gap-2 text-xs text-slate-400 font-semibold">
                    <Loader2 size={14} className="animate-spin" /> Memuat range tersimpan…
                </div>
            ) : (
                <>
                    <div className="space-y-2">
                        <div className="grid grid-cols-12 gap-1.5">
                            <span className="col-span-4 text-[10px] text-slate-400 font-bold uppercase tracking-wider">Dari (Rp)</span>
                            <span className="col-span-4 text-[10px] text-slate-400 font-bold uppercase tracking-wider">Sampai (Rp)</span>
                            <span className="col-span-3 text-[10px] text-slate-400 font-bold uppercase tracking-wider">Markup (Rp)</span>
                            <span className="col-span-1" />
                        </div>
                        {rows.map((row) => (
                            <div key={row.id} className="grid grid-cols-12 gap-1.5 items-center">
                                <div className="col-span-4">
                                    <input
                                        type="number"
                                        min="0"
                                        value={row.min}
                                        onChange={(e) => updateRow(row.id, 'min', e.target.value)}
                                        placeholder="1000"
                                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-emerald-500"
                                    />
                                </div>
                                <div className="col-span-4">
                                    <input
                                        type="number"
                                        min="0"
                                        value={row.max}
                                        onChange={(e) => updateRow(row.id, 'max', e.target.value)}
                                        placeholder="∞ tanpa batas"
                                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-emerald-500"
                                    />
                                </div>
                                <div className="col-span-3">
                                    <input
                                        type="number"
                                        min="0"
                                        value={row.markup}
                                        onChange={(e) => updateRow(row.id, 'markup', e.target.value)}
                                        placeholder="500"
                                        className="w-full bg-slate-50 border border-emerald-200 rounded-lg px-2.5 py-1.5 text-xs font-bold text-emerald-700 focus:outline-none focus:bg-white focus:border-emerald-500"
                                    />
                                </div>
                                <div className="col-span-1 flex justify-end">
                                    <button
                                        type="button"
                                        onClick={() => removeRow(row.id)}
                                        disabled={rows.length <= 1}
                                        className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 disabled:opacity-30 cursor-pointer"
                                        title="Hapus baris"
                                    >
                                        <Trash2 size={13} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2.5 mt-4">
                        <button
                            type="button"
                            onClick={handleSave}
                            disabled={busy}
                            className="bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 px-4 py-2 rounded-xl text-xs font-bold transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
                        >
                            {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                            Simpan Range
                        </button>
                        <button
                            type="button"
                            onClick={handleApply}
                            disabled={busy}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
                        >
                            {applying ? <Loader2 size={14} className="animate-spin" /> : <Zap size={14} />}
                            Simpan & Terapkan ke Semua Varian
                        </button>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-2">
                        "Sampai" kosong = tanpa batas (hanya untuk range terakhir). Range tidak boleh overlap. Harga jual = Harga dasar + Markup.
                    </p>
                </>
            )}
        </div>
    );
};

export default MarkupTiersCard;

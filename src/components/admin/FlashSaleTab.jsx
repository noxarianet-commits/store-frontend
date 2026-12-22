import { useEffect, useMemo, useState } from 'react';
import {
    Clock, Plus, Trash2, Power, Zap, Package, Info, RotateCcw, Search
} from 'lucide-react';
import api from '../../api';
import { formatRp } from '../../utils/currencyUtils';
import { notifyError, notifySuccess, confirmAction } from '../../utils/notify';
import {
    loadFlashSaleSessions,
    saveFlashSaleSessions,
    createDefaultFlashSaleSessions,
    getSessionStatus,
    formatSessionHourRange,
} from '../../utils/flashSaleStorage';

const STATUS_BADGE = {
    live: { label: 'Sedang Berlangsung', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    upcoming: { label: 'Akan Datang', cls: 'bg-purple-50 text-purple-700 border-purple-200' },
    ended: { label: 'Berakhir', cls: 'bg-slate-100 text-slate-500 border-slate-200' },
    inactive: { label: 'Nonaktif', cls: 'bg-rose-50 text-rose-600 border-rose-200' },
};

const FlashSaleTab = () => {
    const [sessions, setSessions] = useState(() => loadFlashSaleSessions());
    const [selectedSessionId, setSelectedSessionId] = useState(() => loadFlashSaleSessions()[0]?.id || null);

    // Katalog produk asli dari backend untuk dipilih ke dalam sesi Flash Sale
    const [catalogProducts, setCatalogProducts] = useState([]);
    const [loadingProducts, setLoadingProducts] = useState(true);
    const [productSearch, setProductSearch] = useState('');

    // Form tambah sesi jam baru
    const [newSession, setNewSession] = useState(() => {
        const start = new Date();
        start.setMinutes(0, 0, 0);
        start.setHours(start.getHours() + 1);
        const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
        const toInput = (d) => {
            const pad = (n) => String(n).padStart(2, '0');
            return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
        };
        return {
            title: `Sesi ${String(start.getHours()).padStart(2, '0')}:00`,
            startAt: toInput(start),
            endAt: toInput(end),
        };
    });

    // Form tambah item produk/varian ke sesi terpilih
    const [selectedProductId, setSelectedProductId] = useState('');
    const [selectedVariantId, setSelectedVariantId] = useState('');
    const [flashPrice, setFlashPrice] = useState('');
    const [quota, setQuota] = useState('20');

    useEffect(() => {
        let active = true;
        const loadCatalog = async () => {
            setLoadingProducts(true);
            try {
                const [sekalipayRes, okeRes] = await Promise.allSettled([
                    api.getAdminProducts({ vendor: 'sekalipay' }),
                    api.getAdminProducts({ vendor: 'okeconnect', product_type: 'prepaid' }),
                ]);
                const combined = [
                    ...(sekalipayRes.status === 'fulfilled' && Array.isArray(sekalipayRes.value?.data) ? sekalipayRes.value.data : []),
                    ...(okeRes.status === 'fulfilled' && Array.isArray(okeRes.value?.data) ? okeRes.value.data : []),
                ];
                if (active) setCatalogProducts(combined);
            } catch {
                if (active) setCatalogProducts([]);
            } finally {
                if (active) setLoadingProducts(false);
            }
        };
        loadCatalog();
        return () => { active = false; };
    }, []);

    const updateAndPersist = (nextSessions) => {
        setSessions(nextSessions);
        saveFlashSaleSessions(nextSessions);
    };

    const selectedSession = useMemo(
        () => sessions.find((s) => s.id === selectedSessionId) || sessions[0] || null,
        [sessions, selectedSessionId]
    );

    const filteredProducts = useMemo(() => {
        const q = productSearch.trim().toLowerCase();
        if (!q) return catalogProducts;
        return catalogProducts.filter((p) =>
            (p.name || '').toLowerCase().includes(q) ||
            (p.category || '').toLowerCase().includes(q)
        );
    }, [catalogProducts, productSearch]);

    const activeProduct = useMemo(
        () => catalogProducts.find((p) => String(p.id) === String(selectedProductId)) || null,
        [catalogProducts, selectedProductId]
    );

    const activeVariants = useMemo(
        () => (Array.isArray(activeProduct?.variants) ? activeProduct.variants : []),
        [activeProduct]
    );

    const activeVariant = useMemo(
        () => activeVariants.find((v) => String(v.id) === String(selectedVariantId)) || null,
        [activeVariants, selectedVariantId]
    );

    const handleAddSession = (e) => {
        e.preventDefault();
        if (!newSession.title.trim()) return notifyError('Nama sesi wajib diisi');
        if (!newSession.startAt || !newSession.endAt) return notifyError('Jam mulai dan selesai wajib diisi');
        if (new Date(newSession.endAt) <= new Date(newSession.startAt)) {
            return notifyError('Jam selesai harus lebih besar dari jam mulai');
        }

        const created = {
            id: `session-${Date.now()}`,
            title: newSession.title.trim(),
            startAt: newSession.startAt,
            endAt: newSession.endAt,
            isActive: true,
            items: [],
        };

        const next = [...sessions, created].sort((a, b) => new Date(a.startAt) - new Date(b.startAt));
        updateAndPersist(next);
        setSelectedSessionId(created.id);
        notifySuccess('Sesi jam Flash Sale ditambahkan');
    };

    const handleToggleSessionActive = (sessionId) => {
        const next = sessions.map((s) => (s.id === sessionId ? { ...s, isActive: !s.isActive } : s));
        updateAndPersist(next);
        notifySuccess('Status sesi diperbarui');
    };

    const handleDeleteSession = async (sessionId) => {
        const ok = await confirmAction({
            title: 'Hapus sesi Flash Sale?',
            text: 'Semua item promo di sesi jam ini akan ikut dihapus.',
            confirmText: 'Ya, Hapus',
            danger: true,
        });
        if (!ok) return;

        const next = sessions.filter((s) => s.id !== sessionId);
        updateAndPersist(next);
        if (selectedSessionId === sessionId) {
            setSelectedSessionId(next[0]?.id || null);
        }
        notifySuccess('Sesi dihapus');
    };

    const handleAddItem = (e) => {
        e.preventDefault();
        if (!selectedSession) return notifyError('Pilih atau buat sesi jam terlebih dahulu');
        if (!activeProduct || !activeVariant) return notifyError('Pilih produk dan varian');

        const normalPrice = Number(activeVariant.sell_price || activeVariant.price || 0);
        const promoPrice = Number(flashPrice);
        const promoQuota = Number(quota);

        if (!promoPrice || promoPrice <= 0) return notifyError('Harga Flash Sale tidak valid');
        if (normalPrice > 0 && promoPrice >= normalPrice) {
            return notifyError('Harga Flash Sale harus lebih murah dari harga normal');
        }
        if (!promoQuota || promoQuota <= 0) return notifyError('Kuota minimal 1');

        const newItem = {
            id: `fs-${activeProduct.id}-${activeVariant.id}-${Date.now()}`,
            productId: activeProduct.id,
            variantId: activeVariant.id,
            productName: activeProduct.name,
            variantName: activeVariant.name,
            category: activeProduct.category || 'Produk Digital',
            icon: activeProduct.icon || 'zap',
            image: activeProduct.image || '',
            originalPrice: normalPrice,
            flashPrice: promoPrice,
            quota: promoQuota,
            sold: 0,
        };

        const next = sessions.map((s) =>
            s.id === selectedSession.id
                ? { ...s, items: [...(s.items || []), newItem] }
                : s
        );
        updateAndPersist(next);
        setFlashPrice('');
        notifySuccess(`${activeProduct.name} (${activeVariant.name}) ditambahkan ke ${selectedSession.title}`);
    };

    const handleRemoveItem = (itemId) => {
        if (!selectedSession) return;
        const next = sessions.map((s) =>
            s.id === selectedSession.id
                ? { ...s, items: (s.items || []).filter((item) => item.id !== itemId) }
                : s
        );
        updateAndPersist(next);
        notifySuccess('Item dihapus dari sesi');
    };

    const handleResetDefaults = async () => {
        const ok = await confirmAction({
            title: 'Reset ke data contoh?',
            text: 'Mengembalikan jadwal sesi contoh awal.',
            confirmText: 'Ya, Reset',
        });
        if (!ok) return;
        const defaults = createDefaultFlashSaleSessions();
        updateAndPersist(defaults);
        setSelectedSessionId(defaults[0]?.id || null);
        notifySuccess('Jadwal Flash Sale direset ke contoh awal');
    };

    return (
        <div className="space-y-6">
            {/* Header + Info Mode Frontend */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                        <Zap className="text-purple-600 fill-amber-300" size={22} />
                        <span>Manajemen Flash Sale</span>
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                        Atur jadwal sesi per jam ala Shopee, pilih produk &amp; varian, lalu tentukan harga promo dan kuota.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={handleResetDefaults}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-purple-700 bg-white border border-slate-200 hover:border-purple-200 px-3.5 py-2 rounded-xl transition-colors shadow-2xs self-start cursor-pointer"
                >
                    <RotateCcw size={14} /> Reset Contoh
                </button>
            </div>

            <div className="flex items-start gap-3 bg-purple-50/70 border border-purple-200/80 rounded-2xl p-4 text-xs text-purple-900">
                <Info size={16} className="text-purple-600 shrink-0 mt-0.5" />
                <div>
                    <p className="font-bold">Mode Setup Frontend (Local Preview)</p>
                    <p className="text-purple-800/80 mt-0.5">
                        Perubahan jadwal dan produk Flash Sale langsung tersimpan di browser ini dan langsung tampil di halaman beranda tanpa menyentuh backend.
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* ═══ KIRI: BUAT & DAFTAR SESI JAM ═══ */}
                <div className="lg:col-span-5 space-y-5">
                    {/* Form Tambah Sesi Jam */}
                    <form onSubmit={handleAddSession} className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs space-y-4">
                        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                            <Clock size={16} className="text-purple-600" />
                            <h2 className="text-sm font-extrabold text-slate-900">Tambah Sesi Jam Baru</h2>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1">Nama / Label Sesi</label>
                            <input
                                type="text"
                                value={newSession.title}
                                onChange={(e) => setNewSession({ ...newSession, title: e.target.value })}
                                placeholder="Contoh: Sesi 12:00 / Flash Sale Malam"
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-purple-500"
                            />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1">Waktu Mulai</label>
                                <input
                                    type="datetime-local"
                                    value={newSession.startAt}
                                    onChange={(e) => setNewSession({ ...newSession, startAt: e.target.value })}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-purple-500"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1">Waktu Selesai</label>
                                <input
                                    type="datetime-local"
                                    value={newSession.endAt}
                                    onChange={(e) => setNewSession({ ...newSession, endAt: e.target.value })}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-purple-500"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs sm:text-sm py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                            <Plus size={16} /> Tambah Sesi Jam
                        </button>
                    </form>

                    {/* Daftar Sesi Jam */}
                    <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs space-y-3">
                        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                            <h2 className="text-sm font-extrabold text-slate-900">Daftar Sesi ({sessions.length})</h2>
                            <span className="text-[11px] text-slate-400">Klik sesi untuk kelola produk</span>
                        </div>

                        {sessions.length === 0 ? (
                            <p className="text-xs text-slate-400 text-center py-6">Belum ada sesi Flash Sale.</p>
                        ) : (
                            <div className="space-y-2.5">
                                {sessions.map((s) => {
                                    const status = getSessionStatus(s);
                                    const badge = STATUS_BADGE[status] || STATUS_BADGE.inactive;
                                    const isSelected = selectedSession?.id === s.id;

                                    return (
                                        <div
                                            key={s.id}
                                            onClick={() => setSelectedSessionId(s.id)}
                                            className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                                                isSelected
                                                    ? 'border-purple-500 bg-purple-50/50 ring-1 ring-purple-500/20'
                                                    : 'border-slate-200 hover:border-purple-300 bg-white'
                                            }`}
                                        >
                                            <div className="flex items-start justify-between gap-2">
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-xs sm:text-sm font-extrabold text-slate-900">{s.title}</span>
                                                        <span className={`text-[9.5px] font-bold px-2 py-0.5 rounded-full border ${badge.cls}`}>
                                                            {badge.label}
                                                        </span>
                                                    </div>
                                                    <p className="text-[11px] text-slate-500 mt-1 font-mono">
                                                        {formatSessionHourRange(s)} · {(s.items || []).length} produk
                                                    </p>
                                                </div>

                                                <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleToggleSessionActive(s.id)}
                                                        title={s.isActive ? 'Nonaktifkan sesi' : 'Aktifkan sesi'}
                                                        className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                                                            s.isActive
                                                                ? 'bg-emerald-50 text-emerald-600 border-emerald-200 hover:bg-emerald-100'
                                                                : 'bg-slate-50 text-slate-400 border-slate-200 hover:bg-slate-100'
                                                        }`}
                                                    >
                                                        <Power size={13} />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDeleteSession(s.id)}
                                                        title="Hapus sesi"
                                                        className="p-1.5 rounded-lg bg-rose-50 text-rose-600 border border-rose-200 hover:bg-rose-100 transition-colors cursor-pointer"
                                                    >
                                                        <Trash2 size={13} />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>

                {/* ═══ KANAN: KELOLA PRODUK DI SESI TERPILIH ═══ */}
                <div className="lg:col-span-7 space-y-5">
                    {selectedSession ? (
                        <>
                            {/* Form Tambah Produk ke Sesi */}
                            <form onSubmit={handleAddItem} className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs space-y-4">
                                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                                    <div className="flex items-center gap-2">
                                        <Package size={16} className="text-purple-600" />
                                        <h2 className="text-sm font-extrabold text-slate-900">
                                            Tambah Produk ke <span className="text-purple-600">{selectedSession.title}</span>
                                        </h2>
                                    </div>
                                    <span className="text-[11px] font-mono text-slate-400">
                                        {formatSessionHourRange(selectedSession)}
                                    </span>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div className="sm:col-span-2">
                                        <label className="block text-xs font-semibold text-slate-600 mb-1">Cari Produk Katalog</label>
                                        <div className="relative">
                                            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                            <input
                                                type="text"
                                                value={productSearch}
                                                onChange={(e) => setProductSearch(e.target.value)}
                                                placeholder={loadingProducts ? 'Memuat produk...' : 'Ketik nama produk (mis. CapCut, DANA, MLBB)...'}
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3.5 py-2 text-xs text-slate-800 focus:outline-none focus:border-purple-500"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-slate-600 mb-1">Pilih Produk</label>
                                        <select
                                            value={selectedProductId}
                                            onChange={(e) => {
                                                setSelectedProductId(e.target.value);
                                                setSelectedVariantId('');
                                                setFlashPrice('');
                                            }}
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-purple-500"
                                        >
                                            <option value="">-- Pilih Produk ({filteredProducts.length}) --</option>
                                            {filteredProducts.map((p) => (
                                                <option key={p.id} value={p.id}>
                                                    {p.name} ({p.vendor || 'store'})
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-slate-600 mb-1">Pilih Varian / Nominal</label>
                                        <select
                                            value={selectedVariantId}
                                            onChange={(e) => setSelectedVariantId(e.target.value)}
                                            disabled={!activeProduct}
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-purple-500 disabled:opacity-50"
                                        >
                                            <option value="">-- Pilih Varian --</option>
                                            {activeVariants.map((v) => (
                                                <option key={v.id} value={v.id}>
                                                    {v.name} — {formatRp(v.sell_price || v.price || 0)}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                                            Harga Flash Sale {activeVariant ? `(Normal: ${formatRp(activeVariant.sell_price || activeVariant.price || 0)})` : ''}
                                        </label>
                                        <input
                                            type="number"
                                            min="100"
                                            value={flashPrice}
                                            onChange={(e) => setFlashPrice(e.target.value)}
                                            placeholder="Contoh: 15000"
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-purple-500"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-slate-600 mb-1">Kuota Promo</label>
                                        <input
                                            type="number"
                                            min="1"
                                            value={quota}
                                            onChange={(e) => setQuota(e.target.value)}
                                            placeholder="20"
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-purple-500"
                                        />
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs sm:text-sm py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                                >
                                    <Plus size={16} /> Tambahkan ke Sesi Ini
                                </button>
                            </form>

                            {/* Daftar Item di Sesi Ini */}
                            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs">
                                <h3 className="text-sm font-extrabold text-slate-900 mb-3">
                                    Produk di {selectedSession.title} ({(selectedSession.items || []).length})
                                </h3>

                                {(selectedSession.items || []).length === 0 ? (
                                    <p className="text-xs text-slate-400 text-center py-8 border border-dashed border-slate-200 rounded-xl">
                                        Belum ada produk di sesi ini. Tambahkan produk dari form di atas.
                                    </p>
                                ) : (
                                    <div className="divide-y divide-slate-100">
                                        {selectedSession.items.map((item) => {
                                            const disc = item.originalPrice > item.flashPrice
                                                ? Math.round(((item.originalPrice - item.flashPrice) / item.originalPrice) * 100)
                                                : 0;
                                            return (
                                                <div key={item.id} className="py-3 flex items-center justify-between gap-3">
                                                    <div className="min-w-0">
                                                        <div className="flex items-center gap-2">
                                                            <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                                                                {item.productName}
                                                            </p>
                                                            {disc > 0 && (
                                                                <span className="text-[9.5px] font-extrabold bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded">
                                                                    -{disc}%
                                                                </span>
                                                            )}
                                                        </div>
                                                        <p className="text-[11px] text-slate-500 truncate">{item.variantName}</p>
                                                        <div className="flex items-center gap-2 mt-1 text-xs">
                                                            <span className="text-slate-400 line-through">{formatRp(item.originalPrice)}</span>
                                                            <span className="font-extrabold text-purple-700">{formatRp(item.flashPrice)}</span>
                                                            <span className="text-[10.5px] text-slate-500">· Kuota {item.sold}/{item.quota}</span>
                                                        </div>
                                                    </div>

                                                    <button
                                                        type="button"
                                                        onClick={() => handleRemoveItem(item.id)}
                                                        className="p-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200 transition-colors shrink-0 cursor-pointer"
                                                        title="Hapus item"
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        </>
                    ) : (
                        <div className="bg-white border border-slate-200/80 rounded-2xl p-8 text-center text-xs text-slate-500">
                            Pilih atau buat sesi jam terlebih dahulu di sebelah kiri.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default FlashSaleTab;

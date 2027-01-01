import { useCallback, useEffect, useMemo, useState } from 'react';
import {
    Clock, Plus, Trash2, Power, Zap, Package, Search, Pencil, Check, X
} from 'lucide-react';
import api from '../../api';
import { formatRp } from '../../utils/currencyUtils';
import { notifyError, notifySuccess, confirmAction } from '../../utils/notify';
import {
    getSessionStatus,
    formatSessionHourRange,
} from '../../utils/flashSaleStorage';

const STATUS_BADGE = {
    live: { label: 'Sedang Berlangsung', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    upcoming: { label: 'Akan Datang', cls: 'bg-purple-50 text-purple-700 border-purple-200' },
    ended: { label: 'Berakhir', cls: 'bg-slate-100 text-slate-500 border-slate-200' },
    inactive: { label: 'Nonaktif', cls: 'bg-rose-50 text-rose-600 border-rose-200' },
};

function isEligibleCatalogProduct(product) {
    if (!product || product.is_active === false) return false;
    if ((product.product_type || 'prepaid') === 'postpaid') return false;
    if (Array.isArray(product.available_channels) && product.available_channels.length > 0 && !product.available_channels.includes('web') && !product.available_channels.includes('app')) return false;
    return true;
}

function getEligibleVariants(product) {
    if (!Array.isArray(product?.variants)) return [];
    return product.variants.filter((v) => (
        v &&
        v.is_active !== false &&
        v.is_hidden !== true &&
        !(v.provider_meta && v.provider_meta.open_denom) &&
        Number(v.sell_price || v.price || 0) > 0
    ));
}

function getVariantBasePrice(variant) {
    const basePrice = Number(variant?.base_price ?? 0);
    return Number.isFinite(basePrice) && basePrice > 0 ? basePrice : 0;
}

function computeFlashPriceFromMarkup(markup, basePrice) {
    const markupNum = Number(markup);
    const base = Number(basePrice);
    if (!Number.isFinite(markupNum) || !Number.isFinite(base)) return 0;
    return Math.ceil(base + markupNum);
}

const RANGE_SKIP_LABELS = {
    NO_TIER: 'di luar range',
    INELIGIBLE: 'tidak eligible',
    PRICE_TOO_LOW: 'harga promo < Rp1.000',
    NOT_CHEAPER: 'tidak lebih murah dari harga normal',
    DUPLICATE_IN_SESSION: 'sudah ada di sesi',
    PRODUCT_PROMO_CONFLICT: 'produk sudah punya promo semua varian',
    SCHEDULE_CONFLICT: 'bentrok sesi aktif lain',
};

function formatSkippedReasons(map = {}) {
    return Object.entries(map || {})
        .filter(([, count]) => count > 0)
        .map(([reason, count]) => `${count} ${RANGE_SKIP_LABELS[reason] || reason}`)
        .join(', ');
}

function toLocalDatetimeInput(isoOrDate) {
    const d = isoOrDate instanceof Date ? isoOrDate : new Date(isoOrDate);
    if (Number.isNaN(d.getTime())) return '';
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function formatSessionDateLabel(iso) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
}

const FlashSaleTab = () => {
    const [sessions, setSessions] = useState([]);
    const [loadingSessions, setLoadingSessions] = useState(true);
    const [selectedSessionId, setSelectedSessionId] = useState(null);
    const [isSaving, setIsSaving] = useState(false);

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
    const [flashMarkup, setFlashMarkup] = useState('');
    const [quota, setQuota] = useState('20');

    // Edit markup & kuota item yang sudah ada
    const [editingItemId, setEditingItemId] = useState(null);
    const [editMarkup, setEditMarkup] = useState('');
    const [editQuota, setEditQuota] = useState('');

    // Edit jam & tanggal sesi yang sudah ada
    const [editingSessionId, setEditingSessionId] = useState(null);
    const [editSessionForm, setEditSessionForm] = useState({ title: '', startAt: '', endAt: '' });

    // Mode promo: per varian (dengan kuota), semua varian produk, atau massal per range harga
    const [promoMode, setPromoMode] = useState('variant');
    const [editingProductPromoId, setEditingProductPromoId] = useState(null);
    const [editProductPromoMarkup, setEditProductPromoMarkup] = useState('');

    // State mode Massal / Range Harga (fokus E-Wallet & multi-produk)
    const [bulkCategoryFilter, setBulkCategoryFilter] = useState('E-Wallet');
    const [bulkSearch, setBulkSearch] = useState('');
    const [bulkSelectedProductIds, setBulkSelectedProductIds] = useState([]);
    const [bulkQuota, setBulkQuota] = useState('20');
    const [bulkPreviewData, setBulkPreviewData] = useState(null);
    const [bulkPreviewLoading, setBulkPreviewLoading] = useState(false);
    const [bulkTiers, setBulkTiers] = useState([
        { id: 1, min: '1000', max: '20000', markup: '500' },
        { id: 2, min: '20001', max: '100000', markup: '1000' },
        { id: 3, min: '100001', max: '300000', markup: '1500' },
    ]);

    const fetchSessions = useCallback(async ({ selectId } = {}) => {
        try {
            const res = await api.getAdminFlashSales();
            const next = Array.isArray(res.data?.data) ? res.data.data : [];
            setSessions(next);
            setSelectedSessionId((prev) => {
                const target = selectId !== undefined ? selectId : prev;
                if (target !== null && target !== undefined && next.some((s) => String(s.id) === String(target))) {
                    return target;
                }
                return next[0]?.id ?? null;
            });
        } catch (err) {
            notifyError(err.response?.data?.error || 'Gagal memuat sesi Flash Sale');
        } finally {
            setLoadingSessions(false);
        }
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchSessions();
        }, 0);
        return () => clearTimeout(timer);
    }, [fetchSessions]);

    useEffect(() => {
        let active = true;
        const loadCatalog = async () => {
            setLoadingProducts(true);
            try {
                const [sekalipayRes, okeRes, meloRes] = await Promise.allSettled([
                    api.getAdminProducts({ vendor: 'sekalipay' }),
                    api.getAdminProducts({ vendor: 'okeconnect', product_type: 'prepaid' }),
                    api.getAdminProducts({ vendor: 'melo', product_type: 'prepaid' }),
                ]);
                const combined = [
                    ...(sekalipayRes.status === 'fulfilled' && Array.isArray(sekalipayRes.value?.data) ? sekalipayRes.value.data : []),
                    ...(okeRes.status === 'fulfilled' && Array.isArray(okeRes.value?.data) ? okeRes.value.data : []),
                    ...(meloRes.status === 'fulfilled' && Array.isArray(meloRes.value?.data) ? meloRes.value.data : []),
                ].filter((p) => isEligibleCatalogProduct(p) && getEligibleVariants(p).length > 0);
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

    const selectedSession = useMemo(
        () => sessions.find((s) => String(s.id) === String(selectedSessionId)) || sessions[0] || null,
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
        () => getEligibleVariants(activeProduct),
        [activeProduct]
    );

    const activeVariant = useMemo(
        () => activeVariants.find((v) => String(v.id) === String(selectedVariantId)) || null,
        [activeVariants, selectedVariantId]
    );

    const bulkFilteredProducts = useMemo(() => {
        const q = bulkSearch.trim().toLowerCase();
        return catalogProducts.filter((p) => {
            const cat = (p.category || '').toLowerCase();
            if (bulkCategoryFilter !== 'Semua') {
                if (bulkCategoryFilter === 'E-Wallet') {
                    const isEw = cat.includes('wallet') || /dana|gopay|ovo|shopee|linkaja|isaku|maxim/i.test(p.name || '');
                    if (!isEw) return false;
                } else if (cat !== bulkCategoryFilter.toLowerCase()) {
                    return false;
                }
            }
            if (q && !(p.name || '').toLowerCase().includes(q)) return false;
            return true;
        });
    }, [catalogProducts, bulkCategoryFilter, bulkSearch]);

    // Range matching sekarang dihitung backend (preview per sesi, karena
    // duplikat & konflik sesi ikut menentukan hasil). Frontend hanya
    // mengirim tiers + productIds yang dipilih.
    const parsedBulkTiers = useMemo(() => bulkTiers
        .map((t) => ({
            min: Number(t.min),
            max: String(t.max || '').trim() === '' ? null : Number(t.max),
            markup: Number(t.markup),
        }))
        .filter((t) =>
            Number.isInteger(t.min) && t.min >= 0 &&
            Number.isInteger(t.markup) && t.markup >= 0 &&
            (t.max === null || (Number.isInteger(t.max) && t.max >= t.min))
        ), [bulkTiers]);

    useEffect(() => {
        const promoQuota = Number(bulkQuota);
        if (promoMode !== 'bulk' || !selectedSession || bulkSelectedProductIds.length === 0 ||
            parsedBulkTiers.length === 0 || !Number.isInteger(promoQuota) || promoQuota < 1) {
            setBulkPreviewData(null);
            setBulkPreviewLoading(false);
            return undefined;
        }

        let cancelled = false;
        setBulkPreviewLoading(true);
        const timer = setTimeout(async () => {
            try {
                const res = await api.previewAdminFlashSaleRange(selectedSessionId, {
                    productIds: bulkSelectedProductIds,
                    tiers: parsedBulkTiers,
                    quota: promoQuota,
                });
                if (!cancelled) setBulkPreviewData(res.data?.data || null);
            } catch {
                // Preview error (mis. range overlap saat mengetik) tidak
                // memunculkan toast; apply tetap memunculkan error backend.
                if (!cancelled) setBulkPreviewData(null);
            } finally {
                if (!cancelled) setBulkPreviewLoading(false);
            }
        }, 400);

        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, [promoMode, selectedSession, selectedSessionId, bulkSelectedProductIds, parsedBulkTiers, bulkQuota]);

    const handleAddSession = async (e) => {
        e.preventDefault();
        if (!newSession.title.trim()) return notifyError('Nama sesi wajib diisi');
        if (!newSession.startAt || !newSession.endAt) return notifyError('Jam mulai dan selesai wajib diisi');
        const startDate = new Date(newSession.startAt);
        const endDate = new Date(newSession.endAt);
        if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
            return notifyError('Waktu sesi tidak valid');
        }
        if (endDate <= startDate) {
            return notifyError('Jam selesai harus lebih besar dari jam mulai');
        }

        setIsSaving(true);
        try {
            const res = await api.createAdminFlashSale({
                title: newSession.title.trim(),
                startAt: startDate.toISOString(),
                endAt: endDate.toISOString(),
                isActive: true,
            });
            const created = res.data?.data;
            await fetchSessions({ selectId: created?.id });
            notifySuccess('Sesi jam Flash Sale ditambahkan');
        } catch (err) {
            notifyError(err.response?.data?.error || 'Gagal menambah sesi Flash Sale');
        } finally {
            setIsSaving(false);
        }
    };

    const handleToggleSessionActive = async (session) => {
        setIsSaving(true);
        try {
            await api.updateAdminFlashSale(session.id, { isActive: !session.isActive });
            await fetchSessions();
            notifySuccess('Status sesi diperbarui');
        } catch (err) {
            notifyError(err.response?.data?.error || 'Gagal memperbarui status sesi');
        } finally {
            setIsSaving(false);
        }
    };

    const startEditSession = (session) => {
        setEditingSessionId(session.id);
        setEditSessionForm({
            title: session.title || '',
            startAt: toLocalDatetimeInput(session.startAt),
            endAt: toLocalDatetimeInput(session.endAt),
        });
    };

    const cancelEditSession = () => {
        setEditingSessionId(null);
        setEditSessionForm({ title: '', startAt: '', endAt: '' });
    };

    const handleSaveSession = async (sessionId) => {
        if (!editSessionForm.title.trim()) return notifyError('Nama sesi wajib diisi');
        if (!editSessionForm.startAt || !editSessionForm.endAt) {
            return notifyError('Tanggal & jam mulai/selesai wajib diisi');
        }
        const startDate = new Date(editSessionForm.startAt);
        const endDate = new Date(editSessionForm.endAt);
        if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
            return notifyError('Format tanggal/jam tidak valid');
        }
        if (endDate <= startDate) {
            return notifyError('Waktu selesai harus lebih besar dari waktu mulai');
        }

        setIsSaving(true);
        try {
            await api.updateAdminFlashSale(sessionId, {
                title: editSessionForm.title.trim(),
                startAt: startDate.toISOString(),
                endAt: endDate.toISOString(),
            });
            await fetchSessions({ selectId: sessionId });
            cancelEditSession();
            notifySuccess('Jadwal sesi berhasil diperbarui');
        } catch (err) {
            notifyError(err.response?.data?.error || 'Gagal memperbarui jadwal sesi');
        } finally {
            setIsSaving(false);
        }
    };

    const handleDeleteSession = async (sessionId) => {
        const ok = await confirmAction({
            title: 'Hapus sesi Flash Sale?',
            text: 'Semua item promo di sesi jam ini akan ikut dihapus.',
            confirmText: 'Ya, Hapus',
            danger: true,
        });
        if (!ok) return;

        setIsSaving(true);
        try {
            await api.deleteAdminFlashSale(sessionId);
            await fetchSessions();
            setEditingItemId(null);
            notifySuccess('Sesi dihapus');
        } catch (err) {
            notifyError(err.response?.data?.error || 'Gagal menghapus sesi Flash Sale');
        } finally {
            setIsSaving(false);
        }
    };

    const handleAddItem = async (e) => {
        e.preventDefault();
        if (!selectedSession) return notifyError('Pilih atau buat sesi jam terlebih dahulu');
        if (!activeProduct || !activeVariant) return notifyError('Pilih produk dan varian');

        const basePrice = getVariantBasePrice(activeVariant);
        const normalPrice = Number(activeVariant.sell_price || activeVariant.price || 0);
        const promoMarkup = Number(flashMarkup);
        const promoPrice = computeFlashPriceFromMarkup(promoMarkup, basePrice);
        const promoQuota = Number(quota);

        if (flashMarkup === '' || !Number.isInteger(promoMarkup) || promoMarkup < 0) {
            return notifyError('Markup Flash Sale minimal Rp 0');
        }
        if (!Number.isInteger(promoPrice) || promoPrice < 1000) {
            return notifyError('Harga Flash Sale minimal Rp 1.000');
        }
        if (normalPrice > 0 && promoPrice >= normalPrice) {
            return notifyError('Harga Flash Sale harus lebih murah dari harga normal (kurangi markup)');
        }
        if (!Number.isInteger(promoQuota) || promoQuota < 1) return notifyError('Kuota minimal 1');

        setIsSaving(true);
        try {
            await api.addAdminFlashSaleItem(selectedSession.id, {
                productId: activeProduct.id,
                variantId: activeVariant.id,
                variantDbId: activeVariant.db_id,
                markup: promoMarkup,
                quota: promoQuota,
            });
            await fetchSessions();
            setFlashMarkup('');
            setSelectedVariantId('');
            setQuota('20');
            notifySuccess(`${activeProduct.name} (${activeVariant.name}) ditambahkan ke ${selectedSession.title}`);
        } catch (err) {
            notifyError(err.response?.data?.error || 'Gagal menambahkan item Flash Sale');
        } finally {
            setIsSaving(false);
        }
    };

    const handleRemoveItem = async (itemId) => {
        if (!selectedSession) return;
        setIsSaving(true);
        try {
            await api.deleteAdminFlashSaleItem(itemId);
            await fetchSessions();
            if (String(editingItemId) === String(itemId)) setEditingItemId(null);
            notifySuccess('Item dihapus dari sesi');
        } catch (err) {
            notifyError(err.response?.data?.error || 'Gagal menghapus item Flash Sale');
        } finally {
            setIsSaving(false);
        }
    };

    const startEditItem = (item) => {
        setEditingItemId(item.id);
        const basePrice = Number(item.basePrice ?? 0);
        const derivedMarkup = item.markup !== undefined && item.markup !== null
            ? Number(item.markup)
            : Number(item.flashPrice || 0) - basePrice;
        setEditMarkup(String(derivedMarkup));
        setEditQuota(String(item.quota));
    };

    const cancelEditItem = () => {
        setEditingItemId(null);
        setEditMarkup('');
        setEditQuota('');
        setEditingProductPromoId(null);
        setEditProductPromoMarkup('');
    };

    const handleSaveItem = async (item) => {
        const basePrice = Number(item.basePrice ?? 0);
        const nextMarkup = Number(editMarkup);
        const nextFlashPrice = computeFlashPriceFromMarkup(nextMarkup, basePrice);
        const nextQuota = Number(editQuota);

        if (editMarkup === '' || !Number.isInteger(nextMarkup) || nextMarkup < 0) {
            return notifyError('Markup Flash Sale minimal Rp 0');
        }
        if (!Number.isInteger(nextFlashPrice) || nextFlashPrice < 1000) {
            return notifyError('Harga Flash Sale minimal Rp 1.000');
        }
        if (nextFlashPrice >= Number(item.originalPrice || 0)) {
            return notifyError('Harga Flash Sale harus lebih murah dari harga normal (kurangi markup)');
        }
        if (!Number.isInteger(nextQuota) || nextQuota < 1) {
            return notifyError('Kuota minimal 1');
        }
        if (nextQuota < Number(item.sold || 0)) {
            return notifyError(`Kuota tidak boleh lebih kecil dari jumlah terjual (${item.sold})`);
        }

        setIsSaving(true);
        try {
            await api.updateAdminFlashSaleItem(item.id, { markup: nextMarkup, quota: nextQuota });
            await fetchSessions();
            cancelEditItem();
            notifySuccess('Markup & kuota Flash Sale diperbarui');
        } catch (err) {
            notifyError(err.response?.data?.error || 'Gagal memperbarui item Flash Sale');
        } finally {
            setIsSaving(false);
        }
    };

    const handleAddProductPromo = async (e) => {
        e.preventDefault();
        if (!selectedSession) return notifyError('Pilih atau buat sesi jam terlebih dahulu');
        if (!activeProduct) return notifyError('Pilih produk');

        const promoMarkup = Number(flashMarkup);
        if (flashMarkup === '' || !Number.isInteger(promoMarkup) || promoMarkup < 0) {
            return notifyError('Markup Promo minimal Rp 0');
        }
        if (activeVariants.length === 0) {
            return notifyError('Produk tidak memiliki varian yang bisa dipromosikan');
        }
        for (const v of activeVariants) {
            const promoPrice = computeFlashPriceFromMarkup(promoMarkup, getVariantBasePrice(v));
            const normalPrice = Number(v.sell_price || v.price || 0);
            if (!Number.isInteger(promoPrice) || promoPrice < 1000) {
                return notifyError(`Harga promo varian "${v.name}" minimal Rp 1.000 (naikkan markup)`);
            }
            if (normalPrice > 0 && promoPrice >= normalPrice) {
                return notifyError(`Harga promo varian "${v.name}" harus lebih murah dari harga normal (turunkan markup)`);
            }
        }

        setIsSaving(true);
        try {
            await api.addAdminFlashSaleProductPromo(selectedSession.id, {
                productId: activeProduct.id,
                promoMarkup,
            });
            await fetchSessions();
            setFlashMarkup('');
            setSelectedVariantId('');
            notifySuccess(`${activeProduct.name} (semua varian) ditambahkan ke ${selectedSession.title}`);
        } catch (err) {
            notifyError(err.response?.data?.error || 'Gagal menambahkan promo produk');
        } finally {
            setIsSaving(false);
        }
    };

    const handleSubmitPromo = (e) => {
        if (promoMode === 'product') return handleAddProductPromo(e);
        if (promoMode === 'bulk') return handleBulkAddItems(e);
        return handleAddItem(e);
    };

    const toggleBulkProduct = (productId) => {
        const idStr = String(productId);
        setBulkSelectedProductIds((prev) =>
            prev.includes(idStr) ? prev.filter((id) => id !== idStr) : [...prev, idStr]
        );
    };

    const selectAllBulkVisible = () => {
        const visibleIds = bulkFilteredProducts.map((p) => String(p.id));
        setBulkSelectedProductIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    };

    const clearBulkSelection = () => {
        setBulkSelectedProductIds([]);
    };

    const updateBulkTier = (tierId, field, value) => {
        setBulkTiers((prev) =>
            prev.map((t) => (t.id === tierId ? { ...t, [field]: value } : t))
        );
    };

    const addBulkTier = () => {
        const nextId = Date.now();
        setBulkTiers((prev) => [...prev, { id: nextId, min: '', max: '', markup: '' }]);
    };

    const removeBulkTier = (tierId) => {
        setBulkTiers((prev) => (prev.length > 1 ? prev.filter((t) => t.id !== tierId) : prev));
    };

    const handleBulkAddItems = async (e) => {
        e.preventDefault();
        if (!selectedSession) return notifyError('Pilih atau buat sesi jam terlebih dahulu');
        const promoQuota = Number(bulkQuota);
        if (!Number.isInteger(promoQuota) || promoQuota < 1) {
            return notifyError('Kuota per varian minimal 1');
        }
        if (bulkSelectedProductIds.length === 0) {
            return notifyError('Pilih minimal 1 produk terlebih dahulu');
        }
        if (parsedBulkTiers.length === 0) {
            return notifyError('Isi minimal 1 range harga yang valid');
        }
        if (bulkPreviewLoading || !bulkPreviewData) {
            return notifyError('Preview belum siap, tunggu sebentar');
        }
        if ((bulkPreviewData.matchedCount || 0) === 0) {
            return notifyError('Tidak ada varian yang cocok dengan range harga atau harga promo masih >= harga normal');
        }

        setIsSaving(true);
        try {
            const res = await api.addAdminFlashSaleRange(selectedSession.id, {
                productIds: bulkSelectedProductIds,
                tiers: parsedBulkTiers,
                quota: promoQuota,
            });
            const data = res.data?.data || {};
            const skippedText = (data.skippedCount || 0) > 0
                ? ` (${data.skippedCount} dilewati: ${formatSkippedReasons(data.skippedByReason)})`
                : '';
            notifySuccess(`${data.insertedCount || 0} varian berhasil ditambahkan ke ${selectedSession.title}${skippedText}`);
            setBulkPreviewData(null);
            await fetchSessions();
        } catch (err) {
            notifyError(err.response?.data?.error || 'Gagal menambahkan produk massal ke Flash Sale');
        } finally {
            setIsSaving(false);
        }
    };

    const startEditProductPromo = (promo) => {
        cancelEditItem();
        setEditingProductPromoId(promo.id);
        setEditProductPromoMarkup(String(promo.promoMarkup ?? 0));
    };

    const handleSaveProductPromo = async (promo) => {
        const nextMarkup = Number(editProductPromoMarkup);
        if (editProductPromoMarkup === '' || !Number.isInteger(nextMarkup) || nextMarkup < 0) {
            return notifyError('Markup Promo minimal Rp 0');
        }
        for (const v of promo.variants || []) {
            const promoPrice = computeFlashPriceFromMarkup(nextMarkup, Number(v.basePrice ?? 0));
            if (!Number.isInteger(promoPrice) || promoPrice < 1000) {
                return notifyError(`Harga promo varian "${v.variantName}" minimal Rp 1.000 (naikkan markup)`);
            }
            if (promoPrice >= Number(v.originalPrice || 0)) {
                return notifyError(`Harga promo varian "${v.variantName}" harus lebih murah dari harga normal (turunkan markup)`);
            }
        }

        setIsSaving(true);
        try {
            await api.updateAdminFlashSaleProductPromo(promo.id, { promoMarkup: nextMarkup });
            await fetchSessions();
            cancelEditItem();
            notifySuccess('Markup Promo Produk diperbarui');
        } catch (err) {
            notifyError(err.response?.data?.error || 'Gagal memperbarui promo produk');
        } finally {
            setIsSaving(false);
        }
    };

    const handleRemoveProductPromo = async (promoId) => {
        setIsSaving(true);
        try {
            await api.deleteAdminFlashSaleProductPromo(promoId);
            await fetchSessions();
            if (String(editingProductPromoId) === String(promoId)) cancelEditItem();
            notifySuccess('Promo produk dihapus dari sesi');
        } catch (err) {
            notifyError(err.response?.data?.error || 'Gagal menghapus promo produk');
        } finally {
            setIsSaving(false);
        }
    };

    const activeVariantBasePrice = getVariantBasePrice(activeVariant);
    const activeVariantNormalPrice = Number(activeVariant?.sell_price || activeVariant?.price || 0);
    const activeMarkupNumber = Number(flashMarkup);
    const previewFlashPrice = flashMarkup !== '' && Number.isFinite(activeMarkupNumber) && activeMarkupNumber >= 0
        ? computeFlashPriceFromMarkup(activeMarkupNumber, activeVariantBasePrice)
        : 0;
    const productPromoPreview = promoMode === 'product' && flashMarkup !== '' && Number.isFinite(activeMarkupNumber) && activeMarkupNumber >= 0
        ? activeVariants.map((v) => ({
            variant: v,
            flashPrice: computeFlashPriceFromMarkup(activeMarkupNumber, getVariantBasePrice(v)),
        }))
        : [];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                        <Zap className="text-purple-600 fill-amber-300" size={22} />
                        <span>Manajemen Flash Sale</span>
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                        Atur jadwal sesi per jam ala Shopee, pilih produk &amp; varian, lalu tentukan markup promo dan kuota — atau promo semua varian produk tanpa kuota.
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
                            disabled={isSaving}
                            className="w-full bg-purple-600 hover:bg-purple-700 disabled:opacity-60 text-white font-bold text-xs sm:text-sm py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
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

                        {loadingSessions ? (
                            <p className="text-xs text-slate-400 text-center py-6">Memuat sesi Flash Sale...</p>
                        ) : sessions.length === 0 ? (
                            <p className="text-xs text-slate-400 text-center py-6">Belum ada sesi Flash Sale.</p>
                        ) : (
                            <div className="space-y-2.5">
                                {sessions.map((s) => {
                                    const status = getSessionStatus(s);
                                    const badge = STATUS_BADGE[status] || STATUS_BADGE.inactive;
                                    const isSelected = String(selectedSession?.id) === String(s.id);
                                    const isEditingThisSession = String(editingSessionId) === String(s.id);

                                    return (
                                        <div
                                            key={s.id}
                                            onClick={() => {
                                                if (!isEditingThisSession) {
                                                    setSelectedSessionId(s.id);
                                                    cancelEditItem();
                                                }
                                            }}
                                            className={`p-3.5 rounded-xl border transition-all ${
                                                isEditingThisSession ? 'cursor-default' : 'cursor-pointer'
                                            } ${
                                                isSelected
                                                    ? 'border-purple-500 bg-purple-50/50 ring-1 ring-purple-500/20'
                                                    : 'border-slate-200 hover:border-purple-300 bg-white'
                                            }`}
                                        >
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="min-w-0">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <span className="text-xs sm:text-sm font-extrabold text-slate-900">{s.title}</span>
                                                        <span className={`text-[9.5px] font-bold px-2 py-0.5 rounded-full border ${badge.cls}`}>
                                                            {badge.label}
                                                        </span>
                                                    </div>
                                                    <p className="text-[11px] text-slate-500 mt-1 font-mono">
                                                        {formatSessionDateLabel(s.startAt)} · {formatSessionHourRange(s)} · {(s.items || []).length + (s.productPromos || []).length} produk
                                                    </p>
                                                </div>

                                                <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                                                    <button
                                                        type="button"
                                                        disabled={isSaving}
                                                        onClick={() => isEditingThisSession ? cancelEditSession() : startEditSession(s)}
                                                        title="Edit tanggal & jam sesi"
                                                        className={`p-1.5 rounded-lg border transition-colors cursor-pointer disabled:opacity-50 ${
                                                            isEditingThisSession
                                                                ? 'bg-purple-600 text-white border-purple-600'
                                                                : 'bg-purple-50 text-purple-600 border-purple-200 hover:bg-purple-100'
                                                        }`}
                                                    >
                                                        <Pencil size={13} />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        disabled={isSaving}
                                                        onClick={() => handleToggleSessionActive(s)}
                                                        title={s.isActive ? 'Nonaktifkan sesi' : 'Aktifkan sesi'}
                                                        className={`p-1.5 rounded-lg border transition-colors cursor-pointer disabled:opacity-50 ${
                                                            s.isActive
                                                                ? 'bg-emerald-50 text-emerald-600 border-emerald-200 hover:bg-emerald-100'
                                                                : 'bg-slate-50 text-slate-400 border-slate-200 hover:bg-slate-100'
                                                        }`}
                                                    >
                                                        <Power size={13} />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        disabled={isSaving}
                                                        onClick={() => handleDeleteSession(s.id)}
                                                        title="Hapus sesi"
                                                        className="p-1.5 rounded-lg bg-rose-50 text-rose-600 border border-rose-200 hover:bg-rose-100 transition-colors cursor-pointer disabled:opacity-50"
                                                    >
                                                        <Trash2 size={13} />
                                                    </button>
                                                </div>
                                            </div>

                                            {isEditingThisSession && (
                                                <div
                                                    onClick={(e) => e.stopPropagation()}
                                                    className="mt-3 pt-3 border-t border-purple-200/70 space-y-2.5"
                                                >
                                                    <div>
                                                        <label className="block text-[10.5px] font-semibold text-slate-600 mb-1">
                                                            Nama / Label Sesi
                                                        </label>
                                                        <input
                                                            type="text"
                                                            value={editSessionForm.title}
                                                            onChange={(e) => setEditSessionForm((prev) => ({ ...prev, title: e.target.value }))}
                                                            className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-purple-500"
                                                        />
                                                    </div>
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                                        <div>
                                                            <label className="block text-[10.5px] font-semibold text-slate-600 mb-1">
                                                                Tanggal &amp; Jam Mulai
                                                            </label>
                                                            <input
                                                                type="datetime-local"
                                                                value={editSessionForm.startAt}
                                                                onChange={(e) => setEditSessionForm((prev) => ({ ...prev, startAt: e.target.value }))}
                                                                className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-[11px] text-slate-800 focus:outline-none focus:border-purple-500"
                                                            />
                                                        </div>
                                                        <div>
                                                            <label className="block text-[10.5px] font-semibold text-slate-600 mb-1">
                                                                Tanggal &amp; Jam Selesai
                                                            </label>
                                                            <input
                                                                type="datetime-local"
                                                                value={editSessionForm.endAt}
                                                                onChange={(e) => setEditSessionForm((prev) => ({ ...prev, endAt: e.target.value }))}
                                                                className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-[11px] text-slate-800 focus:outline-none focus:border-purple-500"
                                                            />
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center justify-end gap-1.5 pt-1">
                                                        <button
                                                            type="button"
                                                            disabled={isSaving}
                                                            onClick={cancelEditSession}
                                                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-[11px] font-bold cursor-pointer"
                                                        >
                                                            <X size={12} /> Batal
                                                        </button>
                                                        <button
                                                            type="button"
                                                            disabled={isSaving}
                                                            onClick={() => handleSaveSession(s.id)}
                                                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white text-[11px] font-bold cursor-pointer"
                                                        >
                                                            <Check size={12} /> Simpan Jadwal
                                                        </button>
                                                    </div>
                                                </div>
                                            )}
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
                            <form onSubmit={handleSubmitPromo} className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs space-y-4">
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

                                <div>
                                    <div className="grid grid-cols-3 gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setPromoMode('variant')}
                                            className={`py-2 px-2 rounded-xl text-[11px] sm:text-xs font-bold border transition-colors cursor-pointer ${promoMode === 'variant' ? 'bg-purple-600 text-white border-purple-600' : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-purple-300'}`}
                                        >
                                            Varian Tertentu
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setPromoMode('product')}
                                            className={`py-2 px-2 rounded-xl text-[11px] sm:text-xs font-bold border transition-colors cursor-pointer ${promoMode === 'product' ? 'bg-purple-600 text-white border-purple-600' : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-purple-300'}`}
                                        >
                                            Semua Varian Produk
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setPromoMode('bulk')}
                                            className={`py-2 px-2 rounded-xl text-[11px] sm:text-xs font-bold border transition-colors cursor-pointer ${promoMode === 'bulk' ? 'bg-purple-600 text-white border-purple-600' : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-purple-300'}`}
                                        >
                                            Massal / Range Harga
                                        </button>
                                    </div>
                                    <p className="text-[10px] text-slate-400 mt-1.5">
                                        {promoMode === 'bulk'
                                            ? 'Pilih banyak produk sekaligus (misal semua E-Wallet), lalu atur markup bertingkat sesuai range harga nominalnya.'
                                            : promoMode === 'product'
                                                ? 'Satu markup promo berlaku untuk semua varian produk ini, tanpa kuota. Harga normal tidak berubah.'
                                                : 'Harga promo hanya untuk satu varian terpilih, dengan kuota terbatas.'}
                                    </p>
                                </div>

                                {promoMode === 'bulk' ? (
                                    <div className="space-y-4">
                                        {/* 1. Filter Kategori & Multi-Pilih Produk */}
                                        <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-3.5 space-y-3">
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <span className="text-xs font-bold text-slate-800">
                                                    1. Pilih Produk ({bulkSelectedProductIds.length} dipilih)
                                                </span>
                                                <div className="flex items-center gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={selectAllBulkVisible}
                                                        className="text-[10.5px] font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 px-2.5 py-1 rounded-lg cursor-pointer"
                                                    >
                                                        Pilih Semua ({bulkFilteredProducts.length})
                                                    </button>
                                                    {bulkSelectedProductIds.length > 0 && (
                                                        <button
                                                            type="button"
                                                            onClick={clearBulkSelection}
                                                            className="text-[10.5px] font-bold text-slate-600 bg-white hover:bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-lg cursor-pointer"
                                                        >
                                                            Reset
                                                        </button>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap items-center gap-1.5">
                                                {['E-Wallet', 'Aplikasi Premium', 'Game', 'Semua'].map((cat) => (
                                                    <button
                                                        key={cat}
                                                        type="button"
                                                        onClick={() => setBulkCategoryFilter(cat)}
                                                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                                                            bulkCategoryFilter === cat
                                                                ? 'bg-purple-600 text-white border-purple-600'
                                                                : 'bg-white text-slate-600 border-slate-200 hover:border-purple-300'
                                                        }`}
                                                    >
                                                        {cat}
                                                    </button>
                                                ))}
                                            </div>

                                            <div className="relative">
                                                <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                                <input
                                                    type="text"
                                                    value={bulkSearch}
                                                    onChange={(e) => setBulkSearch(e.target.value)}
                                                    placeholder="Cari produk di kategori ini..."
                                                    className="w-full bg-white border border-slate-200 rounded-xl pl-8 pr-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-purple-500"
                                                />
                                            </div>

                                            <div className="max-h-44 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-1.5 pr-1">
                                                {bulkFilteredProducts.map((p) => {
                                                    const isChecked = bulkSelectedProductIds.includes(String(p.id));
                                                    const varCount = getEligibleVariants(p).length;
                                                    return (
                                                        <label
                                                            key={p.id}
                                                            className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-xs cursor-pointer transition-colors ${
                                                                isChecked
                                                                    ? 'bg-purple-50 border-purple-400 text-purple-950 font-bold'
                                                                    : 'bg-white border-slate-200/80 text-slate-700 hover:border-purple-200'
                                                            }`}
                                                        >
                                                            <div className="flex items-center gap-2 min-w-0">
                                                                <input
                                                                    type="checkbox"
                                                                    checked={isChecked}
                                                                    onChange={() => toggleBulkProduct(p.id)}
                                                                    className="w-3.5 h-3.5 text-purple-600 rounded border-slate-300 focus:ring-purple-500"
                                                                />
                                                                <span className="truncate">{p.name}</span>
                                                            </div>
                                                            <span className="text-[10px] text-slate-400 shrink-0">
                                                                {varCount} var
                                                            </span>
                                                        </label>
                                                    );
                                                })}
                                                {bulkFilteredProducts.length === 0 && (
                                                    <p className="col-span-2 text-center text-[11px] text-slate-400 py-4">
                                                        Tidak ada produk di filter ini.
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        {/* 2. Aturan Markup per Range Harga Dasar */}
                                        <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-3.5 space-y-2.5">
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="text-xs font-bold text-slate-800">
                                                    2. Aturan Markup per Range Harga Dasar
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={addBulkTier}
                                                    className="inline-flex items-center gap-1 text-[10.5px] font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 px-2.5 py-1 rounded-lg cursor-pointer"
                                                >
                                                    <Plus size={12} /> Tambah Range
                                                </button>
                                            </div>

                                            <div className="space-y-2">
                                                {bulkTiers.map((tier, idx) => (
                                                    <div key={tier.id} className="grid grid-cols-12 gap-1.5 items-center">
                                                        <div className="col-span-4">
                                                            {idx === 0 && <span className="block text-[10px] text-slate-400 mb-0.5">Dari (Rp)</span>}
                                                            <input
                                                                type="number"
                                                                min="0"
                                                                value={tier.min}
                                                                onChange={(e) => updateBulkTier(tier.id, 'min', e.target.value)}
                                                                placeholder="1000"
                                                                className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-purple-500"
                                                            />
                                                        </div>
                                                        <div className="col-span-4">
                                                            {idx === 0 && <span className="block text-[10px] text-slate-400 mb-0.5">Sampai (Rp)</span>}
                                                            <input
                                                                type="number"
                                                                min="0"
                                                                value={tier.max}
                                                                onChange={(e) => updateBulkTier(tier.id, 'max', e.target.value)}
                                                                placeholder="20000"
                                                                className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-purple-500"
                                                            />
                                                        </div>
                                                        <div className="col-span-3">
                                                            {idx === 0 && <span className="block text-[10px] text-slate-400 mb-0.5">Untung/Markup</span>}
                                                            <input
                                                                type="number"
                                                                min="0"
                                                                value={tier.markup}
                                                                onChange={(e) => updateBulkTier(tier.id, 'markup', e.target.value)}
                                                                placeholder="500"
                                                                className="w-full bg-white border border-purple-200 rounded-lg px-2.5 py-1.5 text-xs font-bold text-purple-700 focus:outline-none focus:border-purple-500"
                                                            />
                                                        </div>
                                                        <div className="col-span-1 flex justify-end">
                                                            <button
                                                                type="button"
                                                                onClick={() => removeBulkTier(tier.id)}
                                                                disabled={bulkTiers.length <= 1}
                                                                className={`p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 disabled:opacity-30 cursor-pointer ${idx === 0 ? 'mt-4' : ''}`}
                                                                title="Hapus baris"
                                                            >
                                                                <Trash2 size={13} />
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>

                                            <div className="pt-1 flex items-center justify-between gap-3">
                                                <label className="text-xs font-semibold text-slate-600">
                                                    Kuota per Varian
                                                </label>
                                                <input
                                                    type="number"
                                                    min="1"
                                                    value={bulkQuota}
                                                    onChange={(e) => setBulkQuota(e.target.value)}
                                                    className="w-28 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-purple-500"
                                                />
                                            </div>
                                        </div>

                                        {/* 3. Ringkasan Preview Massal (dihitung backend) */}
                                        <div className="bg-purple-50/70 border border-purple-200/80 rounded-xl p-3 text-xs flex flex-wrap items-center justify-between gap-2">
                                            <span className="text-purple-900">
                                                {bulkPreviewLoading ? (
                                                    'Menghitung preview di server…'
                                                ) : (
                                                    <>
                                                        Siap masuk: <strong>{bulkPreviewData?.matchedCount || 0} varian</strong> dari{' '}
                                                        <strong>{bulkPreviewData?.productCount || 0} produk</strong>
                                                    </>
                                                )}
                                            </span>
                                            {bulkPreviewData?.skippedCount > 0 && (
                                                <span className="text-[11px] text-amber-700 font-semibold">
                                                    ({bulkPreviewData.skippedCount} dilewati: {formatSkippedReasons(bulkPreviewData.skippedByReason)})
                                                </span>
                                            )}
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={isSaving || bulkPreviewLoading || !(bulkPreviewData?.matchedCount > 0)}
                                            className="w-full bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-bold text-xs sm:text-sm py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                                        >
                                            <Plus size={16} />
                                            {isSaving
                                                ? 'Menyimpan…'
                                                : `Tambahkan Massal (${bulkPreviewData?.matchedCount || 0} Varian)`}
                                        </button>
                                    </div>
                                ) : (
                                <>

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
                                                setFlashMarkup('');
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

                                    {promoMode === 'variant' ? (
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
                                    ) : (
                                        <div>
                                            <label className="block text-xs font-semibold text-slate-600 mb-1">Target Promo</label>
                                            <div className="w-full bg-purple-50/70 border border-purple-200/70 rounded-xl px-3.5 py-2.5 text-xs text-purple-900">
                                                {activeProduct
                                                    ? <>Semua varian <span className="font-bold">{activeProduct.name}</span> ({activeVariants.length} varian)</>
                                                    : 'Pilih produk terlebih dahulu'}
                                            </div>
                                        </div>
                                    )}

                                    <div>
                                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                                            {promoMode === 'product' ? 'Markup Promo Produk' : 'Markup Flash Sale'}
                                            {promoMode === 'variant' && activeVariant ? ` (Dasar: ${formatRp(activeVariantBasePrice)} · Normal: ${formatRp(activeVariantNormalPrice)})` : ''}
                                            {promoMode === 'product' && activeProduct ? ` (${activeVariants.length} varian)` : ''}
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            value={flashMarkup}
                                            onChange={(e) => setFlashMarkup(e.target.value)}
                                            placeholder="Contoh: 5000"
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-purple-500"
                                        />
                                        <p className="text-[10px] text-slate-400 mt-1">
                                            {promoMode === 'product'
                                                ? `Harga Promo tiap varian = Harga Dasar + Markup Promo. Harga normal tetap dikelola di menu Produk (Markup), tidak diubah di sini.`
                                                : <>Harga Flash Sale = Harga Dasar + Markup{previewFlashPrice > 0 ? ` (${formatRp(previewFlashPrice)})` : ''}. Harga normal tetap dikelola di menu Produk (Markup), tidak diubah di sini.</>}
                                        </p>
                                    </div>

                                    {promoMode === 'variant' ? (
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
                                    ) : (
                                        <div>
                                            <label className="block text-xs font-semibold text-slate-600 mb-1">Kuota Promo</label>
                                            <div className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-500">
                                                Tanpa kuota (unlimited)
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {promoMode === 'product' && activeProduct && productPromoPreview.length > 0 && (
                                    <div className="bg-purple-50/60 border border-purple-200/70 rounded-xl p-3.5">
                                        <p className="text-[11px] font-bold text-purple-900 mb-2">
                                            Preview harga promo — {activeProduct.name}
                                        </p>
                                        <div className="space-y-1 max-h-44 overflow-y-auto pr-1">
                                            {productPromoPreview.map(({ variant: v, flashPrice }) => (
                                                <div key={v.id} className="flex items-center justify-between gap-2 text-[11px]">
                                                    <span className="text-slate-600 truncate">{v.name}</span>
                                                    <span className="shrink-0">
                                                        <span className="text-slate-400 line-through mr-1.5">{formatRp(v.sell_price || v.price || 0)}</span>
                                                        <span className="font-bold text-purple-700">{formatRp(flashPrice)}</span>
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    disabled={isSaving}
                                    className="w-full bg-purple-600 hover:bg-purple-700 disabled:opacity-60 text-white font-bold text-xs sm:text-sm py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                                >
                                    <Plus size={16} /> {promoMode === 'product' ? 'Tambahkan Promo Produk ke Sesi Ini' : 'Tambahkan ke Sesi Ini'}
                                </button>
                                </>
                                )}
                            </form>

                            {/* Daftar Item di Sesi Ini */}
                            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs">
                                <h3 className="text-sm font-extrabold text-slate-900 mb-3">
                                    Produk di {selectedSession.title} ({(selectedSession.items || []).length + (selectedSession.productPromos || []).length})
                                </h3>

                                {(selectedSession.items || []).length === 0 && (selectedSession.productPromos || []).length === 0 ? (
                                    <p className="text-xs text-slate-400 text-center py-8 border border-dashed border-slate-200 rounded-xl">
                                        Belum ada produk di sesi ini. Tambahkan produk dari form di atas.
                                    </p>
                                ) : (
                                    <div className="divide-y divide-slate-100">
                                        {(selectedSession.productPromos || []).map((promo) => {
                                            const promoVariants = promo.variants || [];
                                            const cheapest = promoVariants.reduce(
                                                (min, v) => (!min || v.flashPrice < min.flashPrice ? v : min),
                                                null
                                            );
                                            const isEditingPromo = String(editingProductPromoId) === String(promo.id);
                                            const editPromoMarkupNumber = Number(editProductPromoMarkup);
                                            const editPromoPreviewMin = promoVariants.length > 0 && editProductPromoMarkup !== '' && Number.isFinite(editPromoMarkupNumber) && editPromoMarkupNumber >= 0
                                                ? Math.min(...promoVariants.map((v) => computeFlashPriceFromMarkup(editPromoMarkupNumber, Number(v.basePrice ?? 0))))
                                                : 0;
                                            return (
                                                <div key={`promo-${promo.id}`} className="py-3 flex items-center justify-between gap-3">
                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex items-center gap-2">
                                                            <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                                                                {promo.productName}
                                                            </p>
                                                            <span className="text-[9.5px] font-extrabold bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded shrink-0">
                                                                Semua Varian
                                                            </span>
                                                        </div>
                                                        <p className="text-[11px] text-slate-500 truncate">
                                                            {promoVariants.length} varian · Mulai {cheapest ? formatRp(cheapest.flashPrice) : '—'}
                                                        </p>

                                                        {isEditingPromo ? (
                                                            <div className="flex flex-wrap items-center gap-2 mt-2">
                                                                <div>
                                                                    <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                                                                        Markup Promo (semua varian)
                                                                    </label>
                                                                    <input
                                                                        type="number"
                                                                        min="0"
                                                                        value={editProductPromoMarkup}
                                                                        onChange={(e) => setEditProductPromoMarkup(e.target.value)}
                                                                        className="w-28 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-purple-500"
                                                                    />
                                                                    <p className="text-[9.5px] text-slate-400 mt-0.5">
                                                                        Mulai: {formatRp(editPromoPreviewMin)} · Harga promo = harga dasar + markup
                                                                    </p>
                                                                </div>
                                                                <div className="flex items-end gap-1 self-end">
                                                                    <button
                                                                        type="button"
                                                                        disabled={isSaving}
                                                                        onClick={() => handleSaveProductPromo(promo)}
                                                                        title="Simpan perubahan"
                                                                        className="p-2 rounded-xl bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border border-emerald-200 transition-colors shrink-0 cursor-pointer disabled:opacity-50"
                                                                    >
                                                                        <Check size={14} />
                                                                    </button>
                                                                    <button
                                                                        type="button"
                                                                        disabled={isSaving}
                                                                        onClick={cancelEditItem}
                                                                        title="Batal"
                                                                        className="p-2 rounded-xl bg-slate-50 text-slate-500 hover:bg-slate-100 border border-slate-200 transition-colors shrink-0 cursor-pointer disabled:opacity-50"
                                                                    >
                                                                        <X size={14} />
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <div className="flex flex-wrap items-center gap-2 mt-1 text-xs">
                                                                <span className="text-[10.5px] text-slate-500">Markup Promo {formatRp(promo.promoMarkup ?? 0)}</span>
                                                                <span className="text-[10.5px] text-slate-500">· Tanpa kuota</span>
                                                                {cheapest && (
                                                                    <span className="text-[10.5px] text-slate-500">
                                                                        · Normal mulai <span className="line-through">{formatRp(cheapest.originalPrice)}</span>
                                                                    </span>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>

                                                    <div className="flex items-center gap-1 shrink-0">
                                                        {!isEditingPromo && (
                                                            <button
                                                                type="button"
                                                                disabled={isSaving}
                                                                onClick={() => startEditProductPromo(promo)}
                                                                className="p-2 rounded-xl bg-purple-50 text-purple-600 hover:bg-purple-100 border border-purple-200 transition-colors shrink-0 cursor-pointer disabled:opacity-50"
                                                                title="Edit markup promo"
                                                            >
                                                                <Pencil size={14} />
                                                            </button>
                                                        )}
                                                        <button
                                                            type="button"
                                                            disabled={isSaving}
                                                            onClick={() => handleRemoveProductPromo(promo.id)}
                                                            className="p-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200 transition-colors shrink-0 cursor-pointer disabled:opacity-50"
                                                            title="Hapus promo produk"
                                                        >
                                                            <Trash2 size={14} />
                                                        </button>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                        {selectedSession.items.map((item) => {
                                            const disc = item.originalPrice > item.flashPrice
                                                ? Math.round(((item.originalPrice - item.flashPrice) / item.originalPrice) * 100)
                                                : 0;
                                            const isEditing = String(editingItemId) === String(item.id);
                                            const editBasePrice = Number(item.basePrice ?? 0);
                                            const editMarkupNumber = Number(editMarkup);
                                            const editPreviewFlashPrice = editMarkup !== '' && Number.isFinite(editMarkupNumber) && editMarkupNumber >= 0
                                                ? computeFlashPriceFromMarkup(editMarkupNumber, editBasePrice)
                                                : 0;
                                            return (
                                                <div key={item.id} className="py-3 flex items-center justify-between gap-3">
                                                    <div className="min-w-0 flex-1">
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

                                                        {isEditing ? (
                                                            <div className="flex flex-wrap items-center gap-2 mt-2">
                                                                <div>
                                                                    <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                                                                        Markup (Dasar: {formatRp(editBasePrice)})
                                                                    </label>
                                                                    <input
                                                                        type="number"
                                                                        min="0"
                                                                        value={editMarkup}
                                                                        onChange={(e) => setEditMarkup(e.target.value)}
                                                                        className="w-28 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-purple-500"
                                                                    />
                                                                    <p className="text-[9.5px] text-slate-400 mt-0.5">
                                                                        Flash: {formatRp(editPreviewFlashPrice)} · Normal: {formatRp(item.originalPrice)}
                                                                    </p>
                                                                </div>
                                                                <div>
                                                                    <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                                                                        Kuota (Terjual: {item.sold})
                                                                    </label>
                                                                    <input
                                                                        type="number"
                                                                        min={Math.max(1, Number(item.sold || 0))}
                                                                        value={editQuota}
                                                                        onChange={(e) => setEditQuota(e.target.value)}
                                                                        className="w-24 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-purple-500"
                                                                    />
                                                                </div>
                                                                <div className="flex items-end gap-1 self-end">
                                                                    <button
                                                                        type="button"
                                                                        disabled={isSaving}
                                                                        onClick={() => handleSaveItem(item)}
                                                                        title="Simpan perubahan"
                                                                        className="p-2 rounded-xl bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border border-emerald-200 transition-colors shrink-0 cursor-pointer disabled:opacity-50"
                                                                    >
                                                                        <Check size={14} />
                                                                    </button>
                                                                    <button
                                                                        type="button"
                                                                        disabled={isSaving}
                                                                        onClick={cancelEditItem}
                                                                        title="Batal"
                                                                        className="p-2 rounded-xl bg-slate-50 text-slate-500 hover:bg-slate-100 border border-slate-200 transition-colors shrink-0 cursor-pointer disabled:opacity-50"
                                                                    >
                                                                        <X size={14} />
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <div className="flex flex-wrap items-center gap-2 mt-1 text-xs">
                                                                <span className="text-slate-400 line-through">{formatRp(item.originalPrice)}</span>
                                                                <span className="font-extrabold text-purple-700">{formatRp(item.flashPrice)}</span>
                                                                <span className="text-[10.5px] text-slate-500">· Markup {formatRp(item.markup ?? 0)}</span>
                                                                <span className="text-[10.5px] text-slate-500">· Kuota {item.sold}/{item.quota}</span>
                                                            </div>
                                                        )}
                                                    </div>

                                                    <div className="flex items-center gap-1 shrink-0">
                                                        {!isEditing && (
                                                            <button
                                                                type="button"
                                                                disabled={isSaving}
                                                                onClick={() => startEditItem(item)}
                                                                className="p-2 rounded-xl bg-purple-50 text-purple-600 hover:bg-purple-100 border border-purple-200 transition-colors shrink-0 cursor-pointer disabled:opacity-50"
                                                                title="Edit markup & kuota"
                                                            >
                                                                <Pencil size={14} />
                                                            </button>
                                                        )}
                                                        <button
                                                            type="button"
                                                            disabled={isSaving}
                                                            onClick={() => handleRemoveItem(item.id)}
                                                            className="p-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200 transition-colors shrink-0 cursor-pointer disabled:opacity-50"
                                                            title="Hapus item"
                                                        >
                                                            <Trash2 size={14} />
                                                        </button>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        </>
                    ) : (
                        <div className="bg-white border border-slate-200/80 rounded-2xl p-8 text-center text-xs text-slate-500">
                            {loadingSessions ? 'Memuat sesi Flash Sale...' : 'Pilih atau buat sesi jam terlebih dahulu di sebelah kiri.'}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default FlashSaleTab;

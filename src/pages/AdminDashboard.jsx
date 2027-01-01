import { useState, useEffect, useCallback } from 'react';
import { AnimatePresence } from 'framer-motion';
import { AlertCircle, Loader2 } from 'lucide-react';
import api from '../api';
import { notifySuccess, notifyError, notifyWarning, confirmAction } from '../utils/notify';
import { isTokenExpired } from '../utils/authUtils';

import AdminSidebar from '../components/admin/AdminSidebar';
import AdminLoginForm from '../components/admin/AdminLoginForm';
import DashboardTab from '../components/admin/DashboardTab';
import SekalipayTab from '../components/admin/SekalipayTab';
import RevenueTab from '../components/admin/RevenueTab';
import ProductsTab from '../components/admin/ProductsTab';
import ProductModal from '../components/admin/ProductModal';
import VariantNoteModal from '../components/admin/VariantNoteModal';
import OrdersTab from '../components/admin/OrdersTab';
import OrderModal from '../components/admin/OrderModal';
import SettingsTab from '../components/admin/SettingsTab';
import FeaturedTab from '../components/admin/FeaturedTab';
import FlashSaleTab from '../components/admin/FlashSaleTab';
import OkeconnectTab from '../components/admin/OkeconnectTab';
import MeloTab from '../components/admin/MeloTab';
import UsersTab from '../components/admin/UsersTab';
import TransactionsTab from '../components/admin/TransactionsTab';
import TicketsTab from '../components/admin/TicketsTab';
import NotificationTab from '../components/admin/NotificationTab';
import DailyReportTab from '../components/admin/DailyReportTab';

const ACTIVE_TAB_STORAGE_KEY = 'adminActiveTab';
const VALID_TABS = [
    'dashboard', 'revenue', 'laporan',
    'sekalipay', 'okeconnect', 'melo', 'featured', 'flashsale', 'products',
    'orders', 'transactions', 'tickets', 'notifikasi',
    'users', 'settings',
];

const readStoredTab = () => {
    try {
        const stored = localStorage.getItem(ACTIVE_TAB_STORAGE_KEY);
        return VALID_TABS.includes(stored) ? stored : 'dashboard';
    } catch {
        return 'dashboard';
    }
};

const clearStoredTab = () => {
    try {
        localStorage.removeItem(ACTIVE_TAB_STORAGE_KEY);
    } catch { /* storage tidak tersedia */ }
};

const getCanonicalProductGroup = (name) => {
    if (!name) return '';
    return name
        .toLowerCase()
        .replace(/\(okeconnect\)|\(sekalipay\)|\(melo\)|\(fincloud\)/gi, '')
        .replace(/^top\s*up\s*(saldo)?\s*/i, '')
        .replace(/^topup\s*(saldo)?\s*/i, '')
        .replace(/^saldo\s+/i, '')
        .replace(/^tpg\s+/i, '')
        .replace(/^diamond\s+/i, '')
        .replace(/driver|customer|promo|entitas|admin|belum admin/gi, '')
        .replace(/[^a-z0-9]/g, '')
        .trim();
};

const AdminDashboard = () => {
    const [isLogin, setIsLogin] = useState(false);
    const [loginData, setLoginData] = useState({ username: '', password: '' });
    const [showLoginPassword, setShowLoginPassword] = useState(false);
    const [activeTab, setActiveTab] = useState(readStoredTab);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    // Data states
    const [orders, setOrders] = useState([]);
    const [services, setServices] = useState([]);
    const [settings, setSettings] = useState({});
    const [sekalipayProducts, setSekalipayProducts] = useState([]);
    const [sekalipayBalance, setSekalipayBalance] = useState(null);
    const [sekalipaySync, setSekalipaySync] = useState(null);
    const [sekalipayLoading, setSekalipayLoading] = useState(false);
    const [sekalipaySearch, setSekalipaySearch] = useState('');
    const [okeconnectProducts, setOkeconnectProducts] = useState([]);
    const [okeconnectPostpaidProducts, setOkeconnectPostpaidProducts] = useState([]);
    const [okeconnectBalance, setOkeconnectBalance] = useState(null);
    const [okeconnectSync, setOkeconnectSync] = useState(null);
    const [okeconnectPostpaidSync, setOkeconnectPostpaidSync] = useState(null);
    const [okeconnectLoading, setOkeconnectLoading] = useState(false);
    const [okeconnectSearch, setOkeconnectSearch] = useState('');
    const [meloProducts, setMeloProducts] = useState([]);
    const [meloBalance, setMeloBalance] = useState(null);
    const [meloSync, setMeloSync] = useState(null);
    const [meloLoading, setMeloLoading] = useState(false);
    const [meloSearch, setMeloSearch] = useState('');
    const [expandedProduct, setExpandedProduct] = useState(null);
    const [syncInProgress, setSyncInProgress] = useState(false);
    const [featuredProducts, setFeaturedProducts] = useState([]);
    const [featuredLoading, setFeaturedLoading] = useState(false);
    const [error] = useState(null);
    const [loading, setLoading] = useState(true);


    // Modal states
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [isAddingProduct, setIsAddingProduct] = useState(false);
    const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
    const [editingOrder, setEditingOrder] = useState(null);
    const [noteTarget, setNoteTarget] = useState(null);

    // Password change
    const [passwordData, setPasswordData] = useState({ current_password: '', new_password: '', confirm_password: '' });

    const [orderRefreshCounter, setOrderRefreshCounter] = useState(0);

    const fetchOrders = async () => {
        try {
            const res = await api.get('/orders/stats');
            setOrders(Array.isArray(res.data) ? res.data : (res.data.orders || []));
        } catch (e) { console.error('Gagal fetch orders stats:', e); }
    };

    const fetchServices = async () => {
        try { const res = await api.get('/services'); setServices(res.data); }
        catch (e) { console.error('Gagal fetch services:', e); }
    };

    const fetchSettings = async () => {
        try { const res = await api.getAdminSettings(); setSettings(res.data); }
        catch (e) { console.error('Gagal fetch settings:', e); }
    };

    const fetchSekalipay = useCallback(async () => {
        setSekalipayLoading(true);
        try {
            const [prodRes, balRes, syncRes] = await Promise.all([
                api.getAdminProducts({ vendor: 'sekalipay' }).catch(() => ({ data: [] })),
                api.getAdminBalance('sekalipay').catch(() => ({ data: null })),
                api.getAdminSyncStatus('sekalipay').catch(() => ({ data: null }))
            ]);
            setSekalipayProducts(prodRes.data || []);
            setSekalipayBalance(balRes.data?.data || balRes.data);
            setSekalipaySync(syncRes.data?.lastSync || syncRes.data);
        } catch (e) { console.error('Gagal fetch sekalipay:', e); }
        setSekalipayLoading(false);
    }, []);

    const fetchOkeconnect = useCallback(async () => {
        setOkeconnectLoading(true);
        try {
            const [prepaidRes, postpaidRes, balRes, syncRes, postpaidSyncRes] = await Promise.all([
                api.getAdminProducts({ vendor: 'okeconnect', product_type: 'prepaid' }).catch(() => ({ data: [] })),
                api.getAdminProducts({ vendor: 'okeconnect', product_type: 'postpaid' }).catch(() => ({ data: [] })),
                api.getAdminBalance('okeconnect').catch(() => ({ data: null })),
                api.getAdminSyncStatus('okeconnect', 'prepaid').catch(() => ({ data: null })),
                api.getAdminSyncStatus('okeconnect', 'postpaid').catch(() => ({ data: null }))
            ]);
            setOkeconnectProducts(prepaidRes.data || []);
            setOkeconnectPostpaidProducts(postpaidRes.data || []);
            setOkeconnectBalance(balRes.data?.data || balRes.data);
            setOkeconnectSync(syncRes.data?.lastSync || syncRes.data);
            setOkeconnectPostpaidSync(postpaidSyncRes.data?.lastSync || postpaidSyncRes.data);
        } catch (e) { console.error('Gagal fetch okeconnect:', e); }
        setOkeconnectLoading(false);
    }, []);

    const fetchMelo = useCallback(async () => {
        setMeloLoading(true);
        try {
            const [prodRes, balRes, syncRes] = await Promise.all([
                api.getAdminProducts({ vendor: 'melo' }).catch(() => ({ data: [] })),
                api.getAdminBalance('melo').catch(() => ({ data: null })),
                api.getAdminSyncStatus('melo').catch(() => ({ data: null }))
            ]);
            setMeloProducts(prodRes.data || []);
            setMeloBalance(balRes.data?.data || balRes.data);
            setMeloSync(syncRes.data?.lastSync || syncRes.data);
        } catch (e) { console.error('Gagal fetch melo:', e); }
        setMeloLoading(false);
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            await Promise.all([fetchOrders(), fetchServices(), fetchSettings()]);
            if (activeTab === 'sekalipay') await fetchSekalipay();
            if (activeTab === 'okeconnect') await fetchOkeconnect();
            if (activeTab === 'melo') await fetchMelo();
            if (activeTab === 'featured') await fetchFeaturedProducts();
        } catch (err) {
            console.error('fetchData error:', err);
            if (err?.response?.status === 401 || err?.response?.status === 403) {
                localStorage.removeItem('adminToken');
                setIsLogin(false);
            }
        } finally {
            setLoading(false);
        }
    };

    const fetchFeaturedProducts = useCallback(async () => {
        setFeaturedLoading(true);
        try {
            const res = await api.getAdminFeaturedProducts();
            const rawList = res.data || [];
            setFeaturedProducts(rawList);

            // Auto-heal: sinkronkan produk peer antar server (Server 1 Sekalipay & Server 2 OkeConnect)
            const featuredGroups = new Set();
            rawList.forEach(p => {
                if (p.is_featured) {
                    const grp = getCanonicalProductGroup(p.name);
                    if (grp) featuredGroups.add(grp);
                }
            });

            const desyncedPeers = rawList.filter(p => !p.is_featured && featuredGroups.has(getCanonicalProductGroup(p.name)));
            if (desyncedPeers.length > 0) {
                Promise.all(desyncedPeers.map(async (peer) => {
                    await api.toggleAdminFeatured(peer.id).catch(() => {});
                    if (peer.is_active === false) {
                        await api.toggleAdminProduct(peer.id).catch(() => {});
                    }
                })).then(async () => {
                    const refreshed = await api.getAdminFeaturedProducts();
                    setFeaturedProducts(refreshed.data || []);
                }).catch(() => {});
            }
        } catch (e) { console.error('Gagal fetch featured products:', e); }
        setFeaturedLoading(false);
    }, []);

    useEffect(() => {
        try {
            localStorage.setItem(ACTIVE_TAB_STORAGE_KEY, activeTab);
        } catch { /* storage tidak tersedia */ }
    }, [activeTab]);

    useEffect(() => {
        const timer = setTimeout(() => {
            const token = localStorage.getItem('adminToken');
            if (token && !isTokenExpired(token)) {
                setIsLogin(true);
                fetchData();
            } else {
                if (token) {
                    localStorage.removeItem('adminToken');
                    clearStoredTab();
                    setActiveTab('dashboard');
                    notifyWarning('Sesi login telah berakhir. Silakan login kembali.');
                }
                setIsLogin(false);
                setLoading(false);
            }
        }, 0);
        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        let lastNotif = 0;
        const handleSessionExpired = (e) => {
            localStorage.removeItem('adminToken');
            clearStoredTab();
            setActiveTab('dashboard');
            setIsLogin(false);
            setLoading(false);
            const now = Date.now();
            if (now - lastNotif > 2500) {
                lastNotif = now;
                notifyWarning(e.detail?.message || 'Sesi login telah berakhir. Silakan login kembali.');
            }
        };

        window.addEventListener('admin:session_expired', handleSessionExpired);
        return () => window.removeEventListener('admin:session_expired', handleSessionExpired);
    }, []);

    useEffect(() => {
        if (isLogin && activeTab === 'sekalipay') {
            const timer = setTimeout(() => fetchSekalipay(), 0);
            return () => clearTimeout(timer);
        }
    }, [activeTab, isLogin, fetchSekalipay]);

    useEffect(() => {
        if (isLogin && activeTab === 'featured') {
            const timer = setTimeout(() => fetchFeaturedProducts(), 0);
            return () => clearTimeout(timer);
        }
    }, [activeTab, isLogin, fetchFeaturedProducts]);

    useEffect(() => {
        if (isLogin && activeTab === 'okeconnect') {
            const timer = setTimeout(() => fetchOkeconnect(), 0);
            return () => clearTimeout(timer);
        }
    }, [activeTab, isLogin, fetchOkeconnect]);

    useEffect(() => {
        if (isLogin && activeTab === 'melo') {
            const timer = setTimeout(() => fetchMelo(), 0);
            return () => clearTimeout(timer);
        }
    }, [activeTab, isLogin, fetchMelo]);


    // ---- Auth ----
    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const res = await api.post('/admin/login', loginData);
            localStorage.setItem('adminToken', res.data.token);
            setIsLogin(true);
            fetchData();
        } catch (err) {
            notifyError(err.response?.data?.error || 'Username atau password salah');
        }
    };

    const handleLogout = async () => {
        const confirmed = await confirmAction({ title: 'Yakin ingin logout?', text: 'Anda harus login kembali untuk mengakses dashboard.', confirmText: 'Ya, Logout', cancelText: 'Batal' });
        if (confirmed) {
            localStorage.removeItem('adminToken');
            clearStoredTab();
            setActiveTab('dashboard');
            setIsLogin(false);
        }
    };

    // ---- Password ----
    const handleChangePassword = async (e) => {
        e.preventDefault();
        if (!passwordData.current_password || !passwordData.new_password) {
            notifyWarning('Password lama dan password baru wajib diisi!');
            return;
        }
        if (passwordData.new_password.length < 8) {
            notifyWarning('Password baru minimal 8 karakter!');
            return;
        }
        if (passwordData.new_password !== passwordData.confirm_password) {
            notifyWarning('Konfirmasi password baru tidak cocok!');
            return;
        }
        try {
            await api.put('/admin/password', {
                current_password: passwordData.current_password,
                new_password: passwordData.new_password
            });
            notifySuccess('Password berhasil diubah!');
            setPasswordData({ current_password: '', new_password: '', confirm_password: '' });
        } catch (err) {
            notifyError(err.response?.data?.error || 'Gagal mengubah password');
        }
    };

    // ---- Sekalipay handlers ----
    const handleSync = async (type) => {
        setSyncInProgress(true);
        try {
            const res = await api.triggerSync('sekalipay', type);
            notifySuccess(`Sync berhasil: ${res.data.syncedProducts || res.data.productCount || 0} produk disinkronkan`);
            await fetchSekalipay();
        } catch (err) {
            notifyError(err.response?.data?.error || 'Sync gagal');
        }
        setSyncInProgress(false);
    };

    const handleMarkupUpdate = async (productId, variantId, markup) => {
        try {
            await api.updateAdminMarkup(productId, { variantId, markup });
            await fetchSekalipay();
            notifySuccess('Markup berhasil diupdate!');
        } catch (err) {
            notifyError(err.response?.data?.error || 'Gagal update markup');
        }
    };

    const handleToggleProduct = async (productId) => {
        try {
            await api.toggleAdminProduct(productId);
            await fetchSekalipay();
            notifySuccess('Status produk berhasil diubah!');
        } catch (err) {
            notifyError(err.response?.data?.error || 'Gagal toggle produk');
        }
    };

    const handleToggleVariantHidden = async (productId, variantId) => {
        try {
            const res = await api.patch(`/admin/products/products/${productId}/variant/${variantId}/toggle-hidden`);
            await fetchSekalipay();
            notifySuccess(res.data.is_hidden ? 'Varian disembunyikan!' : 'Varian ditampilkan!');
        } catch (err) {
            notifyError(err.response?.data?.error || 'Gagal mengubah visibilitas varian');
        }
    };

    const handleSekalipaySetChannels = async (productId, channels) => {
        try {
            await api.updateAdminChannels(productId, channels);
            await fetchSekalipay();
            notifySuccess('Channel produk berhasil diperbarui.');
        } catch (err) {
            notifyError(err.response?.data?.error || 'Gagal memperbarui channel produk');
        }
    };

    const handleToggleFeatured = async (productId) => {
        try {
            const target = featuredProducts.find(p => p.id === productId);
            const targetGroup = target ? getCanonicalProductGroup(target.name) : '';
            const newFeatured = target ? !target.is_featured : true;

            const peers = targetGroup 
                ? featuredProducts.filter(p => getCanonicalProductGroup(p.name) === targetGroup)
                : [target].filter(Boolean);

            await Promise.all(peers.map(async (peer) => {
                if (peer.is_featured !== newFeatured) {
                    await api.toggleAdminFeatured(peer.id);
                }
                if (newFeatured && peer.is_active === false) {
                    await api.toggleAdminProduct(peer.id).catch(() => {});
                }
            }));

            await fetchFeaturedProducts();
            notifySuccess(newFeatured 
                ? `${target?.name || 'Produk'} ditandai sebagai Best Seller (semua server aktif & disinkronkan)!` 
                : `${target?.name || 'Produk'} dihapus dari Best Seller.`);
        } catch (err) {
            notifyError(err.response?.data?.error || 'Gagal mengubah status unggulan');
        }
    };

    // ---- OkeConnect handlers ----
    const handleOkeconnectSync = async (type = 'full', productType = 'prepaid') => {
        setSyncInProgress(true);
        try {
            const res = await api.triggerSync('okeconnect', type, productType);
            const label = productType === 'postpaid' ? 'tagihan' : 'prepaid';
            notifySuccess(`Sync ${label} berhasil: ${res.data.productCount || res.data.productsUpserted || 0} produk disinkronkan`);
            await fetchOkeconnect();
        } catch (err) {
            notifyError(err.response?.data?.error || 'Sync OkeConnect gagal');
        }
        setSyncInProgress(false);
    };

    const handleOkeconnectSetChannels = async (productId, channels) => {
        try {
            await api.updateAdminChannels(productId, channels);
            await fetchOkeconnect();
            notifySuccess('Channel produk berhasil diperbarui.');
        } catch (err) {
            notifyError(err.response?.data?.error || 'Gagal memperbarui channel produk');
        }
    };

    const handleOkeconnectMarkupUpdate = async (productId, variantId, markup) => {
        try {
            await api.updateAdminMarkup(productId, { variantId, markup });
            await fetchOkeconnect();
            notifySuccess('Markup OkeConnect berhasil diupdate!');
        } catch (err) {
            notifyError(err.response?.data?.error || 'Gagal update markup OkeConnect');
        }
    };

    const handleOkeconnectToggleProduct = async (productId) => {
        try {
            await api.toggleAdminProduct(productId);
            await fetchOkeconnect();
        } catch (err) {
            notifyError(err.response?.data?.error || 'Gagal mengubah status produk OkeConnect');
        }
    };

    const handleOkeconnectToggleVariantHidden = async (productId, variantId) => {
        try {
            await api.toggleVariantHidden(variantId);
            await fetchOkeconnect();
            notifySuccess('Status tampilan varian berhasil diubah!');
        } catch (err) {
            notifyError(err.response?.data?.error || 'Gagal mengubah visibilitas varian');
        }
    };

    // ---- Melo handlers ----
    const handleMeloSync = async (type = 'full') => {
        setSyncInProgress(true);
        try {
            const res = await api.triggerSync('melo', type);
            notifySuccess(`Sync Melo berhasil: ${res.data.productCount || res.data.productsUpserted || 0} produk disinkronkan`);
            await fetchMelo();
        } catch (err) {
            notifyError(err.response?.data?.error || 'Sync Melo gagal');
        }
        setSyncInProgress(false);
    };

    const handleMeloSetChannels = async (productId, channels) => {
        try {
            await api.updateAdminChannels(productId, channels);
            await fetchMelo();
            notifySuccess('Channel produk berhasil diperbarui.');
        } catch (err) {
            notifyError(err.response?.data?.error || 'Gagal memperbarui channel produk');
        }
    };

    const handleMeloMarkupUpdate = async (productId, variantId, markup) => {
        try {
            await api.updateAdminMarkup(productId, { variantId, markup });
            await fetchMelo();
            notifySuccess('Markup Melo berhasil diupdate!');
        } catch (err) {
            notifyError(err.response?.data?.error || 'Gagal update markup Melo');
        }
    };

    const handleMeloToggleProduct = async (productId) => {
        try {
            await api.toggleAdminProduct(productId);
            await fetchMelo();
        } catch (err) {
            notifyError(err.response?.data?.error || 'Gagal mengubah status produk Melo');
        }
    };

    const handleMeloToggleVariantHidden = async (productId, variantId) => {
        try {
            const res = await api.patch(`/admin/products/products/${productId}/variant/${variantId}/toggle-hidden`);
            await fetchMelo();
            notifySuccess(res.data.is_hidden ? 'Varian disembunyikan!' : 'Varian ditampilkan!');
        } catch (err) {
            notifyError(err.response?.data?.error || 'Gagal mengubah visibilitas varian');
        }
    };

    // ---- Product CRUD ----

    const openProductModal = (product = null) => {
        setEditingProduct(product);
        setIsAddingProduct(!product);
        setIsModalOpen(true);
    };
    const saveProduct = async (form) => {
        try {
            if (isAddingProduct) {
                await api.post('/services', form);
                notifySuccess('Produk berhasil ditambahkan!');
            } else {
                await api.put(`/services/${editingProduct.id}`, form);
                notifySuccess('Produk berhasil diperbarui!');
            }
            setIsModalOpen(false);
            setEditingProduct(null);
            setIsAddingProduct(false);
            await fetchServices();
        } catch (err) { notifyError(err.response?.data?.error || 'Gagal menyimpan produk'); }
    };
    const deleteProduct = async (id) => {
        const confirmed = await confirmAction({ title: 'Hapus produk?', text: 'Produk yang dihapus tidak bisa dikembalikan.', danger: true, confirmText: 'Ya, hapus!' });
        if (confirmed) { await api.delete(`/services/${id}`); await fetchServices(); notifySuccess('Produk berhasil dihapus!'); }
    };

    // ---- Variant notes ----
    const openVariantNoteModal = (product, variant, vendor) => {
        setNoteTarget({
            vendor,
            productId: product.id,
            variantId: variant.id || variant.db_id,
            productName: product.name,
            variantName: variant.name,
            note: variant.note || '',
        });
    };

    const saveVariantNote = async (note) => {
        if (!noteTarget) return false;
        try {
            await api.updateVariantNote(noteTarget.productId, noteTarget.variantId, note);
            if (noteTarget.vendor === 'okeconnect') await fetchOkeconnect();
            else if (noteTarget.vendor === 'melo') await fetchMelo();
            else await fetchSekalipay();
            notifySuccess('Catatan varian berhasil disimpan!');
            setNoteTarget(null);
            return true;
        } catch (err) {
            notifyError(err.response?.data?.error || 'Gagal menyimpan catatan varian');
            return false;
        }
    };

    // ---- Order CRUD ----
    const openOrderModal = (order = null) => { setEditingOrder(order); setIsOrderModalOpen(true); };
    const saveOrder = async (form) => {
        try {
            if (editingOrder) {
                await api.put(`/orders/${editingOrder.id}`, form);
                notifySuccess('Pesanan berhasil diperbarui!');
            }
            setIsOrderModalOpen(false);
            setEditingOrder(null);
            await fetchOrders();
            setOrderRefreshCounter(c => c + 1);
        } catch (err) { notifyError(err.response?.data?.error || 'Gagal memperbarui pesanan'); }
    };
    const deleteOrder = async (id) => {
        const confirmed = await confirmAction({ title: 'Hapus pesanan?', text: 'Pesanan yang dihapus tidak bisa dikembalikan.', danger: true, confirmText: 'Ya, hapus!' });
        if (confirmed) {
            await api.delete(`/orders/${id}`);
            await fetchOrders();
            setOrderRefreshCounter(c => c + 1);
            notifySuccess('Pesanan berhasil dihapus!');
        }
    };

    // ---- Settings ----
    const updateSetting = async (key, value, options = {}) => {
        try {
            await api.put(`/settings/${key}`, { value });
            await fetchSettings();
            if (!options.silent) notifySuccess('Pengaturan berhasil disimpan!');
            return true;
        } catch (err) {
            notifyError(err.response?.data?.error || 'Gagal menyimpan pengaturan');
            console.error('Gagal update setting:', err);
            return false;
        }
    };

    // ---- Render ----
    if (!isLogin) {
        return <AdminLoginForm loginData={loginData} setLoginData={setLoginData} showLoginPassword={showLoginPassword} setShowLoginPassword={setShowLoginPassword} handleLogin={handleLogin} />;
    }

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
                <div className="flex flex-col items-center gap-4 bg-white p-8 rounded-3xl border border-slate-200/80 shadow-lg">
                    <Loader2 size={40} className="animate-spin text-purple-600" />
                    <p className="text-slate-600 text-sm font-semibold">Memuat data dashboard...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] px-4">
                <div className="text-center bg-white border border-rose-200 rounded-3xl p-8 max-w-md shadow-lg">
                    <AlertCircle size={48} className="text-rose-500 mx-auto mb-4" />
                    <h2 className="text-xl font-bold text-slate-900 mb-2">Gagal Memuat Data</h2>
                    <p className="text-slate-600 text-sm mb-6">{error}</p>
                    <button onClick={fetchData} className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-md">Coba Lagi</button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F8FAFC] text-slate-800 flex flex-col md:flex-row font-sans selection:bg-purple-500 selection:text-white">
            <AdminSidebar activeTab={activeTab} setActiveTab={setActiveTab} handleLogout={handleLogout} isMobileMenuOpen={isMobileMenuOpen} setIsMobileMenuOpen={setIsMobileMenuOpen} />

            <main className="flex-1 overflow-auto w-full">
                {/* Modern light top bar */}
                <header className="sticky top-0 z-20 bg-white border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between shadow-xs">
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                            <span>Admin</span>
                            <span className="text-slate-300">/</span>
                            <span className="text-purple-600 font-bold capitalize">{activeTab}</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        {/* Live balances badge pills */}
                        <div className="hidden sm:flex items-center gap-2">
                            {sekalipayBalance !== null && (
                                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-50 border border-purple-100 text-purple-700 text-xs font-semibold">
                                    <span className="w-2 h-2 rounded-full bg-purple-500"></span>
                                    <span>Sekalipay:</span>
                                    <span className="font-bold">{sekalipayBalance.balance ? `Rp ${Number(sekalipayBalance.balance).toLocaleString('id-ID')}` : 'Rp 0'}</span>
                                </div>
                            )}
                            {okeconnectBalance !== null && (
                                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 border border-sky-100 text-sky-700 text-xs font-semibold">
                                    <span className="w-2 h-2 rounded-full bg-sky-500"></span>
                                    <span>OkeConnect:</span>
                                    <span className="font-bold">{okeconnectBalance.balance ? `Rp ${Number(okeconnectBalance.balance).toLocaleString('id-ID')}` : 'Rp 0'}</span>
                                </div>
                            )}
                            {meloBalance !== null && (
                                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs font-semibold">
                                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                                    <span>Melo{meloBalance.is_sandbox_mode ? ' (Sandbox)' : ''}:</span>
                                    <span className="font-bold">{meloBalance.balance ? `Rp ${Number(meloBalance.balance).toLocaleString('id-ID')}` : 'Rp 0'}</span>
                                </div>
                            )}
                        </div>
                        {/* Status Toko Pill */}
                        {(() => {
                            const raw = settings?.shop_status;
                            const isShopOpen = raw === undefined || raw === null
                                ? true
                                : typeof raw === 'object'
                                    ? raw.isOpen !== false
                                    : typeof raw === 'boolean'
                                        ? raw
                                        : typeof raw === 'string'
                                            ? raw.trim().toUpperCase() === 'OPEN' || raw.trim().toUpperCase() === 'TRUE' || raw.trim() === '1'
                                            : true;

                            return (
                                <div className={`px-3 py-1.5 rounded-full text-xs font-bold border flex items-center gap-1.5 transition-colors ${
                                    isShopOpen
                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                        : 'bg-rose-50 text-rose-700 border-rose-200'
                                }`}>
                                    <span className={`w-2 h-2 rounded-full ${
                                        isShopOpen
                                            ? 'bg-emerald-500 animate-pulse'
                                            : 'bg-rose-500'
                                    }`}></span>
                                    <span>{isShopOpen ? 'Toko Buka' : 'Toko Tutup'}</span>
                                </div>
                            );
                        })()}
                    </div>
                </header>

                <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
                    {/* Tab Content */}
                    {activeTab === 'dashboard' && <DashboardTab orders={orders} />}
                    {activeTab === 'sekalipay' && (
                        <SekalipayTab
                            sekalipayProducts={sekalipayProducts} sekalipayBalance={sekalipayBalance}
                            sekalipaySync={sekalipaySync} sekalipayLoading={sekalipayLoading}
                            sekalipaySearch={sekalipaySearch} setSekalipaySearch={setSekalipaySearch}
                            handleSync={handleSync}
                            handleMarkupUpdate={handleMarkupUpdate} handleToggleProduct={handleToggleProduct}
                            handleSetChannels={handleSekalipaySetChannels}
                            syncInProgress={syncInProgress}
                            onReloadProducts={fetchSekalipay}
                            expandedProduct={expandedProduct} setExpandedProduct={setExpandedProduct}
                            handleToggleVariantHidden={handleToggleVariantHidden}
                            onEditVariantNote={(product, variant) => openVariantNoteModal(product, variant, 'sekalipay')}
                        />
                    )}
                    {activeTab === 'okeconnect' && (
                        <OkeconnectTab
                            okeconnectProducts={okeconnectProducts}
                            okeconnectPostpaidProducts={okeconnectPostpaidProducts}
                            okeconnectBalance={okeconnectBalance}
                            okeconnectSync={okeconnectSync}
                            okeconnectPostpaidSync={okeconnectPostpaidSync}
                            okeconnectLoading={okeconnectLoading}
                            okeconnectSearch={okeconnectSearch} setOkeconnectSearch={setOkeconnectSearch}
                            handleSync={handleOkeconnectSync}
                            handleMarkupUpdate={handleOkeconnectMarkupUpdate} handleToggleProduct={handleOkeconnectToggleProduct}
                            handleSetChannels={handleOkeconnectSetChannels}
                            syncInProgress={syncInProgress}
                            onReloadProducts={fetchOkeconnect}
                            expandedProduct={expandedProduct} setExpandedProduct={setExpandedProduct}
                            handleToggleVariantHidden={handleOkeconnectToggleVariantHidden}
                            onEditVariantNote={(product, variant) => openVariantNoteModal(product, variant, 'okeconnect')}
                        />
                    )}
                    {activeTab === 'melo' && (
                        <MeloTab
                            meloProducts={meloProducts}
                            meloBalance={meloBalance}
                            meloSync={meloSync}
                            meloLoading={meloLoading}
                            meloSearch={meloSearch} setMeloSearch={setMeloSearch}
                            handleSync={handleMeloSync}
                            handleMarkupUpdate={handleMeloMarkupUpdate} handleToggleProduct={handleMeloToggleProduct}
                            handleSetChannels={handleMeloSetChannels}
                            syncInProgress={syncInProgress}
                            onReloadProducts={fetchMelo}
                            expandedProduct={expandedProduct} setExpandedProduct={setExpandedProduct}
                            handleToggleVariantHidden={handleMeloToggleVariantHidden}
                            onEditVariantNote={(product, variant) => openVariantNoteModal(product, variant, 'melo')}
                        />
                    )}
                    {activeTab === 'revenue' && <RevenueTab orders={orders} settings={settings} updateSetting={updateSetting} />}
                    {activeTab === 'laporan' && <DailyReportTab />}

                    {activeTab === 'featured' && (
                        <FeaturedTab
                            products={featuredProducts}
                            featuredCount={featuredProducts.filter(p => p.is_featured).length}
                            loading={featuredLoading}
                            onToggleFeatured={handleToggleFeatured}
                        />
                    )}
                    {activeTab === 'flashsale' && <FlashSaleTab />}
                    {activeTab === 'products' && (
                        <ProductsTab
                            products={services} openProductModal={openProductModal} deleteProduct={deleteProduct}
                        />
                    )}
                    {activeTab === 'orders' && (
                        <OrdersTab openOrderModal={openOrderModal} deleteOrder={deleteOrder} refreshTrigger={orderRefreshCounter} />
                    )}
                    {activeTab === 'tickets' && <TicketsTab />}
                    {activeTab === 'notifikasi' && <NotificationTab />}
                    {activeTab === 'transactions' && <TransactionsTab />}
                    {activeTab === 'users' && <UsersTab />}
                    {activeTab === 'settings' && (
                        <SettingsTab
                            settings={settings} setSettings={setSettings} updateSetting={updateSetting}
                            passwordForm={passwordData} setPasswordForm={setPasswordData}
                            handleChangePassword={handleChangePassword}
                        />
                    )}
                </div>
            </main>

            {/* Modals */}
            <AnimatePresence>
                {isModalOpen && <ProductModal isAdding={isAddingProduct} editingProduct={editingProduct} onClose={() => { setIsModalOpen(false); setEditingProduct(null); setIsAddingProduct(false); }} onSave={saveProduct} />}
                {isOrderModalOpen && <OrderModal key={editingOrder?.id || 'new'} editingOrder={editingOrder} onClose={() => { setIsOrderModalOpen(false); setEditingOrder(null); }} onSave={saveOrder} />}
                {noteTarget && (
                    <VariantNoteModal
                        key={`${noteTarget.productId}-${noteTarget.variantId}`}
                        productName={noteTarget.productName}
                        variantName={noteTarget.variantName}
                        initialNote={noteTarget.note}
                        onClose={() => setNoteTarget(null)}
                        onSave={saveVariantNote}
                    />
                )}
            </AnimatePresence>
        </div>
    );
};

export default AdminDashboard;

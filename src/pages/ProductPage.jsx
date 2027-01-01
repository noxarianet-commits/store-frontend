import { useCallback, useEffect, useState, useRef, Fragment } from 'react';
import { useParams, useNavigate, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ArrowLeft, CheckCircle2, Copy, Star, ChevronRight,
    Shield, AlertTriangle, AlertCircle, Clock, RefreshCw,
    Loader2, Wifi, Info, Download, ShieldCheck, Sparkles, FileText,
    ChevronDown, ChevronUp, Share2
} from 'lucide-react';
import api from '../api';
import Swal from 'sweetalert2';
import { notifySuccess, notifyError, notifyWarning, showAlert } from '../utils/notify';
import { normalizePhoneNumber } from '../utils/phoneUtils';
import { formatRp } from '../utils/currencyUtils';
import { getWaNumber, getWaUrl } from '../utils/waUtils';
import { saveOrderAccessToken } from '../utils/orderToken';
import { useOrderStatusPolling } from '../hooks/useOrderStatusPolling';

// New Modular Components
import ServerSelector from '../components/product/ServerSelector';
import VariantSelector from '../components/product/VariantSelector';
import { ProductIcon } from '../components/home/ProductCard';
import { iconMap } from '../utils/iconConfig';
import BuyerDataForm from '../components/product/BuyerDataForm';
import { getTargetIdentifier, getSafeAccountName } from '../utils/accountValidationUtils';
import { isMandatoryValidationForChannel } from '../utils/validationFlags';
import PaymentStep from '../components/product/PaymentStep';
import { getSessionStatus } from '../utils/flashSaleStorage';
import { buildLandingPath, readStoredLandingTab } from '../utils/landingTab';
import ProductNote from '../components/ui/ProductNote';
import { useAuth } from '../contexts/AuthContext';

// ══════════════════════════════════════════════════════════════════════════
// HELPER — Order Process Label & Color
// ══════════════════════════════════════════════════════════════════════════
const ORDER_PROCESS_CONFIG = {
    auto: { label: 'Satset!', color: 'text-green-600', bg: 'bg-green-50 border-green-100' },
    h2h: { label: 'Satset!', color: 'text-green-600', bg: 'bg-green-50 border-green-100' },
    manual: { label: 'Manual', color: 'text-yellow-600', bg: 'bg-yellow-50 border-yellow-100' },
    smm: { label: 'SMM', color: 'text-blue-600', bg: 'bg-blue-50 border-blue-100' },
};

function isVariantOutOfStock(variant) {
    return variant.stock === 0 || variant.stock === null || variant.stock === undefined;
}

function getVariantNormalPrice(variant) {
    return Number(variant?.sell_price ?? variant?.price ?? 0);
}

function flattenLiveFlashItems(sessions) {
    if (!Array.isArray(sessions)) return [];
    const now = Date.now();
    const items = [];
    for (const session of sessions) {
        if (getSessionStatus(session, now) !== 'live') continue;
        for (const item of session.items || []) {
            items.push({
                ...item,
                sessionTitle: session.title,
                sessionStartAt: session.startAt,
                sessionEndAt: session.endAt,
            });
        }
    }
    return items;
}

function getFlashItemForVariant(flashItems, variant) {
    if (!variant || !Array.isArray(flashItems) || flashItems.length === 0) return null;
    const variantIds = [variant.id, variant.vendor_variant_id, variant.db_id]
        .filter((v) => v !== null && v !== undefined && String(v) !== '')
        .map(String);
    const found = flashItems.find((item) => {
        const itemVariantIds = [item.variantId, item.variantDbId]
            .filter((v) => v !== null && v !== undefined && String(v) !== '')
            .map(String);
        if (!itemVariantIds.some((id) => variantIds.includes(id))) return false;
        if (item.productId && variant.product_id && String(item.productId) !== String(variant.product_id)) return false;
        return true;
    });
    return found || null;
}

function toFlashSaleOverlay(item, variant) {
    if (!item) return undefined;
    const normalPrice = getVariantNormalPrice(variant);
    const flashPrice = Number(item.flashPrice || 0);
    const quota = Number(item.quota || 0);
    const sold = Number(item.sold || 0);
    const remaining = Math.max(0, quota - sold);
    const isValidFlashPrice = flashPrice >= 1000 && flashPrice < normalPrice;
    return {
        itemId: item.id,
        sessionId: item.sessionId,
        title: item.sessionTitle || null,
        endAt: item.sessionEndAt || null,
        flashPrice,
        originalPrice: Number(item.originalPrice || normalPrice),
        quota,
        sold,
        remaining,
        soldOut: remaining <= 0 || !isValidFlashPrice,
    };
}

function flattenLiveProductPromos(sessions) {
    if (!Array.isArray(sessions)) return [];
    const now = Date.now();
    const entries = [];
    for (const session of sessions) {
        if (getSessionStatus(session, now) !== 'live') continue;
        for (const promo of session.productPromos || []) {
            for (const variant of promo.variants || []) {
                entries.push({
                    ...variant,
                    promoId: promo.id,
                    productId: variant.productId || promo.productId,
                    sessionId: session.id,
                    sessionTitle: session.title,
                    sessionStartAt: session.startAt,
                    sessionEndAt: session.endAt,
                    isProductPromo: true,
                });
            }
        }
    }
    return entries;
}

function getProductPromoForVariant(productPromos, variant) {
    if (!variant || !Array.isArray(productPromos) || productPromos.length === 0) return null;
    const variantIds = [variant.id, variant.vendor_variant_id, variant.db_id]
        .filter((v) => v !== null && v !== undefined && String(v) !== '')
        .map(String);
    const found = productPromos.find((entry) => {
        const entryVariantIds = [entry.variantId, entry.variantDbId]
            .filter((v) => v !== null && v !== undefined && String(v) !== '')
            .map(String);
        if (!entryVariantIds.some((id) => variantIds.includes(id))) return false;
        if (entry.productId && variant.product_id && String(entry.productId) !== String(variant.product_id)) return false;
        return true;
    });
    return found || null;
}

function toProductPromoOverlay(entry, variant) {
    if (!entry) return undefined;
    const normalPrice = getVariantNormalPrice(variant);
    const flashPrice = Number(entry.flashPrice || 0);
    const isValidFlashPrice = flashPrice >= 1000 && flashPrice < normalPrice;
    return {
        promoId: entry.promoId,
        sessionId: entry.sessionId,
        title: entry.sessionTitle || null,
        endAt: entry.sessionEndAt || null,
        flashPrice,
        originalPrice: Number(entry.originalPrice || normalPrice),
        isProductPromo: true,
        quota: null,
        sold: 0,
        remaining: null,
        soldOut: !isValidFlashPrice,
    };
}

// Prioritas tampilan sama dengan checkout backend: Flash Sale per varian
// yang masih valid dulu, baru Promo Semua Varian produk.
function toVariantPromoOverlay(flashItems, productPromos, variant) {
    const flashOverlay = toFlashSaleOverlay(getFlashItemForVariant(flashItems, variant), variant);
    if (flashOverlay && !flashOverlay.soldOut) return flashOverlay;
    const productOverlay = toProductPromoOverlay(getProductPromoForVariant(productPromos, variant), variant);
    if (productOverlay && !productOverlay.soldOut) return productOverlay;
    return flashOverlay || productOverlay;
}

// ══════════════════════════════════════════════════════════════════════════
// SUB-COMPONENT — Countdown Timer
// ══════════════════════════════════════════════════════════════════════════
function CountdownTimer({ expiredAt }) {
    const [remaining, setRemaining] = useState('');

    useEffect(() => {
        if (!expiredAt) return;
        const tick = () => {
            const diff = new Date(expiredAt) - new Date();
            if (diff <= 0) {
                setRemaining('Kadaluarsa');
                return;
            }
            const m = Math.floor(diff / 60000);
            const s = Math.floor((diff % 60000) / 1000);
            setRemaining(`${m}:${s.toString().padStart(2, '0')}`);
        };
        tick();
        const id = setInterval(tick, 1000);
        return () => clearInterval(id);
    }, [expiredAt]);

    if (!expiredAt) return null;
    return (
        <div className="flex items-center gap-1.5 text-yellow-600 text-xs font-semibold">
            <Clock size={13} />
            <span>Kadaluarsa dalam: <span className="font-mono font-bold">{remaining}</span></span>
        </div>
    );
}

// ══════════════════════════════════════════════════════════════════════════
// SUB-COMPONENT — Variant Note Callout (Rincian & Ketentuan Paket)
// ══════════════════════════════════════════════════════════════════════════
function VariantNoteCallout({ note, variant, className = '' }) {
    const [isExpanded, setIsExpanded] = useState(false);
    const activeNote = note || variant?.note;
    const variantName = variant?.name;

    // Reset status expand saat berganti varian
    useEffect(() => {
        setIsExpanded(false);
    }, [variant?.id, activeNote]);

    // Parse note into clean lines
    const lines = activeNote
        ? String(activeNote)
            .replace(/\r\n/g, '\n')
            .split('\n')
            .map(l => l.trim().replace(/^[-*•]\s*/, ''))
            .filter(Boolean)
        : [];

    // Jika tidak ada catatan khusus dari admin, sembunyikan agar tidak memakan ruang
    if (!activeNote || lines.length === 0) return null;

    const shouldCollapse = lines.length > 2;
    const displayedLines = shouldCollapse && !isExpanded ? lines.slice(0, 2) : lines;

    return (
        <div className={`bg-purple-50/40 border border-purple-100 rounded-xl p-3 sm:p-3.5 shadow-2xs transition-all w-full overflow-hidden ${className}`}>
            {/* Header: Judul & Status Garansi */}
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-purple-100/70">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                    <div className="w-6 h-6 rounded-lg bg-purple-100 text-purple-600 flex items-center justify-center shrink-0">
                        <FileText size={13} />
                    </div>
                    <div className="min-w-0 flex-1">
                        <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider block leading-none">
                            Ketentuan Paket
                        </span>
                        {variantName && (
                            <h4 className="text-xs font-bold text-slate-800 truncate mt-0.5">
                                {variantName}
                            </h4>
                        )}
                    </div>
                </div>
            </div>

            {/* Checklist Rincian Catatan (Ringkas & Responsif) */}
            <div className="pt-2.5 space-y-1.5 w-full">
                {displayedLines.map((line, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-xs text-slate-700 leading-snug w-full min-w-0">
                        <CheckCircle2 size={13} className="text-emerald-500 shrink-0 mt-0.5" />
                        <span className="font-medium break-words flex-1 min-w-0">{line}</span>
                    </div>
                ))}

                {/* Tombol Selengkapnya / Ringkas */}
                {shouldCollapse && (
                    <button
                        type="button"
                        onClick={() => setIsExpanded(!isExpanded)}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-purple-600 hover:text-purple-700 pt-1 transition-colors cursor-pointer focus:outline-none"
                    >
                        <span>{isExpanded ? 'Perkecil' : `Lihat Semua (${lines.length} poin)`}</span>
                        {isExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                    </button>
                )}
            </div>
        </div>
    );
}

// ══════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ══════════════════════════════════════════════════════════════════════════
const ProductPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const stateFrom = location.state?.from;
    const returnTo = (typeof stateFrom === 'string' && stateFrom.startsWith('/') && !stateFrom.startsWith('//'))
        ? stateFrom
        : buildLandingPath(readStoredLandingTab());

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [settings, setSettings] = useState({
        shop_status: { isOpen: true, message: 'Selamat datang!' }
    });

    // Multi-Vendor State
    const [vendor, setVendor] = useState('sekalipay'); // 'sekalipay' | 'okeconnect'

    // Checkout states
    const [step, setStep] = useState(1);
    const [selectedVariant, setSelectedVariant] = useState(null);
    const [formData, setFormData] = useState({
        wa_number: '',
        email: '',
    });
    const [fieldData, setFieldData] = useState({});
    const [providerQty, setProviderQty] = useState('');
    const [validatedAccount, setValidatedAccount] = useState(null);
    const [validationError, setValidationError] = useState(null);
    const [isValidating, setIsValidating] = useState(false);
    const [isWaConfirmed, setIsWaConfirmed] = useState(true);
    const [isDataConfirmed, setIsDataConfirmed] = useState(false);

    // Testimonial
    const [testimonialMsg, setTestimonialMsg] = useState('');
    const [conceptMsg, setConceptMsg] = useState('');
    const [budget, setBudget] = useState('500k-1jt');
    const [rating, setRating] = useState(5);
    const [testimonialSubmitted, setTestimonialSubmitted] = useState(false);

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSlowSubmitting, setIsSlowSubmitting] = useState(false);
    const [copied, setCopied] = useState(false);
    const [isRefreshing, setIsRefreshing] = useState(false);

    const { user } = useAuth();
    const [paymentMethod, setPaymentMethod] = useState('gateway');

    // Payment result (setelah createPayment berhasil)
    const [paymentResult, setPaymentResult] = useState(null);
    const [orderStatus, setOrderStatus] = useState(null);
    const [showAllVariants, setShowAllVariants] = useState(false);
    const [flashItems, setFlashItems] = useState([]);
    const [productPromos, setProductPromos] = useState([]);
    const completedAlertShown = useRef(false);
    const hasRestored = useRef(false);
    const isSubmittingRef = useRef(false);
    const checkoutBusyRef = useRef(false);

    const refreshFlashSales = useCallback(async () => {
        try {
            const res = await api.getActiveFlashSales();
            const sessions = Array.isArray(res.data?.data) ? res.data.data : [];
            setFlashItems(flattenLiveFlashItems(sessions));
            setProductPromos(flattenLiveProductPromos(sessions));
        } catch {
            // Halaman produk tetap bisa dibeli dengan harga normal bila
            // endpoint Flash Sale sedang bermasalah.
        }
    }, []);

    useEffect(() => {
        const initialTimer = setTimeout(() => {
            refreshFlashSales();
        }, 0);
        const timer = setInterval(refreshFlashSales, 60000);
        const handleVisibility = () => {
            if (document.visibilityState === 'visible') refreshFlashSales();
        };
        document.addEventListener('visibilitychange', handleVisibility);
        return () => {
            clearTimeout(initialTimer);
            clearInterval(timer);
            document.removeEventListener('visibilitychange', handleVisibility);
        };
    }, [refreshFlashSales]);

    // ── SessionStorage persistence ─────────────────────────────────────
    const storageKey = `payment_${id}`;

    // Status polling is self-scheduling, pauses in hidden tabs, and stops on
    // terminal status/404. No setInterval overlap.
    useOrderStatusPolling({
        orderId: paymentResult?.order_id,
        enabled: step === 3 && Boolean(paymentResult?.order_id),
        onUpdate: setOrderStatus,
        onError: (err) => {
            if (err?.response?.status === 404) {
                // A stale order in sessionStorage must not poll forever.
                sessionStorage.removeItem(storageKey);
            }
        },
    });

    useEffect(() => {
        try {
            const saved = sessionStorage.getItem(storageKey);
            if (saved) {
                const parsed = JSON.parse(saved);
                // Restore step & data dari posisi terakhir user
                if (parsed.step) setStep(parsed.step);
                if (parsed.vendor) setVendor(parsed.vendor);
                if (parsed.selectedVariant) setSelectedVariant(parsed.selectedVariant);
                if (parsed.formData) setFormData(parsed.formData);
                if (parsed.fieldData) setFieldData(parsed.fieldData);
                if (parsed.providerQty) setProviderQty(parsed.providerQty);
                if (parsed.validatedAccount) setValidatedAccount(parsed.validatedAccount);
                if (parsed.step === 3 && parsed.paymentResult) {
                    setPaymentResult(parsed.paymentResult);
                    setOrderStatus(parsed.orderStatus || null);
                }
                if (parsed.testimonialSubmitted) setTestimonialSubmitted(true);
            }
        } catch (e) { /* ignore */ }
        hasRestored.current = true;
    }, []);

    // ── Autofill form pembeli jika user login ──────────────────────────
    useEffect(() => {
        if (user) {
            setFormData(prev => {
                const updates = {};
                if (!prev.wa_number && user.phone) updates.wa_number = user.phone;
                if (!prev.email && user.email) updates.email = user.email;
                if (Object.keys(updates).length === 0) return prev;
                return { ...prev, ...updates };
            });
        }
    }, [user]);

    useEffect(() => {
        // Jangan save sebelum restore selesai (mencegah timpa data saat mount)
        if (!hasRestored.current) return;
        try {
            sessionStorage.setItem(storageKey, JSON.stringify({
                step, vendor, selectedVariant, formData, fieldData, providerQty, validatedAccount, paymentResult, orderStatus,
                testimonialSubmitted
            }));
        } catch (e) { /* ignore */ }
    }, [step, vendor, selectedVariant, formData, fieldData, providerQty, validatedAccount, paymentResult, orderStatus, testimonialSubmitted]);

    // ── SweetAlert when COMPLETED ──────────────────────────────────────
    useEffect(() => {
        if (orderStatus?.status === 'COMPLETED' && !completedAlertShown.current) {
            completedAlertShown.current = true;

            const isService = product?.is_service_table || product?.category?.toLowerCase().includes('jasa');

            if (isService) {
                Swal.fire({
                    icon: 'success',
                    title: 'Pesanan Selesai!',
                    text: 'Pembayaran berhasil dan pesanan Anda telah diproses.',
                    background: '#ffffff',
                    color: '#1e293b',
                    confirmButtonColor: '#7c3aed',
                    confirmButtonText: 'Lanjutkan'
                });
            } else {
                let currentRating = 5;

                Swal.fire({
                    title: 'Pesanan Selesai!',
                    html: `
                        <div class="text-center font-sans">
                            <p class="text-sm text-slate-500 mb-5">Pembayaran berhasil dan pesanan Anda telah diproses.</p>
                            <div class="border-t border-slate-100 pt-5 mt-3">
                                <h4 class="text-sm font-bold text-slate-800 mb-3 flex items-center justify-center gap-1.5">
                                    ⭐ Beri Penilaian
                                </h4>
                                <div class="flex justify-center gap-2 mb-4" id="swal-rating-container">
                                    <button type="button" data-val="1" class="swal-star-btn text-yellow-400 text-3xl focus:outline-none transition-transform hover:scale-110">★</button>
                                    <button type="button" data-val="2" class="swal-star-btn text-yellow-400 text-3xl focus:outline-none transition-transform hover:scale-110">★</button>
                                    <button type="button" data-val="3" class="swal-star-btn text-yellow-400 text-3xl focus:outline-none transition-transform hover:scale-110">★</button>
                                    <button type="button" data-val="4" class="swal-star-btn text-yellow-400 text-3xl focus:outline-none transition-transform hover:scale-110">★</button>
                                    <button type="button" data-val="5" class="swal-star-btn text-yellow-400 text-3xl focus:outline-none transition-transform hover:scale-110">★</button>
                                </div>
                                <textarea 
                                    id="swal-testi-msg" 
                                    placeholder="Bagaimana pelayanan kami? Tulis testimoni Anda di sini..." 
                                    class="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm text-slate-800 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 h-24 resize-none"
                                ></textarea>
                            </div>
                        </div>
                    `,
                    background: '#ffffff',
                    color: '#1e293b',
                    confirmButtonColor: '#7c3aed',
                    confirmButtonText: 'Kirim & Lanjutkan',
                    showCancelButton: true,
                    cancelButtonText: 'Lewati',
                    cancelButtonColor: '#94a3b8',
                    didOpen: () => {
                        const stars = document.querySelectorAll('.swal-star-btn');
                        const updateStars = (val) => {
                            currentRating = val;
                            stars.forEach((star, index) => {
                                if (index < val) {
                                    star.innerHTML = '★';
                                    star.classList.add('text-yellow-400');
                                    star.classList.remove('text-slate-300');
                                } else {
                                    star.innerHTML = '☆';
                                    star.classList.remove('text-yellow-400');
                                    star.classList.add('text-slate-300');
                                }
                            });
                        };

                        stars.forEach(star => {
                            star.addEventListener('click', () => {
                                const val = parseInt(star.getAttribute('data-val'));
                                updateStars(val);
                            });
                        });

                        updateStars(5);
                    },
                    preConfirm: () => {
                        const text = document.getElementById('swal-testi-msg').value;
                        return { rating: currentRating, text };
                    }
                }).then(async (result) => {
                    if (result.isConfirmed) {
                        const { rating: finalRating, text: finalTesti } = result.value || {};
                        if (finalTesti && finalTesti.trim()) {
                            try {
                                const payload = {
                                    name: formData.wa_number || 'Customer',
                                    text: finalTesti,
                                    product: product?.name || '',
                                    rating: finalRating,
                                    order_id: paymentResult?.order_id || null
                                };
                                const res = await api.createTestimonial(payload);
                                const savedData = res.data?.data || {
                                    ...payload,
                                    id: `order_${paymentResult?.order_id || Date.now()}`,
                                    created_at: new Date().toISOString()
                                };

                                // Save to localStorage for instant visibility on landing page
                                try {
                                    const existing = JSON.parse(localStorage.getItem('nox_recent_testimonials') || '[]');
                                    const updated = [savedData, ...existing.filter(x => x.text !== savedData.text)].slice(0, 5);
                                    localStorage.setItem('nox_recent_testimonials', JSON.stringify(updated));
                                    window.dispatchEvent(new CustomEvent('testimonial:submitted', { detail: savedData }));
                                } catch { /* ignore */ }

                                setTestimonialSubmitted(true);
                                notifySuccess('Terima kasih atas testimoninya!');
                            } catch {
                                notifyError('Tidak bisa menyimpan testimoni.');
                            }
                        }
                    }
                });
            }
        }
    }, [orderStatus?.status, product, formData.wa_number, paymentResult]);

    // ── Polling status order ditangani oleh useOrderStatusPolling ─────────

    // ── Download QR (fetch atau fallback ke new tab jika CORS blocked) ───────────────
    const downloadQR = async (qrUrl) => {
        try {
            // Try direct fetch (works jika server kirim CORS headers)
            const response = await fetch(qrUrl);
            if (!response.ok) throw new Error('Fetch failed');
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `QR-${paymentResult?.order_id || 'pembayaran'}.png`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
            notifySuccess('QR Code berhasil didownload!');
        } catch (e) {
            // CORS blocked atau fetch gagal: fallback ke new tab
            console.warn('Download failed (likely CORS), opening in new tab:', e);
            window.open(qrUrl, '_blank');
            notifyWarning('Download otomatis diblokir browser. QR dibuka di tab baru, klik kanan → Save Image.');
        }
    };

    // ── Cek ID / Validate Account ───────────────────────────────────────
    // Saklar "Wajib Validasi Akun" dari settings:
    //   - `mandatory_validation`      = saklar master (semua channel)
    //   - `mandatory_validation_web`  = override khusus web
    // Saat dimatikan admin (endpoint validasi provider sedang gangguan),
    // cek ID dilewati total dan checkout tidak diblokir.
    const isValidationMandatory = isMandatoryValidationForChannel(settings, 'web');

    const handleValidateAccount = async (options = {}) => {
        const isSilent = options?.silent === true;
        const activeVariant = selectedVariant || (product?.variants && product.variants.find(v => v.validation?.available));

        const activeServer = product?.servers?.find(s => s.vendor === vendor) || product?.servers?.[0];
        const currentVendor = selectedVariant?.vendor || activeServer?.vendor || vendor || product?.vendor || 'sekalipay';

        // Varian ini tidak punya validasi akun, atau fitur wajib validasi sedang
        // dinonaktifkan admin. Jangan panggil provider dan jangan blokir
        // checkout — aturan ini sama dengan backend.
        if (!activeVariant?.validation?.available || !isValidationMandatory) {
            return { ok: true, account: null };
        }

        const targetField = (dynamicFields || []).find(f => f.key !== 'zone_id' && f.key !== 'server_id' && f.key !== 'provider_qty');
        const primaryTargetKey = targetField?.key || 'customer_id';

        let customerId = (fieldData[primaryTargetKey] || fieldData['customer_id'] || fieldData['user_id'] || fieldData['target'] || fieldData['note'] || (dynamicFields.length === 1 ? fieldData[dynamicFields[0].key] : '') || '').toString().trim();
        let zoneId = (fieldData['zone_id'] || fieldData['server_id'] || '').toString().trim();

        if (!customerId) {
            if (!isSilent) notifyWarning('Masukkan ID target (User ID / No Tujuan) terlebih dahulu');
            return { ok: false, account: null, error: 'ID target wajib diisi' };
        }

        // Check format for e-wallet / phone products
        const isEwallet = product?.category?.toLowerCase().includes('wallet') ||
            /dana|ovo|gopay|gojek|shopee|linkaja|isaku|maxim/i.test(product?.name || '');

        if (isEwallet) {
            if (/[a-zA-Z]/.test(customerId)) {
                if (!isSilent) notifyError('Nomor tujuan e-wallet tidak boleh mengandung huruf! Contoh: 08123456789');
                setValidationError('Nomor tujuan e-wallet tidak boleh mengandung huruf');
                return { ok: false, account: null, error: 'Nomor tujuan e-wallet tidak boleh mengandung huruf' };
            }
            const normalized = normalizePhoneNumber(customerId);
            if (!normalized || !/^08[0-9]{8,13}$/.test(normalized)) {
                if (!isSilent) notifyError('Format nomor e-wallet tidak valid. Harus diawali 08 (10-14 digit angka).');
                setValidationError('Format nomor harus diawali 08 (10-14 digit angka)');
                return { ok: false, account: null, error: 'Format nomor e-wallet tidak valid' };
            }
            customerId = normalized;
            const targetKey = fieldData[primaryTargetKey] !== undefined ? primaryTargetKey : (fieldData['customer_id'] !== undefined ? 'customer_id' : (fieldData['target'] !== undefined ? 'target' : (fieldData['note'] !== undefined ? 'note' : (dynamicFields[0]?.key || 'customer_id'))));
            setFieldData(prev => ({ ...prev, [targetKey]: normalized }));
        } else if (product?.name?.toLowerCase().includes('mobile legend') || product?.name?.toLowerCase().includes('magic chess')) {
            if (!/^\d+$/.test(customerId)) {
                if (!isSilent) notifyError('User ID Mobile Legends harus berupa angka (tanpa huruf)');
                setValidationError('User ID harus berupa angka');
                return { ok: false, account: null, error: 'User ID harus berupa angka' };
            }
            if (zoneId && !/^\d+$/.test(zoneId)) {
                if (!isSilent) notifyError('Zone ID Mobile Legends harus berupa angka (tanpa huruf)');
                setValidationError('Zone ID harus berupa angka');
                return { ok: false, account: null, error: 'Zone ID harus berupa angka' };
            }
        } else if (product?.name?.toLowerCase().includes('free fire')) {
            if (!/^\d+$/.test(customerId)) {
                if (!isSilent) notifyError('User ID Free Fire harus berupa angka (tanpa huruf)');
                setValidationError('User ID harus berupa angka');
                return { ok: false, account: null, error: 'User ID harus berupa angka' };
            }
        }

        const targetSnapshot = { ...(fieldData || {}), [primaryTargetKey]: customerId };
        const currentTargetKey = getTargetIdentifier(dynamicFields, targetSnapshot, activeVariant || selectedVariant);

        setIsValidating(true);
        setValidationError(null);
        try {
            const res = await api.validateAccount({
                vendor: currentVendor,
                variant_id: activeVariant?.id || activeVariant?.vendor_variant_id || activeVariant?.sku,
                customer_id: customerId,
                zone_id: zoneId || undefined,
                product_id: product?.id,
                product_name: product?.name,
                brand: product?.brand,
                category: product?.category,
            }, { timeout: 25000 });

            if (res.data?.valid === false) {
                throw new Error(res.data?.message || 'ID akun tidak ditemukan');
            }

            const rawAccountName = res.data?.account_name ?? res.data?.display_name ?? res.data?.customer_name ?? res.data?.username ?? res.data?.nickname ?? res.data?.name;
            const safeName = typeof rawAccountName === 'string' && rawAccountName.trim()
                ? rawAccountName.trim()
                : (typeof rawAccountName === 'number'
                    ? String(rawAccountName)
                    : (rawAccountName && typeof rawAccountName === 'object'
                        ? (rawAccountName.name || rawAccountName.username || rawAccountName.nickname || rawAccountName.display_name || rawAccountName.account_name || customerId)
                        : customerId));

            const accountData = {
                ...res.data,
                account_name: safeName,
                display_name: safeName,
                valid: true,
                _lastTarget: currentTargetKey,
            };
            setValidatedAccount(accountData);
            setValidationError(null);
            if (!isSilent) {
                notifySuccess(`Akun ditemukan: ${safeName}`);
            }
            return { ok: true, account: accountData };
        } catch (err) {
            const isTimeout = err.code === 'ECONNABORTED' || err.code === 'ETIMEDOUT';
            const rawErr = isTimeout
                ? 'Cek ID memakan waktu terlalu lama. Silakan coba lagi.'
                : (err.response?.data?.error || err.response?.data?.message || err.message || 'Gagal mengecek akun atau ID salah');
            const errMsg = typeof rawErr === 'string' ? rawErr : (rawErr?.message || 'Gagal mengecek akun atau ID salah');

            // Jika produk tidak memerlukan validasi (VALIDATION_NOT_AVAILABLE), jangan blokir user
            if (errMsg.includes('VALIDATION_NOT_AVAILABLE') || err.response?.data?.validation_available === false) {
                const accountData = {
                    valid: true,
                    validation_available: false,
                    account_name: customerId,
                    display_name: customerId,
                    _lastTarget: currentTargetKey,
                };
                setValidatedAccount(accountData);
                setValidationError(null);
                return { ok: true, account: accountData };
            }

            setValidatedAccount(null);
            setValidationError(errMsg);
            if (!isSilent) {
                notifyError(errMsg);
            }
            return { ok: false, account: null, error: errMsg };
        } finally {
            setIsValidating(false);
        }
    };

    const handleSudahBayar = () => {
        showAlert({
            title: 'Mohon Ditunggu',
            text: 'Pesanan Anda sedang diproses dan akan dikirimkan via Email secara otomatis setelah proses pesanan selesai.',
            confirmText: 'Baik',
        });
    };

    // ── Manual Refresh Status ───────────────────────────────────────────
    const manualRefresh = async () => {
        if (!paymentResult?.order_id) return;
        setIsRefreshing(true);
        try {
            const res = await api.getPaymentStatus(paymentResult.order_id, { params: { force: 'true' } });
            if (res.data?.data) setOrderStatus(res.data.data);
        } catch { /* ignore */ }
        setIsRefreshing(false);
    };

    // ── Submit Testimonial ──────────────────────────────────────────────
    const submitTestimonial = async () => {
        if (!testimonialMsg.trim()) {
            notifyWarning('Tuliskan pengalaman Anda.');
            return;
        }
        try {
            const payload = {
                name: formData.wa_number || 'Customer',
                text: testimonialMsg,
                product: product?.name || '',
                rating,
                order_id: paymentResult?.order_id || null
            };
            const res = await api.createTestimonial(payload);
            const savedData = res.data?.data || {
                ...payload,
                id: `order_${paymentResult?.order_id || Date.now()}`,
                created_at: new Date().toISOString()
            };

            // Save to localStorage for instant visibility on landing page
            try {
                const existing = JSON.parse(localStorage.getItem('nox_recent_testimonials') || '[]');
                const updated = [savedData, ...existing.filter(x => x.text !== savedData.text)].slice(0, 5);
                localStorage.setItem('nox_recent_testimonials', JSON.stringify(updated));
                window.dispatchEvent(new CustomEvent('testimonial:submitted', { detail: savedData }));
            } catch { /* ignore */ }

            setTestimonialSubmitted(true);
            notifySuccess('Terima kasih atas testimoninya!');
        } catch {
            notifyError('Tidak bisa menyimpan testimoni.');
        }
    };

    // ── Fetch product ────────────────────────────────────────────────────
    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const isServiceRoute = location.pathname.startsWith('/service/');

                // Fetch settings and targeted product/service by ID in parallel
                const [targetRes, settingsRes] = await Promise.all([
                    isServiceRoute
                        ? api.get(`/services/${id}`).catch(() => null)
                        : api.get(`/products/${id}`).catch(() => null),
                    api.get('/settings').catch(() => ({ data: {} }))
                ]);

                if (settingsRes?.data) {
                    setSettings(settingsRes.data);
                }

                let foundProduct = targetRes?.data || null;

                // Fallback: If not found in DB products and not service route, check Sekalipay items
                if (!foundProduct && !isServiceRoute) {
                    try {
                        const sekalipayRes = await api.get('/sekalipay/items', { params: { per_page: 200 } });
                        if (sekalipayRes.data && Array.isArray(sekalipayRes.data.data)) {
                            foundProduct = sekalipayRes.data.data.find(p => p.id.toString() === id);
                        }
                    } catch {
                        // ignore fallback error
                    }
                }

                if (foundProduct) {
                    if (foundProduct.is_active === false) foundProduct.status = 'sold_out';
                    else if (foundProduct.is_active === true) foundProduct.status = 'available';

                    // If servers array is present, format & filter by admin server_visibility setting
                    if (foundProduct.servers && foundProduct.servers.length > 0) {
                        const rawServerVis = settingsRes?.data?.server_visibility;
                        const serverVis = (rawServerVis && typeof rawServerVis === 'object') ? rawServerVis : {};
                        const formattedServers = foundProduct.servers.map((s, idx) => ({
                            ...s,
                            _serverSlotKey: `server${idx + 1}`,
                            _serverLabel: `Server ${idx + 1}`,
                            variants: (s.variants || [])
                                .filter(v => !v.is_hidden)
                                .map(v => ({
                                    ...v,
                                    price: v.price || v.sell_price || 0,
                                    vendor: s.vendor
                                }))
                                .sort((a, b) => (a.price || 0) - (b.price || 0))
                        }));
                        const enabledServers = formattedServers.filter(s => serverVis[s._serverSlotKey] !== false);
                        foundProduct.servers = enabledServers.length > 0 ? enabledServers : formattedServers;
                    }

                    // Normalize root variant prices if any
                    if (foundProduct.variants) {
                        foundProduct.variants = foundProduct.variants
                            .filter(v => !v.is_hidden)
                            .map(v => ({
                                ...v,
                                price: v.price || v.sell_price || 0,
                                vendor: foundProduct.vendor || 'sekalipay'
                            }))
                            .sort((a, b) => (a.price || 0) - (b.price || 0));
                    }

                    setProduct(foundProduct);

                    // Determine active server vendor
                    const initialVendor = (foundProduct.servers && foundProduct.servers.length > 0)
                        ? foundProduct.servers[0].vendor
                        : (foundProduct.vendor || 'sekalipay');

                    setVendor(prev => {
                        if (foundProduct.servers && foundProduct.servers.some(s => s.vendor === prev)) {
                            return prev;
                        }
                        return initialVendor;
                    });

                    // Auto-select first in-stock variant if none selected yet
                    const activeServer = foundProduct.servers?.find(s => s.vendor === initialVendor) || foundProduct.servers?.[0];
                    const activeVariants = activeServer?.variants || foundProduct.variants || [];
                    const firstInStock = activeVariants.find(v => v.stock > 0);
                    setSelectedVariant(prev => {
                        if (prev) {
                            const freshMatch = activeVariants.find(v =>
                                (v.id === prev.id || v.sku === prev.sku) && v.vendor === prev.vendor
                            );
                            if (freshMatch) return freshMatch;
                        }
                        return firstInStock || activeVariants[0] || null;
                    });
                }
                setLoading(false);
            } catch (err) {
                console.error(err);
                setLoading(false);
            }
        };
        fetchProduct();
    }, [id, location.pathname]);

    // Reset state yang bergantung pada varian/server. Dipanggil saat user
    // mengganti server atau paket supaya validasi/ID lama tidak terbawa.
    const resetVariantDependentState = (nextVariant) => {
        setValidatedAccount(null);
        setValidationError(null);
        setProviderQty('');

        const allowedKeys = new Set();
        (nextVariant?.required_fields || []).forEach(f => {
            if (f?.key) allowedKeys.add(f.key);
        });
        if (nextVariant?.validation?.available) {
            (nextVariant.validation.fields || []).forEach(f => {
                if (f?.key) allowedKeys.add(f.key);
            });
        }
        if (nextVariant?.provider_meta?.open_denom) allowedKeys.add('provider_qty');

        if (allowedKeys.size === 0) return;

        setFieldData(prev => {
            const next = {};
            Object.keys(prev).forEach(key => {
                if (allowedKeys.has(key)) next[key] = prev[key];
            });
            return next;
        });
    };

    // Handle switching server
    const handleSelectServer = (newVendor) => {
        if (newVendor === vendor) return;
        setVendor(newVendor);
        const targetServer = product?.servers?.find(s => s.vendor === newVendor);
        const variantsList = targetServer?.variants || [];
        const cheapestInStock = variantsList.find(v => v.stock > 0) || variantsList[0] || null;
        setSelectedVariant(cheapestInStock);
        resetVariantDependentState(cheapestInStock);
    };

    // Handle switching paket/varian
    const handleSelectVariant = (nextVariant) => {
        if (
            selectedVariant && nextVariant &&
            selectedVariant.id === nextVariant.id &&
            selectedVariant.vendor === nextVariant.vendor
        ) return;
        setSelectedVariant(nextVariant);
        resetVariantDependentState(nextVariant);
    };

    // Auto-select first variant on vendor switch
    useEffect(() => {
        if (!product) return;
        const activeServer = product?.servers?.find(s => s.vendor === vendor) || product?.servers?.[0];
        const currentVariants = activeServer?.variants || product?.variants || [];
        if (currentVariants && currentVariants.length > 0) {
            const cheapestInStock = currentVariants.find(v => v.stock > 0) || currentVariants[0];
            setSelectedVariant(prev => {
                if (prev) {
                    const freshMatch = currentVariants.find(v =>
                        (v.id === prev.id || v.sku === prev.sku) && v.vendor === prev.vendor
                    );
                    if (freshMatch) return freshMatch;
                }
                return cheapestInStock;
            });
        } else {
            setSelectedVariant(null);
        }
    }, [vendor, product]);

    const handleFormChange = (e) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const isOpenDenom = selectedVariant?.provider_meta?.open_denom;
    const selectedNormalPrice = getVariantNormalPrice(selectedVariant);
    const selectedPromoOverlay = !isOpenDenom
        ? toVariantPromoOverlay(flashItems, productPromos, selectedVariant)
        : undefined;
    const hasActivePromo = Boolean(selectedPromoOverlay && !selectedPromoOverlay.soldOut);
    const hasActiveFlash = Boolean(hasActivePromo && !selectedPromoOverlay.isProductPromo);
    const hasActiveProductPromo = Boolean(hasActivePromo && selectedPromoOverlay.isProductPromo);
    const computedPrice = Math.ceil(isOpenDenom
        ? (parseInt(providerQty) || 0) + selectedNormalPrice
        : hasActivePromo
            ? selectedPromoOverlay.flashPrice
            : selectedNormalPrice);
    const stepOnePrice = isOpenDenom ? selectedNormalPrice : computedPrice;

    // ── Validasi data pembeli sebelum request dibuat ─────────────────────
    const validateCheckoutData = () => {
        if (!formData.wa_number || !formData.email) {
            notifyWarning('Nomor WA dan Email wajib diisi!');
            return false;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            notifyWarning('Alamat email tidak valid! Harap masukkan email yang benar (contoh: nama@email.com)');
            return false;
        }

        // Cek validasi open denom
        if (isOpenDenom) {
            const pQty = parseInt(providerQty) || 0;
            const minQty = selectedVariant?.provider_meta?.min_qty;
            const maxQty = selectedVariant?.provider_meta?.max_qty;
            if (pQty <= 0) {
                notifyWarning('Nominal wajib diisi!');
                return false;
            }
            if (minQty && pQty < minQty) {
                notifyWarning(`Nominal minimal adalah ${formatRp(minQty)}`);
                return false;
            }
            if (maxQty && pQty > maxQty) {
                notifyWarning(`Nominal maksimal adalah ${formatRp(maxQty)}`);
                return false;
            }
        }

        // Cek mandatory fields (dynamicFields = required_fields + validation.fields)
        for (const f of dynamicFields) {
            if (f.required && f.key !== 'provider_qty' && !String(fieldData[f.key] || '').trim()) {
                notifyWarning(`${f.label || f.key} wajib diisi!`);
                return false;
            }
        }

        return true;
    };

    // ── Submit: buat payment via PG ──────────────────────────────────────
    const submitPayment = async (validated = null) => {
        if (isSubmittingRef.current) return false;
        if (!validateCheckoutData()) return false;

        const account = validated || validatedAccount;

        // Validasi akun hanya wajib kalau varian memang punya metadata validasi
        // (sama dengan aturan backend). Validasi harus untuk target saat ini.
        if (isValidationRequired) {
            const targetKey = getTargetIdentifier(dynamicFields, fieldData, selectedVariant);
            if (!account?.valid || account._lastTarget !== targetKey) {
                notifyWarning('Harap lakukan cek ID / validasi akun terlebih dahulu dan pastikan akun ditemukan!');
                return false;
            }
        }

        isSubmittingRef.current = true;
        setIsSubmitting(true);
        setIsSlowSubmitting(false);
        const slowTimer = setTimeout(() => setIsSlowSubmitting(true), 10000);
        try {
            // Gunakan field target yang aktif, bukan selalu customer_id.
            const targetField = dynamicFields.find(f => !['zone_id', 'server_id', 'provider_qty'].includes(f.key));
            const primaryTargetKey = targetField?.key || 'customer_id';
            const zoneValue = fieldData.zone_id || fieldData.server_id;

            let noteTarget = String(
                fieldData[primaryTargetKey] ??
                fieldData.customer_id ??
                fieldData.user_id ??
                fieldData.target ??
                fieldData.note ??
                ''
            ).trim();
            if (zoneValue) noteTarget = `${noteTarget}(${zoneValue})`;

            // Normalize phone number for e-wallet products (08xxx format required by Sekalipay)
            const isEwallet = product?.category?.toLowerCase().includes('e-wallet');
            if (isEwallet) {
                noteTarget = normalizePhoneNumber(noteTarget);
            }
            const noteStr = isOpenDenom
                ? JSON.stringify({ target: noteTarget, provider_qty: parseInt(providerQty) || 0 })
                : (selectedVariant?.order_process === 'smm'
                    ? JSON.stringify({ target: fieldData.target || noteTarget, opt_smm: [], comment_smm: '' })
                    : noteTarget);

            const activeServer = product?.servers?.find(s => s.vendor === vendor) || product?.servers?.[0];
            const targetProductId = selectedVariant?.product_id || activeServer?.product_id || product?.id;
            const currentVendor = selectedVariant?.vendor || activeServer?.vendor || vendor || 'sekalipay';

            const res = await api.post('/payments/create', {
                vendor: currentVendor,
                product_id: targetProductId?.toString(),
                variant_id: selectedVariant?.id || selectedVariant?.vendor_variant_id,
                sku: selectedVariant?.sku || selectedVariant?.vendor_variant_id,
                variant_name: selectedVariant?.name,
                product_name: product.name,
                amount: computedPrice,
                customer_name: account?.account_name || account?.display_name || formData.wa_number,
                wa_number: formData.wa_number,
                email: formData.email,
                note: noteStr,
                customer_id: fieldData[primaryTargetKey] ?? fieldData.customer_id,
                user_id: fieldData.customer_id || fieldData.user_id || fieldData[primaryTargetKey],
                zone_id: zoneValue || undefined,
                provider_qty: isOpenDenom ? parseInt(providerQty) : undefined,
                flash_sale_item_id: hasActiveFlash ? selectedPromoOverlay.itemId : undefined,
                payment_type: paymentMethod === 'balance' ? 'balance' : 'gateway'
            }, { timeout: 90000 });

            if (res.data?.success) {
                saveOrderAccessToken(res.data.data.order_id, res.data.data.access_token);
                setPaymentResult({ ...res.data.data, payment_type: paymentMethod === 'balance' ? 'balance' : 'gateway' });
                setOrderStatus({ status: paymentMethod === 'balance' ? 'PROCESSING' : 'PENDING', ...res.data.data });
                setStep(3);
                window.scrollTo({ top: 0, behavior: 'smooth' });
                return true;
            }

            // Backend membalas 2xx tapi bukan success — jangan diamkan.
            await Swal.fire({
                icon: 'error',
                title: 'Pembayaran Tidak Terbentuk',
                text: res.data?.error || res.data?.message || 'Respons pembayaran tidak dikenali. Silakan coba lagi atau hubungi CS.',
                background: '#ffffff', color: '#0f172a', confirmButtonColor: '#7c3aed'
            });
            return false;
        } catch (err) {
            console.error(err);
            const isTimeout = err.code === 'ECONNABORTED' || err.code === 'ETIMEDOUT';
            const serverMessage = err.response?.data?.error || err.response?.data?.message;
            const errorCode = String(err.response?.data?.code || '');
            const isFlashConflict = err.response?.status === 409 || errorCode.startsWith('FLASH_SALE');
            if (isFlashConflict) {
                await refreshFlashSales();
            }
            await Swal.fire({
                icon: 'error',
                title: isTimeout ? 'Server Tidak Merespons' : isFlashConflict ? 'Flash Sale Berubah' : 'Gagal Membuat Pembayaran',
                text: isTimeout
                    ? 'Permintaan pembayaran memakan waktu terlalu lama. Pesanan mungkin sudah dibuat — cek Riwayat Pesanan atau hubungi CS sebelum mencoba lagi.'
                    : (serverMessage || 'Tidak dapat memproses pembayaran. Periksa koneksi Anda lalu coba lagi.'),
                background: '#ffffff', color: '#0f172a', confirmButtonColor: '#7c3aed'
            });
            return false;
        } finally {
            clearTimeout(slowTimer);
            setIsSlowSubmitting(false);
            isSubmittingRef.current = false;
            setIsSubmitting(false);
        }
    };

    // ── Service (manual WA consultation) ───────────────────────────────
    const handleCustomConsultation = () => {
        if (!formData.wa_number || !formData.email || !conceptMsg) {
            notifyWarning('Mohon lengkapi WA, Email, dan Konsep!');
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            notifyWarning('Alamat email tidak valid! Harap masukkan email yang benar (contoh: nama@email.com)');
            return;
        }
        const isWebProduct = product.name?.toLowerCase().includes('web') || product.category?.toLowerCase().includes('jasa');
        const message = isWebProduct
            ? `Halo Noxarianet! Saya ingin order Jasa Pembuatan Website.\n\n*Informasi Pembeli*\n- Nomor WA: ${formData.wa_number}\n- Email: ${formData.email}\n\n*Detail Pesanan*\n- Paket: ${selectedVariant?.name}\n- Estimasi Budget: ${budget}\n- Konsep/Fitur: ${conceptMsg}\n\nMohon bantuannya untuk detail lebih lanjut.`
            : `Halo Noxarianet! Saya ingin request script bot WA.\n\n*Informasi Pembeli*\n- Nomor WA: ${formData.wa_number}\n- Email: ${formData.email}\n\n*Konsep Script*\n${conceptMsg}\n\nMohon bantuannya untuk estimasi harga dan pengerjaan.`;
        window.open(getWaUrl(settings, message), '_blank');
    };

    // ── Loading Skeleton ────────────────────────────────────────────────
    if (loading) return (
        <div className="min-h-screen font-sans text-slate-800">
            <nav className="sticky top-0 z-50 bg-white/70 backdrop-blur-md border-b border-purple-100/50 shadow-sm">
                <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
                    <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-lg bg-slate-100 animate-pulse" />
                        <div className="w-24 h-5 rounded bg-slate-100 animate-pulse" />
                    </div>
                </div>
            </nav>
            <main className="max-w-2xl mx-auto px-4 py-10">
                <div className="mb-8">
                    <div className="w-20 h-3 rounded bg-slate-100 animate-pulse mb-3" />
                    <div className="w-48 h-7 rounded bg-slate-100 animate-pulse" />
                </div>
                <div className="flex items-center gap-2 mb-8">
                    {[1, 2, 3].map((i) => (
                        <Fragment key={i}>
                            <div className="flex items-center gap-2">
                                <div className="w-7 h-7 rounded-full bg-slate-100 animate-pulse" />
                                <div className="w-16 h-3 rounded bg-slate-100 animate-pulse hidden sm:block" />
                            </div>
                            {i < 3 && <div className="flex-1 h-px bg-slate-100" />}
                        </Fragment>
                    ))}
                </div>
                <div className="space-y-3">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="bg-white border border-purple-100 rounded-2xl p-5 animate-pulse shadow-sm">
                            <div className="flex items-start justify-between">
                                <div>
                                    <div className="w-32 h-4 rounded bg-slate-100 mb-2" />
                                    <div className="w-20 h-3 rounded bg-slate-100" />
                                </div>
                                <div className="w-16 h-6 rounded bg-slate-100" />
                            </div>
                        </div>
                    ))}
                </div>
            </main>
        </div>
    );

    if (!product) return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="text-center">
                <p className="text-slate-800 text-lg font-bold mb-2">Produk tidak ditemukan.</p>
                <Link to={returnTo} className="text-purple-600 text-sm hover:underline">Kembali ke beranda</Link>
            </div>
        </div>
    );

    const categoryLower = (product.category || '').toLowerCase();
    const isNominalCategory =
        categoryLower.includes('e-wallet') ||
        categoryLower.includes('ewallet') ||
        categoryLower.includes('wallet') ||
        categoryLower.includes('game') ||
        categoryLower.includes('top up') ||
        categoryLower.includes('topup');
    const selectionLabel = isNominalCategory ? 'Pilih Nominal' : 'Pilih Paket';
    const steps = [selectionLabel, 'Data Pembeli', 'Pembayaran'];
    const isServiceProduct = product?.is_service_table || product?.category?.toLowerCase().includes('jasa');

    // ── Compute dynamic fields (merge required_fields and validation.fields) ──
    const dynamicFields = [];
    if (selectedVariant) {
        const reqFields = selectedVariant.required_fields || [];
        const valFields = selectedVariant.validation?.available ? (selectedVariant.validation.fields || []) : [];

        const hasCustomerIdInVal = valFields.some(v => v.key === 'customer_id');

        reqFields.forEach(rf => {
            // Hide generic 'note' or 'target' if validation provides 'customer_id'
            if ((rf.key === 'note' || rf.key === 'target') && hasCustomerIdInVal) return;
            // Hide required field if validation already covers this exact key
            if (valFields.some(vf => vf.key === rf.key)) return;
            dynamicFields.push(rf);
        });

        valFields.forEach(vf => {
            dynamicFields.push(vf);
        });

        // ── Fallback if dynamicFields is empty ──
        if (dynamicFields.length === 0) {
            const cat = product?.category?.toLowerCase() || '';
            if (cat.includes('e-wallet') || cat.includes('ewallet')) {
                dynamicFields.push({ key: 'note', label: 'Nomor Tujuan (HP)', required: true });
            } else if (cat.includes('game') || cat.includes('top up') || cat.includes('topup')) {
                dynamicFields.push({ key: 'customer_id', label: 'User ID', required: true });
                dynamicFields.push({ key: 'zone_id', label: 'Server ID', required: false });
            }
        }

        // Jika validasi butuh Zone ID tapi API tidak mengirim field-nya,
        // sediakan input manual supaya user tidak terjebak validasi gagal.
        if (selectedVariant.validation?.available && selectedVariant.validation.requires_zone_id) {
            const hasZoneField = dynamicFields.some(f => f.key === 'zone_id' || f.key === 'server_id');
            if (!hasZoneField) {
                dynamicFields.push({ key: 'zone_id', label: 'Server ID / Zone ID', required: true });
            }
        }
    }

    // ── Aturan validasi akun (selaras dengan backend paymentController) ──
    // Hanya varian dengan validation.available = true yang wajib cek ID,
    // dan hanya selama saklar global mandatory_validation aktif.
    const isValidationRequired = Boolean(selectedVariant?.validation?.available) && isValidationMandatory;
    const currentTargetKey = getTargetIdentifier(dynamicFields, fieldData, selectedVariant);
    const isAccountValid = !isValidationRequired ||
        (validatedAccount?.valid === true && validatedAccount._lastTarget === currentTargetKey);
    const isShopClosed = settings.shop_status?.isOpen === false;
    // Stok bisa habis setelah user sampai di step 2 (mis. baru refresh).
    // Samakan dengan step 1 supaya tombol tidak terlihat aktif tapi gagal.
    const isVariantSoldOut = !selectedVariant || selectedVariant.stock === 0 || product?.status === 'sold_out';
    const isCheckoutDisabled = isSubmitting || isValidating || isShopClosed || isVariantSoldOut;
    const isStepOneDisabled = isVariantSoldOut || isShopClosed;

    const handleStepOneNext = () => {
        if (isStepOneDisabled) return;
        if (isServiceProduct) {
            const waText = `Halo Noxarianet, saya ingin memesan ${product.name} - Varian: ${selectedVariant?.name || '-'}${(selectedVariant?.sell_price || selectedVariant?.price) ? ` dengan harga ${formatRp(selectedVariant.sell_price || selectedVariant.price)}` : ''}.`;
            window.open(getWaUrl(settings, waText), '_blank');
            return;
        }
        setStep(2);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // ── Satu pintu masuk checkout: validasi otomatis lalu buat pembayaran ──
    const handleProceedToPayment = async () => {
        if (checkoutBusyRef.current || isSubmittingRef.current) return;

        if (selectedVariant?.price === 0) {
            handleCustomConsultation();
            return;
        }

        if (isShopClosed) {
            notifyWarning('Toko sedang tutup. Silakan coba lagi nanti.');
            return;
        }

        if (!validateCheckoutData()) return;

        checkoutBusyRef.current = true;
        try {
            let account = validatedAccount;

            if (isValidationRequired && !isAccountValid) {
                const result = await handleValidateAccount();
                if (!result?.ok) return;
                account = result.account;
            }

            await submitPayment(account);
        } finally {
            checkoutBusyRef.current = false;
        }
    };

    // ── Ekstrak Data Akun untuk Ditampilkan ──
    const displayTexts = [];
    if (orderStatus?.account_details) {
        const ad = orderStatus.account_details;
        const licArr = ad.licenses || [];
        const rawArr = ad.raw_items || [];

        licArr.forEach(lic => {
            if (typeof lic === 'string') displayTexts.push(lic);
            else if (lic?.product_license) displayTexts.push(lic.product_license);
            else if (lic?.sn) displayTexts.push(lic.sn);
            else if (typeof lic === 'object') displayTexts.push(JSON.stringify(lic));
        });

        rawArr.forEach(item => {
            if (item?.h2h_results?.sn) displayTexts.push(item.h2h_results.sn);
            else if (item?.h2h_results?.ref_id) displayTexts.push("Ref ID: " + item.h2h_results.ref_id);

            const itemLic = item.licenses || [];
            itemLic.forEach(lic => {
                let text = '';
                if (typeof lic === 'string') text = lic;
                else if (lic?.product_license) text = lic.product_license;
                else if (lic?.sn) text = lic.sn;
                if (text && !displayTexts.includes(text)) displayTexts.push(text);
            });
        });
    }
    const validTexts = displayTexts.filter(t => t);

    return (
        <div className="min-h-screen font-sans text-slate-800">
            {/* HEADER (Non-sticky agar tidak pernah menutupi kartu produk) */}
            <nav className="relative z-40 bg-white border-b border-purple-100/80 shadow-2xs">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 sm:py-3.5 flex justify-between items-center">
                    <Link to={returnTo} className="flex items-center gap-2.5">
                        <img src="/logo.png" alt="Noxarianet" className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg object-contain" />
                        <span className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">Noxaria<span className="text-purple-600">net</span></span>
                    </Link>
                    <Link
                        to={returnTo}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-purple-700 bg-white border border-slate-200 hover:border-purple-200 px-3 py-1.5 rounded-xl transition-colors shadow-2xs"
                    >
                        <ArrowLeft size={14} />
                        <span>Katalog</span>
                    </Link>
                </div>
            </nav>

            <main className="max-w-5xl mx-auto px-3.5 sm:px-6 py-4 sm:py-7">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
                    {/* ═══ KOLOM KIRI: INFO PRODUK & RINGKASAN (IKUT SCROLL BARENG) ═══ */}
                    <aside className="lg:col-span-5 space-y-3.5">
                        {/* Product Header Card */}
                        <div className="bg-white border border-purple-100/90 rounded-2xl p-4 sm:p-5 shadow-[0_4px_20px_-8px_rgba(124,58,237,0.08)] space-y-3">
                            <div className="flex items-center gap-3.5 sm:gap-4">
                                <ProductIcon
                                    product={product}
                                    fallbackIcon={iconMap[product.icon] || Sparkles}
                                    className="!w-13 !h-13 sm:!w-16 sm:!h-16 !mb-0 !mt-0 !rounded-2xl shrink-0 shadow-xs"
                                />
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-1.5 mb-1">
                                        <span className="text-[10px] font-extrabold text-purple-700 bg-purple-50 border border-purple-200/70 px-2 py-0.5 rounded-md uppercase tracking-wider">
                                            {product.category}
                                        </span>
                                        <span className="inline-flex items-center gap-1 text-[10px] font-extrabold bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-md shadow-2xs">
                                            <ShieldCheck size={11} className="text-emerald-600 shrink-0" />
                                            <span className="silver-shimmer-text">Bergaransi</span>
                                        </span>
                                    </div>
                                    <h1 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight truncate">
                                        {product.name}
                                    </h1>
                                    <p className="text-[11px] sm:text-xs text-slate-500 line-clamp-2 mt-0.5">
                                        {product.subtitle || (
                                            product.category?.toLowerCase().includes('aplikasi premium')
                                                ? 'Proses otomatis 24 jam, aman dan bergaransi'
                                                : 'Proses otomatis 24 jam, aman & langsung masuk'
                                        )}
                                    </p>
                                </div>
                            </div>

                            {/* Bagikan & Salin Link Produk (Responsif di semua perangkat) */}
                            <div className="pt-2.5 border-t border-slate-100/90 flex flex-wrap items-center justify-between gap-2">
                                <span className="text-[10.5px] font-bold text-slate-400">
                                    Bagikan produk ini:
                                </span>
                                <div className="flex flex-wrap items-center gap-1.5">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const url = window.location.href;
                                            navigator.clipboard?.writeText(url);
                                            notifySuccess('Link produk berhasil disalin!');
                                        }}
                                        title="Salin Link Produk"
                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-50 hover:bg-purple-50 border border-slate-200/80 hover:border-purple-200 text-slate-700 hover:text-purple-700 text-[10.5px] font-bold transition-colors cursor-pointer active:scale-[0.97]"
                                    >
                                        <Copy size={11.5} className="shrink-0" />
                                        <span>Salin Link</span>
                                    </button>

                                    <a
                                        href={`https://wa.me/?text=${encodeURIComponent(`Cek ${product.name} di Noxarianet: ${typeof window !== 'undefined' ? window.location.href : ''}`)}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        title="Bagikan ke WhatsApp"
                                        className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-200/80 text-emerald-700 text-[10.5px] font-bold transition-colors active:scale-[0.97]"
                                    >
                                        <svg className="w-3.5 h-3.5 fill-emerald-600 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                                            <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.516.078-1.188.109-1.922-.125-.453-.141-1.047-.344-1.781-.656-3.109-1.344-5.141-4.5-5.297-4.703-.156-.203-1.266-1.688-1.266-3.219s.797-2.281 1.078-2.594c.281-.313.609-.391.813-.391.203 0 .406 0 .578.016.188.016.438-.078.688.531.25.609.859 2.109.938 2.266.078.156.125.344.016.547-.109.203-.156.344-.313.531-.156.188-.328.406-.469.547-.156.156-.313.328-.141.641.172.313.781 1.281 1.672 2.078 1.156 1.031 2.125 1.344 2.438 1.5.313.156.484.125.672-.078.188-.203.766-.891.969-1.203.203-.313.406-.266.688-.156.281.109 1.797.844 2.109 1 .313.156.516.234.594.359.078.125.078.734-.172 1.438z" />
                                        </svg>
                                        <span>WA</span>
                                    </a>

                                    <button
                                        type="button"
                                        onClick={async () => {
                                            const url = window.location.href;
                                            if (navigator.share) {
                                                try {
                                                    await navigator.share({
                                                        title: `${product.name} — Noxarianet`,
                                                        text: `Cek ${product.name} di Noxarianet!`,
                                                        url,
                                                    });
                                                    return;
                                                } catch {
                                                    // user cancelled native share
                                                    return;
                                                }
                                            }
                                            navigator.clipboard?.writeText(url);
                                            notifySuccess('Link produk disalin untuk dibagikan!');
                                        }}
                                        title="Bagikan ke aplikasi lain"
                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-purple-50 hover:bg-purple-100/80 border border-purple-200/80 text-purple-700 text-[10.5px] font-bold transition-colors cursor-pointer active:scale-[0.97]"
                                    >
                                        <Share2 size={11.5} className="shrink-0" />
                                        <span>Lainnya</span>
                                    </button>
                                </div>
                            </div>

                            {/* Ketentuan Paket di dalam Kartu Header Produk (Sebagian tampil, bisa Lihat Semua / Perkecil) */}
                            <VariantNoteCallout variant={selectedVariant} className="mt-1" />
                        </div>

                        {/* Ringkasan Pilihan & Jaminan (Desktop Only agar mobile tetap ringkas) */}
                        <div className="hidden lg:block bg-white border border-purple-100/90 rounded-2xl p-5 shadow-2xs space-y-3.5">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                                    Ringkasan Pilihan
                                </span>
                                {selectedVariant && (
                                    <span className="text-[11px] font-bold text-purple-700 bg-purple-50 border border-purple-200/70 px-2 py-0.5 rounded-md">
                                        {selectedVariant.stock === 0 ? 'Stok Habis' : 'Siap Diproses'}
                                    </span>
                                )}
                            </div>
                            {selectedVariant ? (
                                <div className="space-y-2 text-xs">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-slate-500">Item Dipilih</span>
                                        <span className="font-bold text-slate-800 text-right truncate max-w-[200px]">{selectedVariant.name}</span>
                                    </div>
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-slate-500">Harga</span>
                                        <span className="text-right">
                                            {hasActivePromo && (
                                                <span className="block text-[11px] text-slate-400 line-through font-mono">
                                                    {formatRp(selectedNormalPrice)}
                                                </span>
                                            )}
                                            <span className="font-black text-sm text-purple-700 font-mono">
                                                {computedPrice > 0 ? formatRp(computedPrice) : 'Hubungi Admin'}
                                            </span>
                                            {hasActiveFlash && (
                                                <span className="block text-[10px] font-bold text-purple-600">
                                                    Flash Sale · sisa {selectedPromoOverlay.remaining}
                                                </span>
                                            )}
                                            {hasActiveProductPromo && (
                                                <span className="block text-[10px] font-bold text-purple-600">
                                                    Promo semua varian
                                                </span>
                                            )}
                                        </span>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-xs text-slate-400">Pilih paket atau nominal di sebelah kanan.</p>
                            )}
                            <div className="pt-3 border-t border-slate-100 space-y-2 text-[11px] text-slate-500">
                                <div className="flex items-center gap-2">
                                    <CheckCircle2 size={13} className="text-emerald-600 shrink-0" />
                                    <span>Pesanan otomatis diproses setelah pembayaran lunas.</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <CheckCircle2 size={13} className="text-purple-600 shrink-0" />
                                    <span>Rincian &amp; bukti transaksi dikirim ke Email Anda.</span>
                                </div>
                            </div>
                        </div>

                        {/* Toko Tutup Banner */}
                        {settings.shop_status?.isOpen === false && (
                            <div className="bg-amber-50 border border-amber-200/80 rounded-2xl p-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-amber-500/10 rounded-xl flex items-center justify-center shrink-0">
                                        <AlertTriangle className="text-amber-600" size={22} />
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-amber-800">Toko Sedang Tutup</p>
                                        <p className="text-xs text-slate-600">
                                            {settings.shop_status.message || 'Mohon maaf, toko kami sedang tutup sementara dan tidak menerima pesanan baru.'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Sold Out Banner */}
                        {product.status === 'sold_out' && (
                            <div className="bg-rose-50 border border-rose-200/80 rounded-2xl p-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-rose-100 rounded-xl flex items-center justify-center shrink-0">
                                        <AlertCircle className="text-rose-600" size={22} />
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-rose-700">Stok Habis</p>
                                        <p className="text-xs text-slate-600">Produk ini sedang tidak tersedia. Silakan cek kembali nanti.</p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </aside>

                    {/* ═══ KOLOM KANAN: STEPPER & FORM CHECKOUT ═══ */}
                    <div className="lg:col-span-7">

                {/* Step Progress (Full-Width 3-Step Bar, Label Tampil di Mobile & Desktop) */}
                <div className="bg-white border border-purple-100/90 rounded-2xl p-1.5 shadow-2xs mb-4 sm:mb-5 grid grid-cols-3 gap-1">
                    {steps.map((s, i) => {
                        const isDone = step > i + 1;
                        const isCurrent = step === i + 1;

                        return (
                            <div
                                key={i}
                                className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-[11px] sm:text-xs font-bold transition-colors ${isCurrent
                                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-xs'
                                    : isDone
                                        ? 'bg-purple-50 text-purple-700'
                                        : 'text-slate-400'
                                    }`}
                            >
                                <span
                                    className={`w-4.5 h-4.5 sm:w-5 sm:h-5 rounded-full flex items-center justify-center text-[10px] font-extrabold shrink-0 ${isCurrent
                                        ? 'bg-white/20 text-white'
                                        : isDone
                                            ? 'bg-purple-600 text-white'
                                            : 'bg-slate-100 text-slate-400'
                                        }`}
                                >
                                    {isDone ? <CheckCircle2 size={12} /> : i + 1}
                                </span>
                                <span className="truncate">{s}</span>
                            </div>
                        );
                    })}
                </div>

                {/* Card */}
                <AnimatePresence mode="wait">
                    <motion.div
                        key={step}
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -16 }}
                        transition={{ duration: 0.25 }}
                        className="bg-white border border-purple-100 rounded-2xl p-4 sm:p-6 shadow-sm"
                    >
                        {step === 1 && (
                            <div>
                                <ServerSelector
                                    servers={product?.servers || []}
                                    activeVendor={vendor}
                                    onSelectServer={handleSelectServer}
                                />
                                <div className="flex items-center justify-between mb-3">
                                    <h2 className="text-sm sm:text-base font-bold text-slate-900">{selectionLabel}</h2>
                                    {selectedVariant && (
                                        <span className="text-[11px] sm:text-xs font-bold text-purple-700 bg-purple-50 px-2.5 py-0.5 rounded-full border border-purple-200/80 truncate max-w-[180px]">
                                            {selectedVariant.name}
                                        </span>
                                    )}
                                </div>
                                <VariantSelector
                                    variants={(
                                        (product?.servers?.find(s => s.vendor === vendor)?.variants) ||
                                        product?.variants ||
                                        []
                                    ).map((v) => ({
                                        ...v,
                                        flashSale: toVariantPromoOverlay(flashItems, productPromos, v),
                                    }))}
                                    selectedVariant={selectedVariant}
                                    setSelectedVariant={handleSelectVariant}
                                    showAllVariants={showAllVariants}
                                    setShowAllVariants={setShowAllVariants}
                                />
                                {/* Features */}
                                {product.features && product.features.length > 0 && (
                                    <div className="border-t border-slate-100 pt-4 mb-5 mt-5">
                                        <p className="text-xs text-slate-500 uppercase tracking-wider mb-2.5">Fitur Termasuk</p>
                                        <div className="grid grid-cols-2 gap-2">
                                            {product.features.map((f, i) => (
                                                <div key={i} className="flex items-center gap-2 text-sm text-slate-600">
                                                    <CheckCircle2 size={14} className="text-purple-600 shrink-0" />{f}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                {/* Action bar sticky: tetap mudah dijangkau meski daftar varian panjang */}
                                <div className="sticky bottom-0 z-30 -mx-4 -mb-4 sm:-mx-6 sm:-mb-6 mt-5 rounded-b-2xl border-t border-purple-100 bg-white/95 backdrop-blur-md px-4 sm:px-6 pt-3 pb-[calc(0.75rem_+_env(safe-area-inset-bottom))] shadow-[0_-10px_24px_-16px_rgba(124,58,237,0.3)]">
                                    {selectedVariant && (
                                        <div className="mb-2 flex min-w-0 items-center justify-between gap-2 text-[11px] text-slate-500">
                                            <span className="truncate">
                                                Dipilih: <span className="font-bold text-slate-700">{selectedVariant.name}</span>
                                            </span>
                                            {!isServiceProduct && stepOnePrice > 0 && (
                                                <span className="shrink-0 font-mono font-bold text-purple-700">
                                                    {formatRp(stepOnePrice)}
                                                </span>
                                            )}
                                        </div>
                                    )}
                                    <div className="flex gap-3">
                                        <button
                                            onClick={() => navigate(returnTo)}
                                            className="w-1/3 bg-white hover:bg-slate-50 py-3.5 rounded-xl font-semibold text-slate-700 transition-colors border border-slate-200 text-sm"
                                        >Kembali</button>
                                        <button
                                            onClick={handleStepOneNext}
                                            disabled={isStepOneDisabled}
                                            className={`w-2/3 font-semibold py-3.5 rounded-xl transition flex items-center justify-center gap-2 text-sm ${isStepOneDisabled
                                                ? 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
                                                : 'bg-purple-600 hover:bg-purple-700 text-white'
                                                }`}
                                        >
                                            {isStepOneDisabled
                                                ? (isVariantSoldOut ? 'Stok Habis' : 'Toko Tutup')
                                                : isServiceProduct
                                                    ? <>Hubungi WhatsApp <ChevronRight size={16} /></>
                                                    : <>Lanjutkan {stepOnePrice > 0 ? `• ${formatRp(stepOnePrice)}` : ''} <ChevronRight size={16} /></>}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {step === 2 && (() => {
                            return (
                                <div>
                                    <BuyerDataForm
                                        formData={formData}
                                        handleFormChange={handleFormChange}
                                        setFormData={setFormData}
                                        dynamicFields={dynamicFields}
                                        fieldData={fieldData}
                                        setFieldData={setFieldData}
                                        providerQty={providerQty}
                                        setProviderQty={setProviderQty}
                                        selectedVariant={selectedVariant}
                                        handleValidateAccount={handleValidateAccount}
                                        isValidating={isValidating}
                                        validatedAccount={validatedAccount}
                                        validationError={validationError}
                                        validationMandatory={isValidationMandatory}
                                        setValidatedAccount={setValidatedAccount}
                                        setValidationError={setValidationError}
                                        vendor={vendor}
                                        product={product}
                                    />

                                    {/* Order Summary */}
                                    {selectedVariant?.price > 0 && (
                                        <div className="bg-purple-50/50 border border-purple-100 rounded-xl p-4 mb-5 text-sm">
                                            <div className="flex justify-between text-slate-500 mb-1">
                                                <span>{selectedVariant?.name}</span>
                                                <span className={hasActivePromo ? 'line-through' : ''}>
                                                    {formatRp(hasActivePromo ? selectedNormalPrice : computedPrice)}
                                                </span>
                                            </div>
                                            {hasActiveFlash && (
                                                <div className="flex justify-between text-purple-700 mb-1">
                                                    <span>Flash Sale · sisa {selectedPromoOverlay.remaining}</span>
                                                    <span>{formatRp(computedPrice)}</span>
                                                </div>
                                            )}
                                            {hasActiveProductPromo && (
                                                <div className="flex justify-between text-purple-700 mb-1">
                                                    <span>Promo semua varian</span>
                                                    <span>{formatRp(computedPrice)}</span>
                                                </div>
                                            )}
                                            <div className="flex justify-between text-slate-800 font-bold border-t border-slate-100 pt-2 mt-2">
                                                <span>Total</span>
                                                <span className="text-purple-600">{formatRp(computedPrice)}{paymentMethod === 'gateway' && <span className="text-slate-400 font-normal text-xs"> + fee QRIS</span>}</span>
                                            </div>
                                        </div>
                                    )}

                                    {/* Payment Method Selector */}
                                    {selectedVariant?.price > 0 && user && (
                                        <div className="mb-5 border border-slate-200 rounded-xl overflow-hidden">
                                            <div className="bg-slate-50 p-3 border-b border-slate-200">
                                                <h3 className="text-sm font-bold text-slate-800">Metode Pembayaran</h3>
                                            </div>
                                            <div className="p-2 space-y-1">
                                                <label className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors ${paymentMethod === 'gateway' ? 'bg-purple-50 border-purple-200' : 'border-transparent hover:bg-slate-50'}`}>
                                                    <div className="flex items-center gap-3">
                                                        <input type="radio" name="payment_method" value="gateway" checked={paymentMethod === 'gateway'} onChange={() => setPaymentMethod('gateway')} className="w-4 h-4 text-purple-600 border-slate-300 focus:ring-purple-500" />
                                                        <span className="text-sm font-semibold text-slate-700">QRIS (Otomatis)</span>
                                                    </div>
                                                </label>
                                                <label className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors ${paymentMethod === 'balance' ? 'bg-purple-50 border-purple-200' : 'border-transparent hover:bg-slate-50'} ${user.balance < computedPrice ? 'opacity-50' : ''}`}>
                                                    <div className="flex items-center gap-3">
                                                        <input type="radio" name="payment_method" value="balance" checked={paymentMethod === 'balance'} disabled={user.balance < computedPrice} onChange={() => setPaymentMethod('balance')} className="w-4 h-4 text-purple-600 border-slate-300 focus:ring-purple-500" />
                                                        <div>
                                                            <span className="text-sm font-semibold text-slate-700 block">Saldo Akun</span>
                                                            <span className="text-xs text-slate-500">Tersedia: {formatRp(user.balance)}</span>
                                                        </div>
                                                    </div>
                                                    {user.balance < computedPrice && (
                                                        <span className="text-xs text-red-500 font-medium">Saldo tidak cukup</span>
                                                    )}
                                                </label>
                                            </div>
                                        </div>
                                    )}

                                    {/* Informasi Pengiriman Otomatis */}
                                    {selectedVariant?.price > 0 && (
                                        <div className="bg-purple-50/60 border border-purple-100 rounded-xl p-3 sm:p-3.5 mb-5 flex items-center gap-2.5 text-xs text-slate-600">
                                            <ShieldCheck size={16} className="text-purple-600 shrink-0" />
                                            <p className="leading-relaxed">
                                                Bukti pembayaran dan rincian pesanan otomatis dikirimkan ke <strong>Email</strong> Anda.
                                            </p>
                                        </div>
                                    )}

                                    <div className="flex gap-3 mt-5">
                                        <button
                                            onClick={() => { setStep(1); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                                            disabled={isSubmitting || isValidating}
                                            className="w-1/3 bg-white hover:bg-slate-50 py-3.5 rounded-xl font-semibold text-slate-700 transition-colors border border-slate-200 text-sm disabled:opacity-50"
                                        >Kembali</button>
                                        <button
                                            onClick={handleProceedToPayment}
                                            disabled={isCheckoutDisabled}
                                            className={`w-2/3 py-3.5 rounded-xl font-semibold transition-colors flex items-center justify-center gap-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed ${isCheckoutDisabled
                                                ? 'bg-purple-600/50 text-white/80'
                                                : 'bg-purple-600 hover:bg-purple-700 text-white'
                                                }`}
                                        >
                                            {isSubmitting ? (
                                                <><Loader2 size={16} className="animate-spin" /> Memproses...</>
                                            ) : isVariantSoldOut ? (
                                                'Stok Habis'
                                            ) : isShopClosed ? (
                                                'Toko Tutup'
                                            ) : isValidating ? (
                                                <><Loader2 size={16} className="animate-spin" /> Memverifikasi ID...</>
                                            ) : (
                                                selectedVariant?.price === 0 ? 'Kirim ke WhatsApp' : <>Lanjut Bayar {computedPrice > 0 ? `• ${formatRp(computedPrice)}` : ''} <ChevronRight size={16} /></>
                                            )}
                                        </button>
                                    </div>
                                    {isSubmitting && isSlowSubmitting && (
                                        <p className="text-xs text-slate-500 mt-3 text-center">
                                            Masih memproses pembayaran. Jangan tutup halaman ini.
                                        </p>
                                    )}
                                    {!isCheckoutDisabled && isValidationRequired && !isAccountValid && (
                                        <p className="text-xs text-purple-600 mt-3 text-center">
                                            Klik Lanjut Bayar untuk verifikasi ID akun sebelum pembayaran.
                                        </p>
                                    )}
                                </div>
                            );
                        })()}

                        {step === 3 && (
                            <PaymentStep
                                orderStatus={orderStatus}
                                paymentResult={paymentResult}
                                isRefreshing={isRefreshing}
                                manualRefresh={manualRefresh}
                                downloadQR={downloadQR}
                                copied={copied}
                                copyToClipboard={copyToClipboard}
                                handleSudahBayar={handleSudahBayar}
                                validTexts={validTexts}
                                setStep={setStep}
                                product={product}
                                rating={rating}
                                setRating={setRating}
                                testimonialMsg={testimonialMsg}
                                setTestimonialMsg={setTestimonialMsg}
                                isSubmitting={isSubmitting}
                                submitTestimonial={submitTestimonial}
                                testimonialSubmitted={testimonialSubmitted}
                            />
                        )}
                    </motion.div>
                </AnimatePresence>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default ProductPage;

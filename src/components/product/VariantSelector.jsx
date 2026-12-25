import { Link } from 'react-router-dom';
import { Check, FileText, Zap, Clock, AlertCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { formatRp } from '../../utils/currencyUtils';

function isVariantOutOfStock(variant) {
    return variant.stock === 0 || variant.stock === null || variant.stock === undefined;
}

const INITIAL_VISIBLE_COUNT = 6;

const VariantSelector = ({ variants, selectedVariant, setSelectedVariant, showAllVariants, setShowAllVariants }) => {
    if (!variants || variants.length === 0) return null;

    const allOutOfStock = variants.every(isVariantOutOfStock);
    const hasMore = variants.length > INITIAL_VISIBLE_COUNT;
    const variantsToDisplay = showAllVariants ? variants : variants.slice(0, INITIAL_VISIBLE_COUNT);

    // Grid adaptif agar tidak bolong saat jumlah varian sedikit (1, 2, atau 4 paket)
    const gridColsClass =
        variantsToDisplay.length === 1
            ? 'grid-cols-1'
            : variantsToDisplay.length === 2 || variantsToDisplay.length === 4
                ? 'grid-cols-2'
                : 'grid-cols-2 sm:grid-cols-3';

    return (
        <div className="mb-4 space-y-3">
            {/* Banner Informasi Jika Semua Paket Habis */}
            {allOutOfStock && (
                <div className="flex items-start gap-2.5 bg-rose-50/80 border border-rose-200/80 rounded-xl p-3 text-left">
                    <AlertCircle size={16} className="text-rose-500 shrink-0 mt-0.5" />
                    <div className="text-xs leading-relaxed text-slate-700">
                        <p className="font-bold text-rose-700">Semua paket di server ini sedang habis</p>
                        <p className="text-slate-600 mt-0.5">
                            Silakan coba pilih server lain di atas jika tersedia, atau{' '}
                            <Link to="/cs" className="font-bold text-purple-600 hover:underline">
                                hubungi CS
                            </Link>{' '}
                            untuk info restok.
                        </p>
                    </div>
                </div>
            )}

            {/* Grid Pilihan Paket Utuh (Tanpa Terpotong Gradient) */}
            <div className={`grid ${gridColsClass} gap-2.5`}>
                {variantsToDisplay.map((variant) => {
                    const isSelected = selectedVariant?.id === variant.id;
                    const outOfStock = isVariantOutOfStock(variant);
                    const isManual = variant.order_process?.toLowerCase() === 'manual';
                    const price = variant.sell_price || variant.price;
                    const flash = variant.flashSale;
                    const hasFlash = Boolean(flash && !flash.soldOut && flash.flashPrice > 0);
                    const flashDiscount = hasFlash && price > flash.flashPrice
                        ? Math.round(((price - flash.flashPrice) / price) * 100)
                        : 0;

                    return (
                        <button
                            key={variant.id}
                            type="button"
                            onClick={() => {
                                if (!outOfStock) setSelectedVariant(variant);
                            }}
                            disabled={outOfStock}
                            className={`group p-3 rounded-xl border transition-colors duration-150 text-left relative flex flex-col justify-between min-h-[76px] ${
                                outOfStock
                                    ? 'border-slate-200/80 bg-slate-50/80 cursor-not-allowed'
                                    : isSelected
                                        ? 'border-purple-600 bg-purple-50/60 ring-1 ring-purple-600/40 shadow-[0_4px_14px_-4px_rgba(124,58,237,0.2)] cursor-pointer'
                                        : 'border-slate-200/90 bg-white hover:border-purple-300 hover:bg-purple-50/20 cursor-pointer active:scale-[0.99]'
                            }`}
                        >
                            {/* Baris 1: Nama Paket & Indikator Radio/Check */}
                            <div className="flex items-start justify-between gap-2 w-full">
                                <span className={`text-xs sm:text-[13px] font-bold leading-snug line-clamp-2 ${
                                    outOfStock
                                        ? 'text-slate-400'
                                        : isSelected
                                            ? 'text-purple-950 font-extrabold'
                                            : 'text-slate-800 group-hover:text-purple-900'
                                }`}>
                                    {variant.name}
                                </span>

                                {!outOfStock && (
                                    isSelected ? (
                                        <span className="w-4 h-4 rounded-full bg-purple-600 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                                            <Check size={10} strokeWidth={3} />
                                        </span>
                                    ) : (
                                        <span className="w-4 h-4 rounded-full border border-slate-300 group-hover:border-purple-400 shrink-0 mt-0.5 transition-colors" />
                                    )
                                )}
                            </div>

                            {/* Baris 2: Harga & Status Proses */}
                            <div className="mt-2.5 pt-2 border-t border-slate-100/90 flex flex-wrap items-center justify-between gap-1.5 w-full">
                                <div className="min-w-0">
                                    {hasFlash ? (
                                        <div className="flex flex-wrap items-baseline gap-1.5">
                                            <span className={`text-xs sm:text-sm font-extrabold font-mono tracking-tight tabular-nums ${
                                                outOfStock ? 'text-slate-400 line-through' : 'text-purple-700'
                                            }`}>
                                                {formatRp(flash.flashPrice)}
                                            </span>
                                            <span className="text-[10px] text-slate-400 line-through font-mono">
                                                {formatRp(price)}
                                            </span>
                                        </div>
                                    ) : (
                                        <span className={`text-xs sm:text-sm font-extrabold font-mono tracking-tight tabular-nums ${
                                            outOfStock
                                                ? 'text-slate-400 line-through'
                                                : isSelected
                                                    ? 'text-purple-700'
                                                    : 'text-slate-900'
                                        }`}>
                                            {price > 0 ? formatRp(price) : 'Hubungi Admin'}
                                        </span>
                                    )}
                                    {flash && (
                                        <p className={`text-[9px] font-bold leading-tight mt-0.5 ${hasFlash ? 'text-purple-600' : 'text-slate-400'}`}>
                                            {flash.isProductPromo
                                                ? (hasFlash ? 'Promo semua varian' : 'Promo tidak berlaku')
                                                : hasFlash
                                                    ? `Flash Sale · sisa ${flash.remaining}`
                                                    : 'Kuota Flash Sale habis'}
                                        </p>
                                    )}
                                </div>

                                <div className="flex items-center gap-1">
                                    {hasFlash && flashDiscount > 0 && (
                                        <span className="text-[9px] font-extrabold text-white bg-gradient-to-r from-purple-600 to-indigo-600 px-1.5 py-0.5 rounded-md leading-none">
                                            -{flashDiscount}%
                                        </span>
                                    )}
                                    {outOfStock ? (
                                        <span className="text-[9px] font-bold text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded-md border border-rose-200/80 leading-none">
                                            Habis
                                        </span>
                                    ) : isManual ? (
                                        <span className="inline-flex items-center gap-0.5 text-[9px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded-md border border-amber-200/80 leading-none">
                                            <Clock size={8.5} />
                                            Manual
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center gap-0.5 text-[9px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-md border border-emerald-200/80 leading-none">
                                            <Zap size={8.5} className="fill-emerald-500 text-emerald-600" />
                                            Satset!
                                        </span>
                                    )}

                                    {variant.note && !outOfStock && (
                                        <span
                                            className="text-[9px] font-semibold text-purple-700 bg-purple-100/70 px-1.5 py-0.5 rounded-md border border-purple-200/60 inline-flex items-center gap-0.5 leading-none"
                                            title="Ada catatan paket"
                                        >
                                            <FileText size={8.5} className="text-purple-600" />
                                        </span>
                                    )}
                                </div>
                            </div>
                        </button>
                    );
                })}
            </div>

            {hasMore && (
                <button
                    type="button"
                    onClick={() => setShowAllVariants(!showAllVariants)}
                    className="w-full py-2.5 flex items-center justify-center gap-1.5 text-xs sm:text-sm font-bold text-purple-700 hover:text-purple-800 bg-purple-50/70 hover:bg-purple-100/70 rounded-xl transition-colors border border-purple-200/80 cursor-pointer"
                >
                    <span>
                        {showAllVariants
                            ? 'Sembunyikan Sebagian'
                            : `Lihat Semua Pilihan Paket (${variants.length})`}
                    </span>
                    {showAllVariants ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                </button>
            )}
        </div>
    );
};

export default VariantSelector;

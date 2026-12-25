import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Smartphone } from 'lucide-react';
import { iconMap, iconColorMap, badgeColorMap, isProductSoldOut } from '../../utils/iconConfig';
import BrandVisualIcon, { resolveBrandVisual } from '../ui/BrandVisualIcon';

/**
 * ProductIcon — Renders product image from DB first, then branded Game/E-Wallet emblem, or fallback Lucide icon.
 * Tetap diekspor agar komponen lain (seperti FlashSaleShowcase) dapat memakainya.
 */
const ProductIcon = ({ product, fallbackIcon: FallbackIcon, className = '' }) => {
    const [imageError, setImageError] = useState(false);
    const imageUrl = (product.image || product.icon || '').trim();
    const iconColor = iconColorMap[product.icon] || 'bg-purple-50 text-purple-600 border border-purple-100';

    const isUrl = imageUrl && (imageUrl.startsWith('http://') || imageUrl.startsWith('https://') || imageUrl.startsWith('/'));
    const brandVisual = resolveBrandVisual(product);

    if (isUrl && !imageError) {
        return (
            <div
                onContextMenu={(e) => e.preventDefault()}
                className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl overflow-hidden transition-all duration-300 mb-3 sm:mb-4 mt-1 group-hover:scale-105 border border-slate-100 bg-slate-50 flex items-center justify-center flex-shrink-0 select-none ${className}`}
            >
                <img
                    src={imageUrl}
                    alt={product.name}
                    draggable={false}
                    className="w-full h-full object-cover rounded-2xl pointer-events-none select-none"
                    referrerPolicy="no-referrer"
                    onError={() => setImageError(true)}
                />
                <div className="absolute inset-0 z-[1]" aria-hidden="true" />
            </div>
        );
    }

    if (brandVisual) {
        return (
            <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl overflow-hidden transition-all duration-300 mb-3 sm:mb-4 mt-1 group-hover:scale-105 border border-white/40 shadow-sm flex items-center justify-center flex-shrink-0 ${className}`}>
                <BrandVisualIcon product={product} />
            </div>
        );
    }

    return (
        <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center transition-all duration-300 mb-3 sm:mb-4 mt-1 ${iconColor} group-hover:scale-105 flex-shrink-0 ${className}`}>
            <FallbackIcon size={26} className="sm:w-7 sm:h-7" />
        </div>
    );
};

/**
 * ProductCard — Gaya App-Tile: ikon/gambar full-bleed di atas dengan badge status,
 * dan pembungkus putih bersih untuk nama aplikasi di bagian bawah.
 */
const ProductCard = ({ product, showPrice = false }) => {
    const [imageError, setImageError] = useState(false);
    const IconComp = iconMap[product.icon] || Smartphone;
    const iconColor = iconColorMap[product.icon] || 'bg-purple-50 text-purple-600';
    const badgeStyle = badgeColorMap[product.badgeColor] || { bg: 'bg-slate-50', text: 'text-slate-600', border: 'border-slate-100' };
    const isSoldOut = isProductSoldOut(product);

    const imageUrl = (product.image || product.icon || '').trim();
    const isUrl = imageUrl && (imageUrl.startsWith('http://') || imageUrl.startsWith('https://') || imageUrl.startsWith('/'));
    const brandVisual = resolveBrandVisual(product);

    // Determine link target
    const isWebsiteService = product.name?.toLowerCase().includes('pembuatan website') || product.name?.toLowerCase().includes('jasa website');
    let productLink;
    if (isWebsiteService) {
        productLink = '/website-order';
    } else if (product.is_service_table) {
        productLink = `/service/${product.id}`;
    } else {
        productLink = `/product/${product.id}`;
    }

    // Starting price for services
    const startingPrice = showPrice && product.variants && product.variants.length > 0
        ? Math.min(...product.variants.map(v => v.price))
        : 0;

    return (
        <Link
            to={productLink}
            title={product.name}
            className={`group relative bg-white rounded-2xl overflow-hidden border border-slate-200/80 hover:border-purple-300 transition-all duration-200 flex flex-col shadow-[0_2px_10px_rgba(124,58,237,0.04)] hover:shadow-[0_12px_24px_-6px_rgba(124,58,237,0.14)] hover:-translate-y-1 active:scale-[0.98] ${isSoldOut ? 'opacity-80' : ''}`}
        >
            {/* Area Gambar / Ikon Full-Bleed */}
            <div
                onContextMenu={(e) => e.preventDefault()}
                className="relative w-full aspect-square overflow-hidden bg-slate-50 flex items-center justify-center select-none"
            >
                {isUrl && !imageError ? (
                    <>
                        <img
                            src={imageUrl}
                            alt={product.name}
                            loading="lazy"
                            decoding="async"
                            draggable={false}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 pointer-events-none select-none"
                            referrerPolicy="no-referrer"
                            onError={() => setImageError(true)}
                        />
                        <div className="absolute inset-0 z-[1]" aria-hidden="true" />
                    </>
                ) : brandVisual ? (
                    <div className="w-full h-full group-hover:scale-105 transition-transform duration-300">
                        <BrandVisualIcon product={product} />
                    </div>
                ) : (
                    <div className={`w-full h-full flex items-center justify-center border-0 rounded-none ${iconColor}`}>
                        <IconComp className="w-10 h-10 sm:w-12 sm:h-12 group-hover:scale-110 transition-transform duration-300" />
                    </div>
                )}

                {/* Badge Opsional di Pojok Kanan Atas */}
                {product.badge && !isSoldOut && (
                    <span className={`absolute top-1.5 right-1.5 sm:top-2 sm:right-2 text-[8.5px] sm:text-[9px] font-bold px-1.5 py-0.5 rounded-md uppercase tracking-wider border shadow-2xs ${badgeStyle.bg} ${badgeStyle.text} ${badgeStyle.border}`}>
                        {product.badge}
                    </span>
                )}

                {/* Pill Status di Pojok Kiri Bawah Gambar */}
                <span
                    className={`absolute bottom-1.5 left-1.5 sm:bottom-2 sm:left-2 px-1.5 sm:px-2 py-0.5 rounded-md text-[8.5px] sm:text-[9.5px] font-extrabold tracking-wide shadow-sm ${
                        isSoldOut
                            ? 'bg-rose-500 text-white'
                            : 'bg-emerald-500 text-white'
                    }`}
                >
                    {isSoldOut ? 'Habis' : 'Tersedia'}
                </span>
            </div>

            {/* Pembungkus Putih Nama Aplikasi di Bawah */}
            <div className="bg-white border-t border-slate-100 px-2 py-2 sm:px-2.5 sm:py-2.5 text-center">
                <h3 className="text-[11px] sm:text-xs font-bold text-slate-800 truncate leading-tight group-hover:text-purple-600 transition-colors">
                    {product.name}
                </h3>
                {showPrice && (
                    <p className="text-[10px] text-purple-600 font-bold truncate mt-0.5">
                        {startingPrice > 0 ? `Mulai Rp ${startingPrice.toLocaleString('id-ID')}` : 'Tanya via Chat'}
                    </p>
                )}
            </div>
        </Link>
    );
};

export { ProductIcon };
export default ProductCard;

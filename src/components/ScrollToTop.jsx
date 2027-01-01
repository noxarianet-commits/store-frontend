import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const ScrollToTop = () => {
    const { pathname } = useLocation();

    // Hanya reset saat pathname berubah. Perubahan query (mis. ?tab=e-wallet)
    // di halaman yang sama tidak boleh menggulung halaman ke atas.
    useEffect(() => {
        window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }, [pathname]);

    return null;
};

export default ScrollToTop;

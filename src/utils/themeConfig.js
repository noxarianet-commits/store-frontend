/**
 * Konfigurasi Tema Frontend Noxarianet.
 * Ubah ACTIVE_THEME menjadi 'default' untuk mengembalikan tema ungu normal kapan saja.
 */
export const ACTIVE_THEME = 'newyear'; // 'default' | 'christmas' | 'newyear'
export const IS_CHRISTMAS = ACTIVE_THEME === 'christmas';
export const IS_NEW_YEAR = ACTIVE_THEME === 'newyear';

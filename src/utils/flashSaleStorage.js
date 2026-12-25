/**
 * Helper status & format sesi Flash Sale.
 *
 * Data sesi sekarang berasal dari backend (`GET /api/flash-sales/active` dan
 * `/api/admin/flash-sales`), bukan localStorage lagi. File ini hanya menyimpan
 * helper murni untuk membaca jendela waktu sesi.
 */

export function getSessionStatus(session, nowMs = Date.now()) {
    if (!session?.isActive) return 'inactive';
    const start = new Date(session.startAt).getTime();
    const end = new Date(session.endAt).getTime();
    if (Number.isNaN(start) || Number.isNaN(end)) return 'inactive';
    if (nowMs < start) return 'upcoming';
    if (nowMs >= start && nowMs < end) return 'live';
    return 'ended';
}

export function formatSessionHourRange(session) {
    const start = new Date(session.startAt);
    const end = new Date(session.endAt);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return '—';
    const fmt = (d) => d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    return `${fmt(start)} - ${fmt(end)}`;
}

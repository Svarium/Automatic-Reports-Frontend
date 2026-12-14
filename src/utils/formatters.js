/**
 * Formats an ISO date string (YYYY-MM-DD) using the active locale without UTC timezone shift.
 * @param {string|null|undefined} dateStr
 * @param {string} locale
 * @returns {string|null}
 */
export const formatReferenceDate = (dateStr, locale = 'es-AR') => {
    if (!dateStr || typeof dateStr !== 'string') return null;
    const parts = dateStr.split('-').map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return dateStr;

    const [year, month, day] = parts;
    const localDate = new Date(year, month - 1, day);
    return localDate.toLocaleDateString(locale, {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    });
};

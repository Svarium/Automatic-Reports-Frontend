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

/**
 * Parses a "X de Y ..." classes string where X is the average completed count and Y is the total count.
 * @param {string|null|undefined} str
 * @returns {{ current: number, total: number, percent: number, percentFormatted: string }|null}
 */
export const parseClassesRatio = (str) => {
    if (!str || typeof str !== 'string' || !str.includes(' de ')) return null;
    const parts = str.split(' de ');
    if (parts.length < 2) return null;

    const current = parseFloat(parts[0]);
    const total = parseFloat(parts[1].split(' ')[0]);
    if (Number.isNaN(current) || Number.isNaN(total) || total <= 0) return null;

    const percent = Math.min(100, Math.max(0, (current / total) * 100));
    return {
        current,
        total,
        percent,
        percentFormatted: percent === 100 ? '100' : percent.toFixed(1),
    };
};

/**
 * Parses a "X de Y ..." courses string.
 * Handles the special exception routes where total === 1 and X is a 0.0–1.0 proportion (e.g., "0.9 de 1" -> 90% of 1 course).
 * @param {string|null|undefined} str
 * @param {Function} t
 * @returns {{ current: number, total: number, percent: number, label: string }}
 */
export const parseCoursesProgress = (str, t) => {
    if (!str || typeof str !== 'string') {
        return { current: 0, total: 1, percent: 0, label: t('courses.percentOfCourses', { percent: 0, total: 0 }) };
    }
    const parts = str.split(' de ');
    if (parts.length < 2) {
        return { current: 0, total: 1, percent: 0, label: str };
    }

    const current = parseFloat(parts[0]) || 0;
    const total = parseFloat(parts[1].split(' ')[0]) || 1;
    const rawPercent = total === 1 ? (current / total) * 100 : current;
    const percent = Math.min(100, Math.max(0, rawPercent));
    const displayPercent = total === 1 ? Math.round(percent * 10) / 10 : current;
    const labelKey = total === 1 ? 'courses.percentOfCourse' : 'courses.percentOfCourses';

    return {
        current,
        total,
        percent,
        label: t(labelKey, { percent: displayPercent, total }),
    };
};

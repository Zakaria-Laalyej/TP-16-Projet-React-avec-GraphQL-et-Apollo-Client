/**
 * Formate une date renvoyée par GraphQL (ISO, yyyy-MM-dd, timestamp Java Date, etc.)
 * @param {string|number|null|undefined} rawDate
 * @returns {string}
 */
export function formatDate(rawDate) {
  if (!rawDate) return '—';
  const normalized = typeof rawDate === 'string'
    ? rawDate
        .replace(' ', 'T')
        .replace(/\.0$/, '')
        .replace(/T(\d{2}:\d{2}:\d{2})/g, (m) => m)
    : rawDate;
  const candidate = typeof rawDate === 'string' && /^[A-Za-z]{3}\s/.test(rawDate)
    ? rawDate.replace(/\s+(WEST|WET|CET|CEST)\s+/i, ' ')
    : normalized;
  const parsed = new Date(candidate);
  if (Number.isNaN(parsed.getTime())) {
    return String(rawDate);
  }
  return parsed.toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  });
}

/**
 * Formate un montant en devise (MAD / DH ou €)
 * @param {number|null|undefined} amount
 * @returns {string}
 */
export function formatAmount(amount) {
  const num = Number(amount);
  if (Number.isNaN(num)) return '0.00 DH';
  return `${num.toLocaleString('fr-FR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} DH`;
}

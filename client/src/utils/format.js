import { site } from '@/data/site';

const dateFmt = new Intl.DateTimeFormat(site.locale, {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});
const dateTimeFmt = new Intl.DateTimeFormat(site.locale, {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});
const moneyFmt = new Intl.NumberFormat(site.locale, {
  style: 'currency',
  currency: site.currency,
  maximumFractionDigits: 2,
});

const valid = (d) => d && !Number.isNaN(new Date(d).getTime());

export const formatDate = (d) => (valid(d) ? dateFmt.format(new Date(d)) : '—');
export const formatDateTime = (d) => (valid(d) ? dateTimeFmt.format(new Date(d)) : '—');
export const formatMoney = (n) =>
  n === null || n === undefined || n === '' ? '—' : moneyFmt.format(Number(n));

/** yyyy-mm-dd in local time, for <input type="date"> */
export const toDateInput = (d = new Date()) => {
  const x = new Date(d);
  const pad = (n) => String(n).padStart(2, '0');
  return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`;
};

export function timeAgo(d) {
  if (!valid(d)) return '';
  const s = Math.round((Date.now() - new Date(d).getTime()) / 1000);
  const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  const units = [
    ['year', 31536000],
    ['month', 2592000],
    ['week', 604800],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ];
  for (const [unit, secs] of units) {
    if (Math.abs(s) >= secs) return rtf.format(-Math.round(s / secs), unit);
  }
  return 'just now';
}

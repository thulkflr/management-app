// lib/format.js - parsing and display formatting shared by every page
import { format } from 'date-fns';

export const CURRENCY = 'JOD';

/**
 * Sheet cells arrive as text. If the column is formatted as currency they look
 * like "JOD 1,200.500" or "-$80", so pick the number out of the text.
 */
export function toNumber(value) {
    const plain = Number(value);
    if (Number.isFinite(plain)) return plain;
    const text = String(value ?? '').replace(/,/g, '');
    const digits = text.match(/\d+(\.\d+)?/);
    if (!digits) return 0;
    return /^\s*[-(]|-\s*\d/.test(text) ? -Number(digits[0]) : Number(digits[0]);
}

export const parseAmount = (value) => Math.abs(toNumber(value));

/** A dinar has 1,000 fils, so money is kept to three decimals. */
export const roundMoney = (value) => Math.round(toNumber(value) * 1000) / 1000;

/** 1234 -> "1,234", 1234.5 -> "1,234.50", 0.125 -> "0.125" */
export function formatAmount(value) {
    const fils = Math.abs(Math.round(toNumber(value) * 1000));
    const digits = fils % 1000 === 0 ? 0 : fils % 10 === 0 ? 2 : 3;
    return (fils / 1000).toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

/** 1234.5 -> "JOD 1,234.50", -80 -> "-JOD 80". The space never wraps. */
export const formatMoney = (value) =>
    `${roundMoney(value) < 0 ? '-' : ''}${CURRENCY}\u00a0${formatAmount(value)}`;

/** Returns null for empty or unparseable dates. */
export function toDate(value) {
    if (!value) return null;
    // A bare date means that day here, not midnight in London.
    const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00` : value);
    return Number.isNaN(date.getTime()) ? null : date;
}

/** The yyyy-MM-dd text that <input type="date"> needs, or ''. */
export function toDateInput(value) {
    if (/^\d{4}-\d{2}-\d{2}/.test(value)) return String(value).slice(0, 10);
    const date = toDate(value);
    return date ? format(date, 'yyyy-MM-dd') : '';
}

export const byDateDesc = (a, b) => (toDate(b.date)?.getTime() ?? 0) - (toDate(a.date)?.getTime() ?? 0);

export const formatDate = (value) =>
    toDate(value)?.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) ?? 'No date';

export const formatShortDate = (value) =>
    toDate(value)?.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) ?? 'No date';

export const formatTime = (value) =>
    toDate(value)?.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) ?? '';

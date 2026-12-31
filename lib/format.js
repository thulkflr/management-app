// lib/format.js - display formatting shared by every page

export const parseAmount = (value) =>
    Math.abs(Number(String(value ?? '').replace(/[^0-9.-]+/g, '')) || 0);

/** 1234.5 -> "$1,234.50", -80 -> "-$80" */
export function formatMoney(value) {
    const amount = Number(value) || 0;
    const digits = Number.isInteger(amount) ? 0 : 2;
    const text = Math.abs(amount).toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: 2 });
    return `${amount < 0 ? '-' : ''}$${text}`;
}

/** Returns null for empty or unparseable dates. */
export function toDate(value) {
    if (!value) return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
}

export const formatDate = (value) =>
    toDate(value)?.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) ?? 'No date';

export const formatShortDate = (value) =>
    toDate(value)?.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) ?? 'No date';

export const formatTime = (value) =>
    toDate(value)?.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) ?? '';

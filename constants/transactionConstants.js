import { ArrowDownRight, ArrowUpRight, Landmark } from 'lucide-react';

export const TRANSACTION_TYPES = [
    { value: 'income',  label: 'Revenue', tone: 'success', icon: ArrowUpRight,   iconClass: 'text-success', sign: '+' },
    { value: 'expense', label: 'Expense', tone: 'danger',  icon: ArrowDownRight, iconClass: 'text-danger',  sign: '-' },
    { value: 'capital', label: 'Capital', tone: 'info',    icon: Landmark,       iconClass: 'text-info',    sign: '+' },
];

export const getTransactionType = (type) => TRANSACTION_TYPES.find(t => t.value === type) || TRANSACTION_TYPES[0];

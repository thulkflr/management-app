// app/wallet/page.js
'use client';
import { Suspense, useMemo } from 'react';
import { Plus, Search, Wallet as WalletIcon } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';
import { useAdminPage } from '@/hooks/useAdmin';
import { useFilters } from '@/hooks/useFilters';
import { useRecordPanel } from '@/hooks/useRecordPanel';
import { TRANSACTION_TYPES, getTransactionType } from '@/constants/transactionConstants';
import { byDateDesc, formatDate, formatMoney, formatShortDate, parseAmount, toDate, toDateInput, toNumber } from '@/lib/format';
import ActionButtons from '@/components/ActionButtons';
import RecordPanel, { DetailList } from '@/components/RecordPanel';
import TransactionForm from '@/components/wallet/TransactionForm';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Dropdown from '@/components/ui/Dropdown';
import EmptyState from '@/components/ui/EmptyState';
import FilterBar from '@/components/ui/FilterBar';
import Page, { PageLoading } from '@/components/ui/Page';
import PageHeader from '@/components/ui/PageHeader';
import Pagination from '@/components/ui/Pagination';
import SegmentedControl from '@/components/ui/SegmentedControl';
import SummaryStrip from '@/components/ui/SummaryStrip';

const PAGE_SIZE = 20;
const NO_FILTERS = { query: '', type: 'all', member: 'all', from: '', to: '' };

const totalOf = (list, type) => list.filter(t => t.type === type).reduce((sum, t) => sum + toNumber(t.amount), 0);
const signedAmount = (tx) => `${getTransactionType(tx.type).sign}${formatMoney(parseAmount(tx.amount))}`;

const monthOf = (tx) =>
    toDate(tx.date)?.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) ?? 'No date';

/** Splits date-sorted rows into months. netByMonth covers rows on other pages too. */
function groupByMonth(rows) {
    const months = [];
    rows.forEach(tx => {
        const label = monthOf(tx);
        if (months.at(-1)?.label !== label) months.push({ label, rows: [] });
        months.at(-1).rows.push(tx);
    });
    return months;
}

function MonthHeading({ label, net }) {
    return (
        <span className="flex items-baseline justify-between gap-3">
            <span className="text-[13px] font-medium text-foreground">{label}</span>
            <span className="tabular text-[13px] font-normal text-text-muted">Net {formatMoney(net)}</span>
        </span>
    );
}

function TransactionList({ rows, netByMonth, memberName, panel }) {
    const months = groupByMonth(rows);

    return (
        <div className="overflow-hidden rounded-xl border border-card-border bg-card-bg">
            {/* Phones */}
            <div className="md:hidden">
                {months.map(month => (
                    <section key={month.label} aria-label={month.label}>
                        <h2 className="border-b border-card-border bg-surface-raised px-4 py-2"><MonthHeading label={month.label} net={netByMonth[month.label]} /></h2>
                        <ul className="divide-y divide-card-border border-b border-card-border">
                            {month.rows.map(tx => {
                                const { icon: Icon, iconClass, label } = getTransactionType(tx.type);
                                return (
                                    <li key={tx.id}>
                                        <button type="button" onClick={() => panel.openView(tx)} className="flex w-full items-center gap-3 px-4 py-3 text-left">
                                            <Icon size={17} className={`flex-shrink-0 ${iconClass}`} aria-hidden />
                                            <span className="min-w-0 flex-1">
                                                <span dir="auto" className="block truncate text-left text-sm font-medium">{tx.description}</span>
                                                <span className="mt-0.5 block truncate text-[13px] text-text-muted">{formatShortDate(tx.date)} · {label} · {memberName(tx)}</span>
                                            </span>
                                            <span className="tabular flex-shrink-0 text-sm font-medium">{signedAmount(tx)}</span>
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    </section>
                ))}
            </div>

            {/* Tablet and up */}
            <table className="hidden w-full table-fixed text-sm md:table">
                <thead>
                    <tr className="border-b border-card-border text-left text-[13px] text-text-muted">
                        <th className="w-24 px-4 py-2.5 font-normal">Date</th>
                        <th className="px-4 py-2.5 font-normal">Description</th>
                        <th className="w-[18%] px-4 py-2.5 font-normal">Contributor</th>
                        <th className="w-28 px-4 py-2.5 font-normal">Type</th>
                        <th className="w-40 px-4 py-2.5 text-right font-normal">Amount</th>
                        <th className="w-24 px-4 py-2.5"><span className="sr-only">Actions</span></th>
                    </tr>
                </thead>
                {months.map(month => (
                    <tbody key={month.label} className="divide-y divide-card-border border-b border-card-border last:border-b-0">
                        <tr className="bg-surface-raised">
                            <th colSpan={6} scope="rowgroup" className="px-4 py-2 text-left"><MonthHeading label={month.label} net={netByMonth[month.label]} /></th>
                        </tr>
                        {month.rows.map(tx => {
                            const type = getTransactionType(tx.type);
                            return (
                                <tr key={tx.id} onClick={() => panel.openView(tx)} className="cursor-pointer transition-colors hover:bg-surface-raised">
                                    <td className="tabular whitespace-nowrap px-4 py-2 text-text-muted">{formatShortDate(tx.date)}</td>
                                    <td className="px-4 py-2">
                                        <button type="button" dir="auto" onClick={event => { event.stopPropagation(); panel.openView(tx); }} className="block max-w-full truncate rounded text-left font-medium">
                                            {tx.description}
                                        </button>
                                    </td>
                                    <td className="truncate px-4 py-2 text-text-muted">{memberName(tx)}</td>
                                    <td className="px-4 py-2"><Badge tone={type.tone}>{type.label}</Badge></td>
                                    <td className="tabular whitespace-nowrap px-4 py-2 text-right font-medium">{signedAmount(tx)}</td>
                                    <td className="px-4 py-2">
                                        <div className="flex justify-end">
                                            <ActionButtons onEdit={() => panel.openEdit(tx)} onDelete={() => panel.remove(tx)} />
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                ))}
            </table>
        </div>
    );
}

function TransactionDetails({ transaction, memberName }) {
    const type = getTransactionType(transaction.type);
    return (
        <div className="space-y-6">
            <div>
                <h3 dir="auto" className="text-left text-sm text-text-muted">{transaction.description}</h3>
                <p className="tabular mt-1 text-3xl font-semibold tracking-tight">{signedAmount(transaction)}</p>
            </div>
            <DetailList rows={[
                ['Type', <Badge key="type" tone={type.tone}>{type.label}</Badge>],
                ['Date', formatDate(transaction.date)],
                ['Contributor', memberName(transaction)],
            ]} />
        </div>
    );
}

function Wallet() {
    const { data, loading, totalIncome, totalExpenses, totalCapital, netProfit, remainingMoney } = useAppContext();
    const { transactions, members } = data;
    const { filters, setFilter, clearFilters, hasFilters, setPage, paginate } = useFilters(NO_FILTERS);
    const panel = useRecordPanel({ type: 'Transactions', path: '/wallet', noun: 'transaction', records: transactions, nameOf: tx => tx.description });

    const memberName = (tx) => members.find(m => m.id === tx.memberId)?.name || 'General';

    // Everything except the type filter, so the type tabs can show counts.
    const matching = useMemo(() => {
        const q = filters.query.trim().toLowerCase();
        return transactions
            .filter(tx => {
                if (q && !(tx.description || '').toLowerCase().includes(q)) return false;
                if (filters.member === 'general' && tx.memberId) return false;
                if (!['all', 'general'].includes(filters.member) && tx.memberId !== filters.member) return false;
                const day = toDateInput(tx.date);
                if (filters.from && day < filters.from) return false;
                if (filters.to && day > filters.to) return false;
                return true;
            })
            .sort(byDateDesc);
    }, [transactions, filters]);

    const visible = filters.type === 'all' ? matching : matching.filter(tx => tx.type === filters.type);
    const typeTabs = [
        { value: 'all', label: 'All', count: matching.length },
        ...TRANSACTION_TYPES.map(({ value, label }) => ({ value, label, count: matching.filter(tx => tx.type === value).length })),
    ];
    const netByMonth = visible.reduce((map, tx) => {
        const change = tx.type === 'income' ? toNumber(tx.amount) : tx.type === 'expense' ? -toNumber(tx.amount) : 0;
        return { ...map, [monthOf(tx)]: (map[monthOf(tx)] || 0) + change };
    }, {});
    const { page, rows } = paginate(visible, PAGE_SIZE);

    if (loading && transactions.length === 0) return <PageLoading label="Loading wallet" />;

    return (
        <Page>
            <PageHeader title="Wallet" description={`${transactions.length} transactions`}>
                <Button variant="primary" onClick={() => panel.openNew()}><Plus size={16} /> New transaction</Button>
            </PageHeader>

            <SummaryStrip
                headline={{ label: 'Net profit', amount: netProfit, note: 'All-time revenue less expenses' }}
                stats={[
                    { label: 'Revenue', value: formatMoney(totalIncome) },
                    { label: 'Expenses', value: formatMoney(totalExpenses) },
                    { label: 'Cash on hand', value: formatMoney(remainingMoney) },
                    { label: 'Partner capital', value: formatMoney(totalCapital) },
                ]}
            />

            <div className="space-y-3">
                <div className="scrollbar-hide -mx-4 max-w-[100vw] overflow-x-auto px-4 md:mx-0 md:px-0">
                    <SegmentedControl ariaLabel="Type" value={filters.type} onChange={type => setFilter({ type })} options={typeTabs} />
                </div>
                <FilterBar filters={filters} onChange={setFilter} onClear={clearFilters} hasFilters={hasFilters} placeholder="Search transactions" withDates>
                    <Dropdown
                        className="flex-1 sm:w-52 sm:flex-none"
                        ariaLabel="Contributor"
                        value={filters.member}
                        onChange={member => setFilter({ member })}
                        options={[{ value: 'all', label: 'All contributors' }, { value: 'general', label: 'General' }, ...members.map(m => ({ value: m.id, label: m.name }))]}
                    />
                </FilterBar>
                {hasFilters && visible.length > 0 && (
                    <p className="tabular text-[13px] text-text-muted" aria-live="polite">
                        {visible.length} matching:{' '}
                        {TRANSACTION_TYPES
                            .filter(({ value }) => visible.some(tx => tx.type === value))
                            .map(({ value, label }) => `${label.toLowerCase()} ${formatMoney(totalOf(visible, value))}`)
                            .join(', ')}
                    </p>
                )}
            </div>

            {visible.length === 0 ? (
                <div className="rounded-xl border border-card-border bg-card-bg">
                    {transactions.length === 0 ? (
                        <EmptyState icon={WalletIcon} title="No transactions yet" className="py-20"
                            action={<Button variant="primary" onClick={() => panel.openNew()}><Plus size={16} /> New transaction</Button>}>
                            Record a payment, an expense or partner capital to start tracking profit.
                        </EmptyState>
                    ) : (
                        <EmptyState icon={Search} title="No transactions match these filters" className="py-20"
                            action={<Button onClick={clearFilters}>Clear filters</Button>} />
                    )}
                </div>
            ) : (
                <>
                    <TransactionList rows={rows} netByMonth={netByMonth} memberName={memberName} panel={panel} />
                    <Pagination page={page} pageSize={PAGE_SIZE} total={visible.length} onChange={setPage} />
                </>
            )}

            <RecordPanel
                panel={panel}
                details={transaction => <TransactionDetails transaction={transaction} memberName={memberName} />}
                form={props => <TransactionForm key={panel.selected?.id ?? 'new'} transaction={panel.selected} members={members} {...props} />}
            />
        </Page>
    );
}

export default function WalletPage() {
    const canView = useAdminPage('wallet');
    if (!canView) return null;
    return (
        <Suspense fallback={<PageLoading label="Loading wallet" />}>
            <Wallet />
        </Suspense>
    );
}

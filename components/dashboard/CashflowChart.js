'use client';
import { useMemo, useState } from 'react';
import { BarChart3, Table2 } from 'lucide-react';
import Card from '@/components/ui/Card';
import EmptyState from '@/components/ui/EmptyState';
import SegmentedControl from '@/components/ui/SegmentedControl';
import { CURRENCY, formatMoney, parseAmount, toDate } from '@/lib/format';

const MONTHS_SHOWN = 6;
const PLOT_HEIGHT = 208;

const SERIES = [
    { key: 'income',  label: 'Revenue',  color: 'bg-chart-1' },
    { key: 'expense', label: 'Expenses', color: 'bg-chart-2' },
];

const monthKey = (date) => `${date.getFullYear()}-${date.getMonth()}`;

function groupByMonth(transactions) {
    const now = new Date();
    const months = Array.from({ length: MONTHS_SHOWN }, (_, i) => {
        const date = new Date(now.getFullYear(), now.getMonth() - (MONTHS_SHOWN - 1 - i), 1);
        return {
            key: monthKey(date),
            label: date.toLocaleDateString('en-US', { month: 'short' }),
            fullLabel: date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
            income: 0,
            expense: 0,
        };
    });
    const byKey = Object.fromEntries(months.map(m => [m.key, m]));

    transactions.forEach(tx => {
        const date = toDate(tx?.date);
        const month = date && byKey[monthKey(date)];
        if (month && (tx.type === 'income' || tx.type === 'expense')) month[tx.type] += parseAmount(tx.amount);
    });
    return months;
}

/** Round axis steps: 1, 2 or 5 times a power of ten, about four of them. */
function axisTicks(max) {
    const rough = max / 4;
    const power = 10 ** Math.floor(Math.log10(rough));
    const step = [1, 2, 5, 10].map(n => n * power).find(n => n >= rough);
    const count = Math.ceil(max / step);
    return Array.from({ length: count + 1 }, (_, i) => i * step);
}

const axisLabel = (value, max) =>
    max >= 10000 ? `${Number((value / 1000).toFixed(1))}K` : value.toLocaleString('en-US');

function Plot({ months }) {
    const [activeKey, setActiveKey] = useState(null);
    const ticks = axisTicks(Math.max(...months.flatMap(m => [m.income, m.expense])));
    const top = ticks.at(-1);

    return (
        <div className="flex gap-3">
            <div className="tabular relative flex-shrink-0 text-right text-xs text-text-subtle" style={{ height: PLOT_HEIGHT }} aria-hidden>
                {/* Widest label, invisible, sets the column width */}
                <span className="invisible">{axisLabel(top, top)}</span>
                {ticks.map(tick => (
                    <span key={tick} className="absolute right-0 translate-y-1/2" style={{ bottom: `${(tick / top) * 100}%` }}>
                        {axisLabel(tick, top)}
                    </span>
                ))}
            </div>

            <div className="min-w-0 flex-1">
                <div className="relative" style={{ height: PLOT_HEIGHT }}>
                    {ticks.map(tick => (
                        <div key={tick} className={`absolute inset-x-0 border-t ${tick === 0 ? 'border-field-border' : 'border-card-border'}`} style={{ bottom: `${(tick / top) * 100}%` }} />
                    ))}
                    <div className="absolute inset-0 flex">
                        {months.map((month, index) => {
                            const active = month.key === activeKey;
                            const tooltipSide = index < months.length / 2 ? 'left-1/2 ml-4 sm:ml-7' : 'right-1/2 mr-4 sm:mr-7';
                            return (
                                <div
                                    key={month.key}
                                    tabIndex={0}
                                    role="img"
                                    aria-label={`${month.fullLabel}: revenue ${formatMoney(month.income)}, expenses ${formatMoney(month.expense)}`}
                                    onPointerEnter={() => setActiveKey(month.key)}
                                    onPointerLeave={() => setActiveKey(null)}
                                    onFocus={() => setActiveKey(month.key)}
                                    onBlur={() => setActiveKey(null)}
                                    className={`relative flex h-full flex-1 items-end justify-center gap-0.5 rounded-md ${active ? 'bg-foreground/4' : ''}`}
                                >
                                    {SERIES.map(series => (
                                        <div
                                            key={series.key}
                                            className={`w-1/4 max-w-6 rounded-t ${series.color}`}
                                            style={{ height: `${(month[series.key] / top) * 100}%` }}
                                        />
                                    ))}
                                    {active && (
                                        <div className={`pointer-events-none absolute top-1 z-10 w-46 rounded-lg border border-card-border bg-card-bg p-2.5 text-[13px] shadow-pop ${tooltipSide}`}>
                                            <p className="mb-1.5 text-text-muted">{month.fullLabel}</p>
                                            {SERIES.map(series => (
                                                <p key={series.key} className="flex items-center gap-2 py-0.5">
                                                    <span className={`h-0.5 w-3 rounded ${series.color}`} />
                                                    <span className="text-text-muted">{series.label}</span>
                                                    <span className="tabular ml-auto font-medium text-foreground">{formatMoney(month[series.key])}</span>
                                                </p>
                                            ))}
                                            <p className="mt-1.5 flex justify-between border-t border-card-border pt-1.5">
                                                <span className="text-text-muted">Net</span>
                                                <span className="tabular font-medium text-foreground">{formatMoney(month.income - month.expense)}</span>
                                            </p>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
                <div className="mt-2 flex text-center text-xs text-text-muted" aria-hidden>
                    {months.map(month => <span key={month.key} className="flex-1">{month.label}</span>)}
                </div>
            </div>
        </div>
    );
}

function MonthTable({ months }) {
    return (
        <table className="w-full text-sm">
            <thead>
                <tr className="border-b border-card-border text-[13px] text-text-muted">
                    <th className="pb-2 text-left font-normal">Month</th>
                    <th className="pb-2 text-right font-normal">Revenue</th>
                    <th className="pb-2 text-right font-normal">Expenses</th>
                    <th className="pb-2 text-right font-normal">Net</th>
                </tr>
            </thead>
            <tbody className="tabular divide-y divide-card-border">
                {months.map(month => (
                    <tr key={month.key}>
                        <td className="py-2">{month.fullLabel}</td>
                        <td className="py-2 text-right">{formatMoney(month.income)}</td>
                        <td className="py-2 text-right">{formatMoney(month.expense)}</td>
                        <td className="py-2 text-right font-medium">{formatMoney(month.income - month.expense)}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}

export default function CashflowChart({ transactions, className }) {
    const [view, setView] = useState('chart');
    const months = useMemo(() => groupByMonth(transactions), [transactions]);
    const isEmpty = months.every(m => m.income === 0 && m.expense === 0);

    return (
        <Card
            title="Revenue and expenses"
            description={`Last ${MONTHS_SHOWN} months, in ${CURRENCY}`}
            className={className}
            action={!isEmpty && (
                <SegmentedControl
                    ariaLabel="Show as"
                    value={view}
                    onChange={setView}
                    options={[{ value: 'chart', label: 'Chart', icon: BarChart3 }, { value: 'table', label: 'Table', icon: Table2 }]}
                />
            )}
        >
            {isEmpty ? (
                <EmptyState icon={BarChart3} title="No revenue or expenses yet">Transactions from the last {MONTHS_SHOWN} months show up here.</EmptyState>
            ) : view === 'table' ? (
                <MonthTable months={months} />
            ) : (
                <>
                    <div className="mb-5 flex gap-4 text-[13px] text-text-muted">
                        {SERIES.map(series => (
                            <span key={series.key} className="flex items-center gap-1.5">
                                <span className={`size-2.5 rounded-sm ${series.color}`} /> {series.label}
                            </span>
                        ))}
                    </div>
                    <Plot months={months} />
                </>
            )}
        </Card>
    );
}

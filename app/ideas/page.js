// app/ideas/page.js
'use client';
import { Suspense } from 'react';
import Link from 'next/link';
import { FolderPlus, Lightbulb, Plus, Search, Star } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';
import { useFilters } from '@/hooks/useFilters';
import { useRecordPanel } from '@/hooks/useRecordPanel';
import RecordPanel, { DetailList } from '@/components/RecordPanel';
import IdeaForm from '@/components/ideas/IdeaForm';
import Button, { buttonClass } from '@/components/ui/Button';
import Dropdown from '@/components/ui/Dropdown';
import EmptyState from '@/components/ui/EmptyState';
import FilterBar from '@/components/ui/FilterBar';
import Page, { PageLoading } from '@/components/ui/Page';
import PageHeader from '@/components/ui/PageHeader';
import Pagination from '@/components/ui/Pagination';

const PAGE_SIZE = 24;
const NO_FILTERS = { query: '', category: 'all' };

const tagsOf = (idea) => String(idea.tags || '').split(',').map(tag => tag.trim()).filter(Boolean);

function Rating({ value }) {
    const rating = Number(value) || 0;
    return (
        <span className="flex flex-shrink-0 items-center gap-1 text-[13px] text-text-muted" aria-label={`Potential ${rating} of 5`}>
            <Star size={14} className="text-brand-accent" fill="currentColor" aria-hidden />
            <span className="tabular" aria-hidden>{rating}</span>
        </span>
    );
}

function IdeaCard({ idea, onOpen }) {
    const footer = [idea.createdBy, tagsOf(idea).join(', ')].filter(Boolean).join(' · ');
    return (
        <button type="button" onClick={onOpen} className="flex h-full w-full flex-col rounded-xl border border-card-border bg-card-bg p-5 text-left transition-colors hover:border-field-border hover:bg-surface-raised">
            <span className="flex w-full items-center justify-between gap-3">
                <span className="truncate text-[13px] text-text-muted">{idea.category || 'Uncategorised'}</span>
                <Rating value={idea.rating} />
            </span>
            <span dir="auto" className="mt-2 line-clamp-2 w-full text-left font-semibold leading-snug">{idea.title}</span>
            {idea.description && <span dir="auto" className="mt-1.5 line-clamp-3 w-full text-left text-sm leading-relaxed text-text-muted">{idea.description}</span>}
            {footer && <span dir="auto" className="mt-auto w-full truncate pt-4 text-left text-[13px] text-text-subtle">{footer}</span>}
        </button>
    );
}

function IdeaDetails({ idea }) {
    const tags = tagsOf(idea);
    return (
        <div className="space-y-6">
            <h3 dir="auto" className="text-left text-xl font-semibold leading-snug tracking-tight">{idea.title}</h3>
            {idea.description
                ? <p dir="auto" className="whitespace-pre-wrap text-left text-sm leading-relaxed">{idea.description}</p>
                : <p className="text-sm text-text-subtle">No concept written yet.</p>}
            <DetailList rows={[
                ['Category', idea.category || 'Uncategorised'],
                ['Potential', <Rating key="rating" value={idea.rating} />],
                ['Tags', tags.length ? tags.join(', ') : 'None'],
                ['Suggested by', idea.createdBy || 'Not recorded'],
            ]} />
        </div>
    );
}

function Ideas() {
    const { data, loading } = useAppContext();
    const { ideas } = data;
    const { filters, setFilter, clearFilters, hasFilters, setPage, paginate } = useFilters(NO_FILTERS);
    const panel = useRecordPanel({ type: 'Ideas', path: '/ideas', noun: 'idea', records: ideas, nameOf: idea => idea.title });

    const categories = [...new Set(ideas.map(idea => idea.category).filter(Boolean))].sort();
    const q = filters.query.trim().toLowerCase();
    const visible = ideas.filter(idea =>
        (!q || `${idea.title || ''} ${idea.description || ''} ${idea.tags || ''} ${idea.createdBy || ''}`.toLowerCase().includes(q))
        && (filters.category === 'all' || idea.category === filters.category));
    const { page, rows } = paginate(visible, PAGE_SIZE);

    if (loading && ideas.length === 0) return <PageLoading label="Loading ideas" />;

    return (
        <Page>
            <PageHeader title="Ideas" description={`${ideas.length} saved`}>
                <Button variant="primary" onClick={() => panel.openNew()}><Plus size={16} /> New idea</Button>
            </PageHeader>

            <FilterBar filters={filters} onChange={setFilter} onClear={clearFilters} hasFilters={hasFilters} placeholder="Search ideas">
                <Dropdown
                    className="flex-1 sm:w-52 sm:flex-none"
                    ariaLabel="Category"
                    value={filters.category}
                    onChange={category => setFilter({ category })}
                    options={[{ value: 'all', label: 'All categories' }, ...categories]}
                />
            </FilterBar>

            {visible.length === 0 ? (
                <div className="rounded-xl border border-card-border bg-card-bg">
                    {ideas.length === 0 ? (
                        <EmptyState icon={Lightbulb} title="No ideas yet" className="py-20"
                            action={<Button variant="primary" onClick={() => panel.openNew()}><Plus size={16} /> New idea</Button>}>
                            Save a concept here, then turn it into a project when you are ready to shoot.
                        </EmptyState>
                    ) : (
                        <EmptyState icon={Search} title="No ideas match these filters" className="py-20"
                            action={<Button onClick={clearFilters}>Clear filters</Button>} />
                    )}
                </div>
            ) : (
                <>
                    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {rows.map(idea => <li key={idea.id} className="min-w-0"><IdeaCard idea={idea} onOpen={() => panel.openView(idea)} /></li>)}
                    </ul>
                    <Pagination page={page} pageSize={PAGE_SIZE} total={visible.length} onChange={setPage} />
                </>
            )}

            <RecordPanel
                panel={panel}
                details={idea => <IdeaDetails idea={idea} />}
                actions={idea => (
                    <Link href={`/projects?new=1&idea=${encodeURIComponent(idea.id)}`} className={buttonClass()}><FolderPlus size={15} /> Start project</Link>
                )}
                form={props => <IdeaForm key={panel.selected?.id ?? 'new'} idea={panel.selected} {...props} />}
            />
        </Page>
    );
}

export default function IdeasPage() {
    return (
        <Suspense fallback={<PageLoading label="Loading ideas" />}>
            <Ideas />
        </Suspense>
    );
}

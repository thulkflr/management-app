// app/projects/page.js
'use client';
import { Suspense, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { format } from 'date-fns';
import { CalendarDays, FolderKanban, Plus, Rows3, Search } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';
import { useIsAdmin } from '@/hooks/useAdmin';
import { useFilters } from '@/hooks/useFilters';
import { useRecordPanel } from '@/hooks/useRecordPanel';
import { PROJECT_CATEGORIES, PROJECT_STATUSES, getProjectStatus } from '@/constants/projectConstants';
import { byDateDesc, formatDate, formatTime } from '@/lib/format';
import ActionButtons from '@/components/ActionButtons';
import RecordPanel, { DetailList } from '@/components/RecordPanel';
import ProjectCalendar from '@/components/projects/ProjectCalendar';
import ProjectForm from '@/components/projects/ProjectForm';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Dropdown from '@/components/ui/Dropdown';
import EmptyState from '@/components/ui/EmptyState';
import FilterBar from '@/components/ui/FilterBar';
import Page, { PageLoading } from '@/components/ui/Page';
import PageHeader from '@/components/ui/PageHeader';
import Pagination from '@/components/ui/Pagination';
import SegmentedControl from '@/components/ui/SegmentedControl';

const PAGE_SIZE = 10;
const NO_FILTERS = { query: '', status: 'all', category: 'all', from: '', to: '' };

/**
 * day is yyyy-MM-dd when it comes from the calendar; otherwise start from now.
 * An idea passes on whatever a project can use.
 */
const newProject = (day, idea) => ({
    title: idea?.title || '',
    description: idea?.description || '',
    category: PROJECT_CATEGORIES.includes(idea?.category) ? idea.category : 'Event',
    status: 'planned',
    date: /^\d{4}-\d{2}-\d{2}$/.test(day) ? `${day}T10:00` : format(new Date(), "yyyy-MM-dd'T'HH:mm"),
    createdBy: '',
});

function ProjectDetails({ project }) {
    const status = getProjectStatus(project.status);
    const time = formatTime(project.date);
    const rows = [
        ['Status', <Badge key="status" tone={status.tone} dot>{status.label}</Badge>],
        ['Category', project.category || 'None'],
        ['Date', formatDate(project.date)],
        ...(time ? [['Time', time]] : []),
        ['Photographer', project.createdBy || 'Unassigned'],
    ];

    return (
        <div className="space-y-6">
            <h3 dir="auto" className="text-left text-xl font-semibold leading-snug tracking-tight">{project.title}</h3>
            <DetailList rows={rows} />
            <div>
                <h4 className="mb-1.5 text-sm text-text-muted">Description</h4>
                {project.description
                    ? <p dir="auto" className="whitespace-pre-wrap text-left text-sm leading-relaxed">{project.description}</p>
                    : <p className="text-sm text-text-subtle">No description added.</p>}
            </div>
        </div>
    );
}

function ProjectList({ projects, openView, openEdit, onDelete }) {
    return (
        <div className="overflow-hidden rounded-xl border border-card-border bg-card-bg">
            {/* Phones */}
            <ul className="divide-y divide-card-border md:hidden">
                {projects.map(project => {
                    const status = getProjectStatus(project.status);
                    return (
                        <li key={project.id}>
                            <button type="button" onClick={() => openView(project)} className="flex w-full items-start gap-3 px-4 py-3 text-left">
                                <span className="min-w-0 flex-1">
                                    <span dir="auto" className="block truncate text-left text-sm font-medium">{project.title}</span>
                                    <span className="mt-0.5 block truncate text-[13px] text-text-muted">{formatDate(project.date)} · {project.createdBy || 'Unassigned'}</span>
                                </span>
                                <Badge tone={status.tone}>{status.label}</Badge>
                            </button>
                        </li>
                    );
                })}
            </ul>

            {/* Tablet and up */}
            <table className="hidden w-full table-fixed text-sm md:table">
                <thead>
                    <tr className="border-b border-card-border text-left text-[13px] text-text-muted">
                        <th className="px-4 py-2.5 font-normal">Project</th>
                        <th className="w-[20%] px-4 py-2.5 font-normal">Photographer</th>
                        <th className="w-32 px-4 py-2.5 font-normal">Date</th>
                        <th className="w-34 px-4 py-2.5 font-normal">Status</th>
                        <th className="w-24 px-4 py-2.5"><span className="sr-only">Actions</span></th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-card-border">
                    {projects.map(project => {
                        const status = getProjectStatus(project.status);
                        return (
                            <tr key={project.id} onClick={() => openView(project)} className="cursor-pointer transition-colors hover:bg-surface-raised">
                                <td className="px-4 py-2.5">
                                    <button type="button" dir="auto" onClick={event => { event.stopPropagation(); openView(project); }} className="block max-w-full truncate rounded text-left font-medium">
                                        {project.title}
                                    </button>
                                    <span className="block truncate text-[13px] text-text-muted">{project.category}</span>
                                </td>
                                <td className="truncate px-4 py-2.5">
                                    {project.createdBy || <span className="text-text-subtle">Unassigned</span>}
                                </td>
                                <td className="tabular whitespace-nowrap px-4 py-2.5 text-text-muted">{formatDate(project.date)}</td>
                                <td className="px-4 py-2.5"><Badge tone={status.tone} dot>{status.label}</Badge></td>
                                <td className="px-4 py-2.5">
                                    <div className="flex justify-end">
                                        <ActionButtons onEdit={() => openEdit(project)} onDelete={onDelete && (() => onDelete(project))} />
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}

function Projects() {
    const { data, loading } = useAppContext();
    const isAdmin = useIsAdmin();
    const params = useSearchParams();
    const panel = useRecordPanel({ type: 'Projects', path: '/projects', noun: 'project', records: data.projects, nameOf: p => p.title });

    const [view, setView] = useState('list');
    const { filters, setFilter, clearFilters, hasFilters, setPage, paginate } = useFilters(NO_FILTERS);

    // Everything except the status filter, so the status tabs can show counts.
    const matching = useMemo(() => {
        const q = filters.query.trim().toLowerCase();
        return data.projects
            .filter(p => {
                if (q && !`${p.title || ''} ${p.description || ''} ${p.createdBy || ''}`.toLowerCase().includes(q)) return false;
                if (filters.category !== 'all' && p.category !== filters.category) return false;
                const day = String(p.date || '').slice(0, 10);
                if (filters.from && day < filters.from) return false;
                if (filters.to && day > filters.to) return false;
                return true;
            })
            .sort(byDateDesc);
    }, [data.projects, filters]);

    const visible = filters.status === 'all' ? matching : matching.filter(p => getProjectStatus(p.status).value === filters.status);
    const statusTabs = [
        { value: 'all', label: 'All', count: matching.length },
        ...PROJECT_STATUSES.map(({ value, label }) => ({
            value, label, count: matching.filter(p => getProjectStatus(p.status).value === value).length,
        })),
    ];

    const { page, rows } = paginate(visible, PAGE_SIZE);
    const inProgress = data.projects.filter(p => getProjectStatus(p.status).value === 'in_progress').length;

    const idea = data.ideas.find(i => String(i.id) === params.get('idea'));

    // Saving reloads the data too; only the first load replaces the page.
    if (loading && data.projects.length === 0) return <PageLoading label="Loading projects" />;

    return (
        <Page>
            <PageHeader title="Projects" description={`${data.projects.length} in total, ${inProgress} in progress`}>
                <Button variant="primary" onClick={() => panel.openNew()}><Plus size={16} /> New project</Button>
            </PageHeader>

            <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="scrollbar-hide -mx-4 max-w-[100vw] overflow-x-auto px-4 md:mx-0 md:px-0">
                        <SegmentedControl ariaLabel="Status" value={filters.status} onChange={status => setFilter({ status })} options={statusTabs} />
                    </div>
                    <SegmentedControl ariaLabel="View" value={view} onChange={setView}
                        options={[{ value: 'list', label: 'List', icon: Rows3 }, { value: 'calendar', label: 'Calendar', icon: CalendarDays }]} />
                </div>

                <FilterBar filters={filters} onChange={setFilter} onClear={clearFilters} hasFilters={hasFilters} placeholder="Search projects" withDates>
                    <Dropdown
                        className="flex-1 sm:w-52 sm:flex-none"
                        ariaLabel="Category"
                        value={filters.category}
                        onChange={category => setFilter({ category })}
                        options={[{ value: 'all', label: 'All categories' }, ...PROJECT_CATEGORIES]}
                    />
                </FilterBar>
            </div>

            {data.projects.length === 0 ? (
                <div className="rounded-xl border border-card-border bg-card-bg">
                    <EmptyState icon={FolderKanban} title="No projects yet" className="py-20"
                        action={<Button variant="primary" onClick={() => panel.openNew()}><Plus size={16} /> New project</Button>}>
                        Add your first shoot to see it here and on the calendar.
                    </EmptyState>
                </div>
            ) : view === 'calendar' ? (
                <ProjectCalendar projects={visible} onOpen={panel.openView} onCreate={day => panel.openNew(format(day, 'yyyy-MM-dd'))} />
            ) : visible.length === 0 ? (
                <div className="rounded-xl border border-card-border bg-card-bg">
                    <EmptyState icon={Search} title="No projects match these filters" className="py-20"
                        action={<Button onClick={clearFilters}>Clear filters</Button>} />
                </div>
            ) : (
                <>
                    <ProjectList projects={rows} openView={panel.openView} openEdit={panel.openEdit} onDelete={isAdmin && panel.remove} />
                    <Pagination page={page} pageSize={PAGE_SIZE} total={visible.length} onChange={setPage} />
                </>
            )}

            <RecordPanel
                panel={panel}
                details={project => <ProjectDetails project={project} />}
                form={props => (
                    <ProjectForm
                        key={panel.selected?.id ?? `new-${panel.newParam}-${idea?.id}`}
                        initial={panel.selected ? { ...panel.selected } : newProject(panel.newParam, idea)}
                        {...props}
                    />
                )}
            />
        </Page>
    );
}

export default function ProjectsPage() {
    return (
        <Suspense fallback={<PageLoading label="Loading projects" />}>
            <Projects />
        </Suspense>
    );
}

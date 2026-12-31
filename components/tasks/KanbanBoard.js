'use client';
import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { DragDropContext } from '@hello-pangea/dnd';
import { Plus, SlidersHorizontal } from 'lucide-react';
import { TASK_PRIORITIES } from '@/constants/taskConstants';
import { useTasks } from '@/context/TasksContext';
import { useFilters } from '@/hooks/useFilters';
import { getAssignees, getPriority } from '@/lib/tasks';
import ColumnSettingsModal from '@/components/tasks/ColumnSettingsModal';
import KanbanColumn from '@/components/tasks/KanbanColumn';
import TaskModal from '@/components/tasks/TaskModal';
import Button from '@/components/ui/Button';
import Dropdown from '@/components/ui/Dropdown';
import FilterBar from '@/components/ui/FilterBar';
import PageHeader from '@/components/ui/PageHeader';
import { useToast } from '@/components/ui/Toast';

const NO_FILTERS = { query: '', assignee: 'all', priority: 'all' };
const UNASSIGNED = 'none';

// As on the list pages, the open task lives in the URL: ?new=<stage id> or ?id=…
const setUrl = (params) => {
    const search = new URLSearchParams(params).toString();
    window.history.pushState(null, '', search ? `/tasks?${search}` : '/tasks');
};

export default function KanbanBoard() {
    const { tasks, columns, loading, moveTask } = useTasks();
    const { filters, setFilter, clearFilters, hasFilters } = useFilters(NO_FILTERS);
    const [isEditingStages, setIsEditingStages] = useState(false);
    const params = useSearchParams();
    const toast = useToast();

    const newParam = params.get('new');
    const selected = tasks.find(task => String(task.id) === params.get('id'));

    const q = filters.query.trim().toLowerCase();
    const visible = tasks.filter(task =>
        (!q || `${task.title || ''} ${task.description || ''}`.toLowerCase().includes(q))
        && (filters.assignee === 'all' || (task.assignee || UNASSIGNED) === filters.assignee)
        && (filters.priority === 'all' || getPriority(task).id === filters.priority));

    // Tasks whose stage was deleted would otherwise be on no column at all.
    const stageIds = columns.map(column => column.id);
    const stray = visible.filter(task => !stageIds.includes(task.status));

    const onDragEnd = ({ destination, source, draggableId }) => {
        // The order inside a stage is not stored, only the stage.
        if (!destination || destination.droppableId === source.droppableId) return;
        moveTask(draggableId, destination.droppableId).catch(err => toast.error(err.message));
    };

    if (loading && tasks.length === 0) return (
        <div className="flex h-full flex-col gap-5" role="status" aria-label="Loading tasks">
            <div className="skeleton h-13 w-48" />
            <div className="flex min-h-0 flex-1 gap-4">{[1, 2, 3, 4].map(i => <div key={i} className="skeleton min-w-60 flex-1" />)}</div>
        </div>
    );

    return (
        <div className="flex h-full flex-col gap-4">
            <PageHeader title="Tasks" description={`${tasks.length} on the board`}>
                <Button onClick={() => setIsEditingStages(true)}><SlidersHorizontal size={15} /> Stages</Button>
                <Button variant="primary" onClick={() => setUrl({ new: '1' })}><Plus size={16} /> New task</Button>
            </PageHeader>

            <FilterBar filters={filters} onChange={setFilter} onClear={clearFilters} hasFilters={hasFilters} placeholder="Search tasks">
                <Dropdown className="min-w-0 flex-1 sm:w-44 sm:flex-none" ariaLabel="Assignee" value={filters.assignee} onChange={assignee => setFilter({ assignee })}
                    options={[{ value: 'all', label: 'Everyone' }, { value: UNASSIGNED, label: 'Unassigned' }, ...getAssignees([], tasks)]} />
                <Dropdown className="min-w-0 flex-1 sm:w-40 sm:flex-none" ariaLabel="Priority" value={filters.priority} onChange={priority => setFilter({ priority })}
                    options={[{ value: 'all', label: 'Any priority' }, ...TASK_PRIORITIES.map(({ id, label }) => ({ value: id, label }))]} />
            </FilterBar>

            <DragDropContext onDragEnd={onDragEnd}>
                <div className="custom-scrollbar -mx-4 flex min-h-0 flex-1 snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:snap-none md:-mx-8 md:px-8">
                    {stray.length > 0 && (
                        <KanbanColumn column={{ id: 'no-stage', label: 'No stage' }} tasks={stray} onTaskClick={task => setUrl({ id: task.id })} />
                    )}
                    {columns.map(column => (
                        <KanbanColumn
                            key={column.id}
                            column={column}
                            tasks={visible.filter(task => task.status === column.id)}
                            onAddTask={stage => setUrl({ new: stage })}
                            onTaskClick={task => setUrl({ id: task.id })}
                        />
                    ))}
                </div>
            </DragDropContext>

            <ColumnSettingsModal isOpen={isEditingStages} onClose={() => setIsEditingStages(false)} />
            <TaskModal
                isOpen={!!(newParam || selected)}
                task={selected}
                initialStatus={stageIds.includes(newParam) ? newParam : stageIds[0]}
                onClose={() => setUrl({})}
            />
        </div>
    );
}

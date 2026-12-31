'use client';
import { Draggable, Droppable } from '@hello-pangea/dnd';
import { Plus } from 'lucide-react';
import TaskCard from '@/components/tasks/TaskCard';
import Button from '@/components/ui/Button';

/** Without onAddTask the column only lets tasks out, not in. */
export default function KanbanColumn({ column, tasks, onAddTask, onTaskClick }) {
    return (
        <section aria-label={column.label} className="flex h-full w-[82vw] max-w-80 flex-shrink-0 snap-center flex-col rounded-xl border border-card-border bg-accent-slate sm:w-72 lg:w-auto lg:min-w-52 lg:flex-1">
            <div className="flex h-12 flex-shrink-0 items-center gap-2 pl-3.5 pr-1.5">
                <span className={`size-2 flex-shrink-0 rounded-full ${column.color || 'bg-text-subtle'}`} aria-hidden />
                <h2 dir="auto" className="truncate text-sm font-medium">{column.label}</h2>
                <span className="tabular text-[13px] text-text-muted">{tasks.length}</span>
                {onAddTask && (
                    <Button variant="ghost" size="icon" className="ml-auto" onClick={() => onAddTask(column.id)} aria-label={`Add a task to ${column.label}`} title="Add task"><Plus size={16} /></Button>
                )}
            </div>

            <Droppable droppableId={column.id} isDropDisabled={!onAddTask}>
                {(provided, snapshot) => (
                    <div
                        {...provided.droppableProps}
                        ref={provided.innerRef}
                        className={`custom-scrollbar min-h-24 flex-1 overflow-y-auto rounded-b-xl px-2 pb-2 transition-colors ${snapshot.isDraggingOver ? 'bg-brand-accent/6' : ''}`}
                    >
                        {tasks.length === 0 && !snapshot.isDraggingOver && <p className="py-6 text-center text-[13px] text-text-subtle">No tasks</p>}
                        {tasks.map((task, index) => (
                            <Draggable key={task.id} draggableId={String(task.id)} index={index}>
                                {(drag, state) => (
                                    <div
                                        ref={drag.innerRef}
                                        {...drag.draggableProps}
                                        {...drag.dragHandleProps}
                                        onClick={() => onTaskClick(task)}
                                        onKeyDown={event => { if (event.key === 'Enter') onTaskClick(task); }}
                                        className="mb-2 cursor-pointer rounded-lg"
                                    >
                                        <TaskCard task={task} isDragging={state.isDragging} />
                                    </div>
                                )}
                            </Draggable>
                        ))}
                        {provided.placeholder}
                    </div>
                )}
            </Droppable>
        </section>
    );
}

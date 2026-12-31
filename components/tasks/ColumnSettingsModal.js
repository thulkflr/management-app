'use client';
import { useState } from 'react';
import { DragDropContext, Draggable, Droppable } from '@hello-pangea/dnd';
import { Check, GripVertical, Plus, Trash2 } from 'lucide-react';
import { STAGE_COLORS } from '@/constants/taskConstants';
import { useTasks } from '@/context/TasksContext';
import { useIsAdmin } from '@/hooks/useAdmin';
import AppModal from '@/components/AppModal';
import ConfirmDialog from '@/components/ConfirmDialog';
import Button from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';

function StageName({ stage, onSave }) {
    const [name, setName] = useState(stage.label || '');

    const save = () => {
        const next = name.trim();
        if (!next) setName(stage.label || '');
        else if (next !== stage.label) onSave(next);
    };

    return (
        <input dir="auto" aria-label="Stage name" value={name} onChange={e => setName(e.target.value)} onBlur={save}
            onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur(); }}
            className="field-input min-w-0 flex-1" />
    );
}

function StageRow({ stage, handleProps, onUpdate, onDelete }) {
    const [isPickingColor, setIsPickingColor] = useState(false);
    const color = STAGE_COLORS.find(c => c.value === stage.color);

    return (
        <>
            <div className="flex items-center gap-1.5">
                <span {...handleProps} aria-label={`Move ${stage.label}`} className="flex size-9 flex-shrink-0 cursor-grab items-center justify-center rounded-md text-text-subtle hover:text-foreground"><GripVertical size={16} /></span>
                <button type="button" aria-expanded={isPickingColor} aria-label={`Colour of ${stage.label}: ${color?.label || 'none'}`} title="Change colour" onClick={() => setIsPickingColor(open => !open)}
                    className="flex size-9 flex-shrink-0 items-center justify-center rounded-md hover:bg-surface-hover">
                    <span className={`size-4 rounded-full ${stage.color || 'bg-text-subtle'}`} />
                </button>
                <StageName key={stage.label} stage={stage} onSave={label => onUpdate({ label })} />
                {onDelete && <Button variant="ghost" size="icon" className="hover:text-danger!" onClick={onDelete} aria-label={`Delete ${stage.label}`} title="Delete stage"><Trash2 size={15} /></Button>}
            </div>
            {isPickingColor && (
                <div role="group" aria-label="Colour" className="animate-in mt-2 flex flex-wrap gap-1 border-t border-card-border pt-2">
                    {STAGE_COLORS.map(({ value, label }) => (
                        <button key={value} type="button" aria-pressed={value === stage.color} aria-label={label} title={label}
                            onClick={() => { setIsPickingColor(false); if (value !== stage.color) onUpdate({ color: value }); }}
                            className="flex size-9 items-center justify-center rounded-md hover:bg-surface-hover">
                            <span className={`flex size-5 items-center justify-center rounded-full text-white ${value}`}>{value === stage.color && <Check size={13} strokeWidth={3} />}</span>
                        </button>
                    ))}
                </div>
            )}
        </>
    );
}

export default function ColumnSettingsModal({ isOpen, onClose }) {
    const { tasks, columns, addColumn, updateColumn, deleteColumn, reorderColumns } = useTasks();
    const isAdmin = useIsAdmin();
    const toast = useToast();
    const [name, setName] = useState('');
    const [isAdding, setIsAdding] = useState(false);
    const [deleting, setDeleting] = useState(null);
    const orphans = deleting ? tasks.filter(task => task.status === deleting.id).length : 0;

    const add = async (event) => {
        event.preventDefault();
        if (!name.trim()) return;
        setIsAdding(true);
        try {
            await addColumn({ label: name.trim(), color: STAGE_COLORS[columns.length % STAGE_COLORS.length].value });
            setName('');
        } catch (err) {
            toast.error(err.message);
        } finally {
            setIsAdding(false);
        }
    };

    const onDragEnd = ({ source, destination }) => {
        if (!destination || destination.index === source.index) return;
        const next = [...columns];
        next.splice(destination.index, 0, ...next.splice(source.index, 1));
        reorderColumns(next);
    };

    const confirmDelete = async () => {
        try {
            await deleteColumn(deleting.id);
        } catch (err) {
            toast.error(err.message);
        }
        setDeleting(null);
    };

    return (
        <>
            <AppModal isOpen={isOpen} onClose={onClose} title="Board stages" description="Drag to reorder. Changes save as you make them.">
                <DragDropContext onDragEnd={onDragEnd}>
                    <Droppable droppableId="stages">
                        {(provided) => (
                            <ul {...provided.droppableProps} ref={provided.innerRef}>
                                {columns.map((stage, index) => (
                                    <Draggable key={stage.id} draggableId={stage.id} index={index}>
                                        {(drag, state) => (
                                            <li ref={drag.innerRef} {...drag.draggableProps} className={`mb-2 rounded-lg border bg-card-bg p-2 ${state.isDragging ? 'border-brand-accent shadow-pop' : 'border-card-border'}`}>
                                                <StageRow
                                                    stage={stage}
                                                    handleProps={drag.dragHandleProps}
                                                    onUpdate={changes => updateColumn(stage.id, changes).catch(err => toast.error(err.message))}
                                                    onDelete={isAdmin && columns.length > 1 ? () => setDeleting(stage) : undefined}
                                                />
                                            </li>
                                        )}
                                    </Draggable>
                                ))}
                                {provided.placeholder}
                            </ul>
                        )}
                    </Droppable>
                </DragDropContext>
                <form onSubmit={add} className="mt-2 flex gap-2">
                    <input dir="auto" aria-label="New stage name" placeholder="New stage" value={name} onChange={e => setName(e.target.value)} className="field-input min-w-0 flex-1" />
                    <Button type="submit" className="h-10!" loading={isAdding} disabled={!name.trim()}>{!isAdding && <Plus size={16} />} Add stage</Button>
                </form>
            </AppModal>
            <ConfirmDialog
                isOpen={!!deleting}
                title="Delete stage?"
                message={orphans > 0
                    ? `${orphans} ${orphans === 1 ? 'task is' : 'tasks are'} in “${deleting?.label}”. They stay on the board under “No stage” until you move them.`
                    : `“${deleting?.label}” will be removed from the board for everyone.`}
                confirmLabel="Delete stage"
                onCancel={() => setDeleting(null)}
                onConfirm={confirmDelete}
            />
        </>
    );
}

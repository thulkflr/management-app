'use client';
import { useRef } from 'react';
import { FileText, Paperclip, X } from 'lucide-react';
import Button from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';

/** onChange takes an updater function, so a finished upload cannot undo other edits. */
export default function TaskAttachments({ attachments, onChange, isUploading, onUploadingChange }) {
    const inputRef = useRef(null);
    const toast = useToast();

    const upload = async (event) => {
        const input = event.target;
        const file = input.files?.[0];
        if (!file) return;

        onUploadingChange(true);
        try {
            const body = new FormData();
            body.append('file', file);
            const res = await fetch('/api/upload', { method: 'POST', body });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data.error || 'Upload failed');
            onChange(list => [...list, { id: Date.now(), url: data.url, name: data.name, type: file.type }]);
        } catch (err) {
            toast.error(`“${file.name}” was not uploaded: ${err.message}`);
        } finally {
            onUploadingChange(false);
            input.value = '';
        }
    };

    return (
        <section aria-label="Files">
            <h3 className="mb-1.5 text-[13px] font-medium">Files</h3>
            {attachments.length > 0 && (
                <ul className="mb-2 divide-y divide-card-border rounded-lg border border-card-border">
                    {attachments.map(file => (
                        <li key={file.id} className="flex items-center pr-1">
                            <a href={file.url} target="_blank" rel="noopener noreferrer" className="flex min-w-0 flex-1 items-center gap-3 rounded-lg px-3 py-2 text-sm underline-offset-4 hover:underline">
                                <span className="flex size-9 flex-shrink-0 items-center justify-center overflow-hidden rounded-md bg-surface-raised text-text-muted">
                                    {file.type?.startsWith('image/')
                                        // eslint-disable-next-line @next/next/no-img-element
                                        ? <img src={file.url} alt="" className="size-full object-cover" />
                                        : <FileText size={17} aria-hidden />}
                                </span>
                                <span dir="auto" className="truncate text-left">{file.name}</span>
                            </a>
                            <Button variant="ghost" size="icon" className="size-9! text-text-subtle!" aria-label={`Remove ${file.name}`} onClick={() => onChange(list => list.filter(f => f.id !== file.id))}><X size={15} /></Button>
                        </li>
                    ))}
                </ul>
            )}
            <Button loading={isUploading} onClick={() => inputRef.current.click()}>
                {!isUploading && <Paperclip size={15} />} {isUploading ? 'Uploading' : 'Attach a file'}
            </Button>
            <input ref={inputRef} type="file" className="hidden" onChange={upload} accept="image/*,.pdf,.doc,.docx" aria-label="Attach a file" />
        </section>
    );
}

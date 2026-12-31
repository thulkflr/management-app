'use client';
import { useEffect, useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { useSession } from 'next-auth/react';
import { useTasks } from '@/context/TasksContext';
import { byDateDesc, toDate } from '@/lib/format';
import Avatar from '@/components/ui/Avatar';
import Button from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';

export default function CommentsSection({ taskId }) {
    const { data: session } = useSession();
    const { comments, loadComments, addComment } = useTasks();
    const toast = useToast();
    const [text, setText] = useState('');
    const [isSending, setIsSending] = useState(false);

    const loaded = Boolean(comments[taskId]);
    useEffect(() => {
        if (!loaded) loadComments(taskId);
        // loadComments is a new function on every render of the provider
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [taskId, loaded]);

    const list = (comments[taskId] || [])
        .filter(comment => comment?.id || comment?.content)
        .sort((a, b) => byDateDesc({ date: a.timestamp }, { date: b.timestamp }));

    const send = async () => {
        if (!text.trim() || !session?.user) return;
        setIsSending(true);
        try {
            await addComment(taskId, {
                content: text.trim(),
                author: session.user.name || 'Anonymous',
                authorImage: session.user.image || '',
            });
            setText('');
        } catch (err) {
            toast.error(err.message);
        } finally {
            setIsSending(false);
        }
    };

    return (
        <section aria-label="Comments">
            <h3 className="mb-1.5 text-[13px] font-medium">Comments</h3>
            <div className="flex items-end gap-2">
                <textarea dir="auto" rows={1} aria-label="Write a comment" placeholder="Write a comment" className="field-input field-sizing-content max-h-40 resize-none" value={text}
                    onChange={e => setText(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) send(); }} />
                <Button className="h-10!" onClick={send} loading={isSending} disabled={!text.trim()}>Send</Button>
            </div>
            {list.length > 0 && (
                <ul className="mt-4 space-y-4">
                    {list.map((comment, index) => (
                        <li key={comment.id || index} className="flex gap-3">
                            <Avatar name={comment.author} image={comment.authorImage} />
                            <div className="min-w-0 flex-1">
                                <p className="text-[13px]">
                                    <span className="font-medium">{comment.author}</span>{' '}
                                    <span className="text-text-muted">{toDate(comment.timestamp) ? formatDistanceToNow(toDate(comment.timestamp), { addSuffix: true }) : ''}</span>
                                </p>
                                <p dir="auto" className="mt-0.5 whitespace-pre-wrap break-words text-left text-sm leading-relaxed">{comment.content}</p>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}

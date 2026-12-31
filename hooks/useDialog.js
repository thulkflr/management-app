'use client';
import { useEffect, useRef } from 'react';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

// Open dialogs, oldest first. Only the last one reacts to the keyboard, so
// Escape in a confirm dialog does not also close the panel underneath it.
const openDialogs = [];

/**
 * Keyboard behaviour shared by every overlay: Escape closes it, Tab stays
 * inside it, and focus returns to where it was. Put the returned ref on the
 * dialog element (which needs tabIndex={-1}).
 */
export function useDialog(isOpen, onClose) {
    const ref = useRef(null);
    const onCloseRef = useRef(onClose);
    useEffect(() => { onCloseRef.current = onClose; });

    useEffect(() => {
        if (!isOpen) return;
        const token = {};
        openDialogs.push(token);
        const previouslyFocused = document.activeElement;

        const frame = requestAnimationFrame(() => {
            const node = ref.current;
            if (node && !node.contains(document.activeElement)) {
                (node.querySelector('[data-autofocus]') || node).focus();
            }
        });

        const onKeyDown = (event) => {
            if (openDialogs.at(-1) !== token || !ref.current) return;

            // An open dropdown inside the dialog handles its own Escape first.
            if (event.key === 'Escape' && !event.defaultPrevented) {
                event.preventDefault();
                onCloseRef.current?.();
                return;
            }

            if (event.key === 'Tab') {
                const items = [...ref.current.querySelectorAll(FOCUSABLE)].filter(el => el.offsetParent !== null);
                if (items.length === 0) return;
                const first = items[0];
                const last = items.at(-1);
                const outside = !ref.current.contains(document.activeElement);
                if (event.shiftKey && (outside || document.activeElement === first || document.activeElement === ref.current)) {
                    event.preventDefault();
                    last.focus();
                } else if (!event.shiftKey && (outside || document.activeElement === last)) {
                    event.preventDefault();
                    first.focus();
                }
            }
        };

        document.addEventListener('keydown', onKeyDown);
        return () => {
            cancelAnimationFrame(frame);
            document.removeEventListener('keydown', onKeyDown);
            openDialogs.splice(openDialogs.indexOf(token), 1);
            previouslyFocused?.focus?.();
        };
    }, [isOpen]);

    return ref;
}

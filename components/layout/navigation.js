import {
    LayoutDashboard, Users, Wallet, FolderKanban, Lightbulb, ListChecks, LayoutList, Gamepad2,
} from 'lucide-react';

const SECTIONS = [
    {
        label: 'Studio',
        items: [
            { href: '/',          label: 'Dashboard', icon: LayoutDashboard },
            { href: '/tasks',     label: 'Tasks',     icon: LayoutList },
            { href: '/projects',  label: 'Projects',  icon: FolderKanban },
            { href: '/ideas',     label: 'Ideas',     icon: Lightbulb },
            { href: '/checklist', label: 'Checklist', icon: ListChecks },
        ],
    },
    {
        label: 'Business',
        adminOnly: true,
        items: [
            { href: '/wallet',  label: 'Wallet',  icon: Wallet },
            { href: '/members', label: 'Members', icon: Users },
        ],
    },
    {
        label: 'Off the clock',
        items: [{ href: '/break-room', label: 'Break room', icon: Gamepad2 }],
    },
];

export const getNavSections = (isAdmin) => SECTIONS.filter(section => !section.adminOnly || isAdmin);

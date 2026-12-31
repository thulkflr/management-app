'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useSession, signOut } from 'next-auth/react';
import { LogOut, Menu, PanelLeft, Search, X } from 'lucide-react';
import { MotionConfig } from 'framer-motion';

import logo from '@/assets/logo.svg';
import { AppProvider } from '@/context/AppContext';
import { TasksProvider } from '@/context/TasksContext';
import { ToastProvider } from '@/components/ui/Toast';
import ThemeToggle from '@/components/ui/ThemeToggle';
import Button from '@/components/ui/Button';
import CommandPalette from '@/components/layout/CommandPalette';
import { getNavSections } from '@/components/layout/navigation';
import { useDialog } from '@/hooks/useDialog';
import { useStoredState } from '@/hooks/useStoredState';

function Avatar({ user }) {
    return (
        <span className="flex size-8 flex-shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-accent/15 text-[13px] font-medium text-brand-accent">
            {user.image
                // eslint-disable-next-line @next/next/no-img-element
                ? <img src={user.image} alt="" referrerPolicy="no-referrer" className="size-full object-cover" />
                : (user.name || '?').charAt(0).toUpperCase()}
        </span>
    );
}

function Brand() {
    return (
        <Link href="/" className="flex min-w-0 items-center gap-2.5 rounded-md">
            <span className="flex size-8 flex-shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#151617] ring-1 ring-card-border">
                {/* The artwork has wide margins and is drawn for a carbon backdrop */}
                <Image src={logo} alt="" className="size-full scale-120 object-cover" />
            </span>
            <span className="text-[15px] font-semibold tracking-tight text-sidebar-foreground">Caprice</span>
        </Link>
    );
}

export default function MainLayout({ children }) {
    const pathname = usePathname();
    const { data: session } = useSession();
    const isAdmin = session?.user?.role === 'Admin';

    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [sidebar, setSidebar] = useStoredState('caprice-sidebar', 'open');
    const collapsed = sidebar === 'collapsed';
    const isLogin = pathname === '/login';

    const closeDrawer = () => setIsDrawerOpen(false);
    const drawerRef = useDialog(isDrawerOpen, closeDrawer);

    useEffect(() => {
        if (isLogin) return;
        const onKeyDown = (event) => {
            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
                event.preventDefault();
                setIsSearchOpen(open => !open);
            }
        };
        document.addEventListener('keydown', onKeyDown);
        return () => document.removeEventListener('keydown', onKeyDown);
    }, [isLogin]);

    if (isLogin) return <>{children}</>;

    // Labels hide only on the desktop rail; the mobile drawer always shows them.
    const labelClass = collapsed ? 'md:hidden' : '';
    const isActive = (href) => pathname === href || (href !== '/' && pathname.startsWith(`${href}/`));

    return (
        <MotionConfig reducedMotion="user">
            <AppProvider>
                <TasksProvider>
                    <ToastProvider>
                        <div className="flex h-dvh flex-col overflow-hidden bg-background text-foreground md:flex-row">
                            <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-[210] focus:rounded-md focus:bg-card-bg focus:px-3 focus:py-2 focus:text-sm">
                                Skip to content
                            </a>

                            {/* Mobile header */}
                            <header className="flex flex-shrink-0 items-center justify-between border-b border-card-border bg-sidebar-bg px-3 py-2 md:hidden">
                                <div className="flex items-center gap-1.5">
                                    <Button variant="ghost" size="icon" onClick={() => setIsDrawerOpen(true)} aria-label="Open menu"><Menu size={20} /></Button>
                                    <Brand />
                                </div>
                                <Button variant="ghost" size="icon" onClick={() => setIsSearchOpen(true)} aria-label="Search"><Search size={19} /></Button>
                            </header>

                            {isDrawerOpen && <div className="animate-in fixed inset-0 z-[80] bg-overlay md:hidden" onClick={closeDrawer} />}

                            {/* Sidebar: static rail on desktop, drawer on mobile */}
                            <aside
                                ref={drawerRef}
                                tabIndex={-1}
                                className={`fixed inset-y-0 left-0 z-[85] flex w-64 flex-col border-r border-card-border bg-sidebar-bg text-sidebar-foreground outline-none transition-[transform,visibility,width] duration-200 ease-out md:visible md:static md:z-auto md:translate-x-0
                                    ${isDrawerOpen ? 'visible translate-x-0' : 'invisible -translate-x-full'}
                                    ${collapsed ? 'md:w-15' : 'md:w-60'}`}
                            >
                                <div className={`flex flex-shrink-0 items-center justify-between gap-2 px-3 pb-2 pt-3 ${collapsed ? 'md:justify-center' : ''}`}>
                                    <div className={labelClass}><Brand /></div>
                                    <Button variant="ghost" size="icon" className="md:hidden" onClick={closeDrawer} aria-label="Close menu"><X size={19} /></Button>
                                    <Button variant="ghost" size="icon" className="max-md:hidden"
                                        onClick={() => setSidebar(collapsed ? 'open' : 'collapsed')}
                                        title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                                        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                                        aria-expanded={!collapsed}
                                    >
                                        <PanelLeft size={17} />
                                    </Button>
                                </div>

                                <div className="px-3 pb-2">
                                    <button
                                        type="button"
                                        onClick={() => { closeDrawer(); setIsSearchOpen(true); }}
                                        title="Search (Ctrl+K)"
                                        aria-label="Search"
                                        className={`flex h-9 w-full items-center gap-2.5 rounded-lg border border-field-border px-2.5 text-sm text-text-muted transition-colors hover:text-foreground ${collapsed ? 'md:justify-center md:px-0' : ''}`}
                                    >
                                        <Search size={16} className="flex-shrink-0" aria-hidden />
                                        <span className={labelClass}>Search</span>
                                        <kbd className={`ml-auto font-sans text-xs text-text-subtle max-md:hidden ${labelClass}`}>Ctrl K</kbd>
                                    </button>
                                </div>

                                <nav aria-label="Main" className="custom-scrollbar flex-1 overflow-y-auto px-3 pb-3">
                                    {getNavSections(isAdmin).map(section => (
                                        <div key={section.label} className="pt-3">
                                            <p className={`px-2.5 pb-1 text-xs text-text-subtle ${labelClass}`}>{section.label}</p>
                                            {collapsed && <div className="mx-2 mb-2 border-t border-card-border max-md:hidden" />}
                                            <ul className="space-y-0.5">
                                                {section.items.map(({ href, label, icon: Icon }) => {
                                                    const active = isActive(href);
                                                    return (
                                                        <li key={href}>
                                                            <Link
                                                                href={href}
                                                                onClick={closeDrawer}
                                                                aria-current={active ? 'page' : undefined}
                                                                title={collapsed ? label : undefined}
                                                                className={`flex h-10 items-center gap-2.5 rounded-lg px-2.5 text-sm transition-colors md:h-9 ${collapsed ? 'md:justify-center md:px-0' : ''} ${active
                                                                    ? 'bg-sidebar-active font-medium text-foreground'
                                                                    : 'text-text-muted hover:bg-sidebar-active/60 hover:text-foreground'}`}
                                                            >
                                                                <Icon size={17} className={`flex-shrink-0 ${active ? 'text-brand-accent' : ''}`} aria-hidden />
                                                                <span className={collapsed ? 'md:sr-only' : ''}>{label}</span>
                                                            </Link>
                                                        </li>
                                                    );
                                                })}
                                            </ul>
                                        </div>
                                    ))}
                                </nav>

                                {session?.user && (
                                    <div className={`flex flex-shrink-0 items-center gap-2.5 border-t border-card-border p-3 ${collapsed ? 'md:flex-col' : ''}`}>
                                        <Avatar user={session.user} />
                                        <div className={`min-w-0 flex-1 ${labelClass}`}>
                                            <p dir="auto" className="truncate text-left text-sm font-medium leading-tight">{session.user.name}</p>
                                            <p className="text-xs text-text-muted">{session.user.role || 'Member'}</p>
                                        </div>
                                        <div className={`flex ${collapsed ? 'md:flex-col' : ''}`}>
                                            <ThemeToggle />
                                            <Button variant="ghost" size="icon" title="Sign out" aria-label="Sign out" onClick={() => signOut({ callbackUrl: '/login' })}>
                                                <LogOut size={17} />
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </aside>

                            <main id="main" className="relative min-h-0 flex-1 overflow-hidden">
                                {children}
                            </main>
                        </div>

                        {isSearchOpen && <CommandPalette onClose={() => setIsSearchOpen(false)} isAdmin={isAdmin} />}
                    </ToastProvider>
                </TasksProvider>
            </AppProvider>
        </MotionConfig>
    );
}

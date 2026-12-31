'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';

/** For showing or hiding controls. The API enforces the same rule on its own. */
export function useIsAdmin() {
    const { data: session } = useSession();
    return session?.user?.role === 'Admin';
}

/** Sends everyone but admins back to the dashboard. True once the page may render. */
export function useAdminPage(name) {
    const { status } = useSession();
    const isAdmin = useIsAdmin();
    const router = useRouter();

    useEffect(() => {
        if (status === 'authenticated' && !isAdmin) router.replace(`/?denied=${name}`);
    }, [status, isAdmin, router, name]);

    return isAdmin;
}

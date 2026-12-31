/** Scroll area and column width shared by the list pages. */
export default function Page({ children }) {
    return (
        <div className="custom-scrollbar h-full overflow-y-auto px-4 py-6 md:px-8">
            <div className="mx-auto max-w-6xl space-y-5">{children}</div>
        </div>
    );
}

export function PageLoading({ label }) {
    return (
        <div className="h-full overflow-hidden px-4 py-6 md:px-8" role="status" aria-label={label}>
            <div className="mx-auto max-w-6xl space-y-5">
                <div className="skeleton h-13 w-48" />
                <div className="skeleton h-10" />
                <div className="skeleton h-96" />
            </div>
        </div>
    );
}

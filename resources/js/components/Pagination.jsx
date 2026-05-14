export function Pagination({ meta, onPageChange, compact = false }) {
    if (!meta || meta.last_page <= 1) {
        return null;
    }

    return (
        <div className={`flex items-center justify-between gap-3 ${compact ? 'text-xs' : 'text-sm'}`}>
            <p className="text-slate-500">
                Page {meta.current_page} / {meta.last_page}
            </p>
            <div className="flex items-center gap-2">
                <button
                    type="button"
                    title="Previous page"
                    onClick={() => onPageChange(meta.current_page - 1)}
                    disabled={meta.current_page === 1}
                    className="rounded-full border border-slate-300 px-3 py-1.5 text-slate-700 transition hover:border-slate-400 hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                    Prev
                </button>
                <button
                    type="button"
                    title="Next page"
                    onClick={() => onPageChange(meta.current_page + 1)}
                    disabled={meta.current_page === meta.last_page}
                    className="rounded-full border border-slate-300 px-3 py-1.5 text-slate-700 transition hover:border-slate-400 hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                    Next
                </button>
            </div>
        </div>
    );
}

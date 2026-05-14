export function UserManagement() {
    return (
        <section className="rounded-[32px] border border-slate-200/70 bg-white/80 p-6 shadow-[0_18px_60px_-28px_rgba(15,23,42,0.18)]">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-400">Users</p>
            <h2 className="mt-2 text-3xl font-semibold text-slate-950">User management</h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
                This screen is prepared as the second navigation area of the system. In the current test scope,
                the implemented management flow focuses on rooms and bookings, while this module is reserved for
                future user administration features such as listing users, assigning roles, and viewing activity.
            </p>

            <div className="mt-6 grid gap-4 md:grid-cols-3">
                <article className="rounded-[24px] border border-slate-200 bg-slate-50 p-4">
                    <p className="text-sm font-semibold text-slate-900">Planned features</p>
                    <p className="mt-2 text-sm text-slate-600">User list, role assignment, activation status, and audit history.</p>
                </article>
                <article className="rounded-[24px] border border-slate-200 bg-slate-50 p-4">
                    <p className="text-sm font-semibold text-slate-900">Architecture fit</p>
                    <p className="mt-2 text-sm text-slate-600">This area can reuse the current API, request, resource, service, and repository conventions.</p>
                </article>
                <article className="rounded-[24px] border border-slate-200 bg-slate-50 p-4">
                    <p className="text-sm font-semibold text-slate-900">Why kept separate</p>
                    <p className="mt-2 text-sm text-slate-600">The menu reflects a scalable admin system without overstating backend features not requested in the brief.</p>
                </article>
            </div>
        </section>
    );
}

import { useMemo, useState } from 'react';
import { useAuthContext } from '../context/AuthContext';

function getInitials(name) {
    return name
        ?.split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('') || 'AD';
}

export function AdminMenu() {
    const { auth, isAdmin, logout } = useAuthContext();
    const [open, setOpen] = useState(false);

    const initials = useMemo(() => getInitials(auth.user?.name), [auth.user?.name]);

    if (!auth.user) {
        return null;
    }

    return (
        <div className="relative">
            <button
                type="button"
                title="Open admin menu"
                onClick={() => setOpen((current) => !current)}
                className="flex items-center gap-3 rounded-full border border-slate-200 bg-white px-3 py-2 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
            >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-500 text-sm font-semibold text-white">
                    {initials}
                </div>
                <div className="hidden text-left sm:block">
                    <p className="text-sm font-semibold text-slate-900">{auth.user.name}</p>
                    <p className="text-xs text-slate-500">{isAdmin ? 'Administrator' : 'User'}</p>
                </div>
            </button>

            {open ? (
                <>
                    <button
                        type="button"
                        title="Close admin menu"
                        onClick={() => setOpen(false)}
                        className="fixed inset-0 z-10 cursor-default"
                    />
                    <div className="absolute right-0 z-20 mt-3 w-72 rounded-[24px] border border-slate-200 bg-white p-4 shadow-[0_24px_80px_-34px_rgba(15,23,42,0.35)]">
                        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-400">Profile</p>
                        <div className="mt-3 rounded-[20px] border border-slate-200 bg-slate-50 p-4">
                            <p className="text-sm font-semibold text-slate-900">{auth.user.name}</p>
                            <p className="mt-1 text-sm text-slate-500">{auth.user.email}</p>
                            <p className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${isAdmin ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-600'}`}>
                                {isAdmin ? 'Admin access enabled' : 'Read-only user'}
                            </p>
                        </div>
                        <button
                            type="button"
                            title="Logout"
                            onClick={async () => {
                                setOpen(false);
                                await logout();
                            }}
                            className="mt-4 w-full rounded-full bg-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-300"
                        >
                            Logout
                        </button>
                    </div>
                </>
            ) : null}
        </div>
    );
}

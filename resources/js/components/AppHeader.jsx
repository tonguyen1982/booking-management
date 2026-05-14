import { AdminMenu } from './AdminMenu';

export function AppHeader({ activeMenu }) {
    return (
        <header className="rounded-[32px] border border-white/60 bg-white/85 p-4 shadow-[0_18px_60px_-28px_rgba(15,23,42,0.2)] backdrop-blur">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.32em] text-rose-500">Booking Workspace</p>
                    <h1 className="mt-2 text-2xl font-semibold text-slate-950">
                        {activeMenu === 'rooms' ? 'Room Management' : 'Users'}
                    </h1>
                    <p className="mt-1 text-sm text-slate-600">
                        {activeMenu === 'rooms'
                            ? 'Review rooms, bookings, and available time slots from one place.'
                            : 'Access profile navigation and reserve space for future user administration features.'}
                    </p>
                </div>
                <AdminMenu />
            </div>
        </header>
    );
}

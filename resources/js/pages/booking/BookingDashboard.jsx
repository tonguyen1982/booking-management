import { useState } from 'react';
import { AppHeader } from '../../components/AppHeader';
import { AuthPanel } from '../../components/AuthPanel';
import { LoginAvailabilityPanel } from '../../components/LoginAvailabilityPanel';
import { useAuthContext } from '../../context/AuthContext';
import { useFeedbackContext } from '../../context/FeedbackContext';
import { RoomManagementPage } from '../room/RoomManagementPage';
import { UserManagement } from '../user/UserManagement';

export function BookingDashboard() {
    const { auth, isAdmin } = useAuthContext();
    const { clearMessage, feedback } = useFeedbackContext();
    const [activeMenu, setActiveMenu] = useState('rooms');

    if (!auth.user) {
        return (
            <main className="mx-auto flex min-h-screen w-full max-w-7xl items-center px-4 py-6 md:px-6 lg:px-8">
                <section className="grid w-full gap-6 rounded-[36px] border border-white/60 bg-[linear-gradient(135deg,rgba(255,255,255,0.94),rgba(255,241,242,0.88))] p-6 shadow-[0_24px_80px_-34px_rgba(15,23,42,0.34)] xl:grid-cols-[0.9fr_1.1fr] xl:p-8">
                    <div className="flex flex-col justify-center">
                        <p className="text-xs font-semibold uppercase tracking-[0.32em] text-rose-500">Co-working Booking</p>
                        <h1 className="mt-3 max-w-2xl text-4xl font-semibold tracking-tight text-slate-950">
                            Sign in to review room availability or manage bookings.
                        </h1>
                        <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
                            Viewer users can inspect available room time slots, while admins can also manage room schedules, prevent overlaps, and update reservations.
                        </p>
                        <div className="mt-6 max-w-xl">
                            <AuthPanel />
                        </div>
                    </div>
                    <div className="flex items-center">
                        <LoginAvailabilityPanel />
                    </div>
                </section>
            </main>
        );
    }

    return (
        <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-6 px-4 py-6 md:px-6 lg:flex-row lg:px-8">
            <aside className="w-full rounded-[32px] border border-slate-200/70 bg-white/85 p-5 shadow-[0_18px_60px_-28px_rgba(15,23,42,0.22)] lg:w-72 lg:shrink-0">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.32em] text-rose-500">{auth.user.is_admin ? 'Admin Panel' : 'Viewer Panel'}</p>
                    <h1 className="mt-3 text-2xl font-semibold text-slate-950">Booking Management</h1>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                        Welcome back, {auth.user.name}. Review room availability here, and use admin access when you need to make changes.
                    </p>
                </div>

                <nav className="mt-6 grid gap-3 md:grid-cols-2 lg:grid-cols-1">
                    <button
                        type="button"
                        title="Open room management"
                        onClick={() => {
                            clearMessage();
                            setActiveMenu('rooms');
                        }}
                        className={`rounded-[22px] px-4 py-3 text-left text-sm font-semibold transition ${
                            activeMenu === 'rooms'
                                ? 'bg-rose-500 text-white'
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                    >
                        Room Management
                    </button>
                    {isAdmin ? (
                        <button
                            type="button"
                            title="Open users"
                            onClick={() => {
                                clearMessage();
                                setActiveMenu('users');
                            }}
                            className={`rounded-[22px] px-4 py-3 text-left text-sm font-semibold transition ${
                                activeMenu === 'users'
                                    ? 'bg-rose-500 text-white'
                                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                            }`}
                        >
                            Users
                        </button>
                    ) : null}
                </nav>
            </aside>

            <section className="flex-1 space-y-6">
                <AppHeader activeMenu={activeMenu} />

                {feedback.message ? (
                    <section className={`rounded-2xl border px-4 py-3 text-sm ${
                        feedback.type === 'error'
                            ? 'border-rose-200 bg-rose-50 text-rose-700'
                            : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    }`}>
                        {feedback.message}
                    </section>
                ) : null}

                {activeMenu === 'rooms' || !isAdmin ? (
                    <RoomManagementPage />
                ) : (
                    <UserManagement />
                )}
            </section>
        </main>
    );
}

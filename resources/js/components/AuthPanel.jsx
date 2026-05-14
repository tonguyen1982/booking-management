import { useForm } from 'react-hook-form';
import { useAuthContext } from '../context/AuthContext';

export function AuthPanel() {
    const { authenticating, login } = useAuthContext();
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        defaultValues: {
            email: '',
            password: '',
        },
    });

    const onSubmit = handleSubmit(async (values) => {
        try {
            await login(values);
        } catch {
            // AuthContext already normalizes and displays the login error.
        }
    });

    return (
        <form onSubmit={onSubmit} className="rounded-[28px] border border-white/60 bg-white/85 p-5 shadow-[0_18px_60px_-28px_rgba(15,23,42,0.28)] backdrop-blur">
            <div className="mb-4">
                <h2 className="text-lg font-semibold text-slate-900">Sign In</h2>
                <p className="text-sm text-slate-500">Viewer accounts can check room availability and available time slots. Admin accounts can also manage rooms and bookings.</p>
            </div>
            <div className="grid gap-3">
                <label className="grid gap-1 text-sm">
                    <span className="font-medium text-slate-700">Email</span>
                    <input
                        type="email"
                        autoComplete="username"
                        {...register('email', { required: 'Email is required.' })}
                        className="rounded-2xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
                    />
                    {errors.email ? <span className="text-xs text-rose-600">{errors.email.message}</span> : null}
                </label>
                <label className="grid gap-1 text-sm">
                    <span className="font-medium text-slate-700">Password</span>
                    <input
                        type="password"
                        autoComplete="current-password"
                        {...register('password', { required: 'Password is required.' })}
                        className="rounded-2xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
                    />
                    {errors.password ? <span className="text-xs text-rose-600">{errors.password.message}</span> : null}
                </label>
            </div>
            <button
                type="submit"
                title="Sign in"
                disabled={authenticating}
                className="mt-4 rounded-full bg-rose-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
                {authenticating ? 'Signing in...' : 'Login'}
            </button>
        </form>
    );
}

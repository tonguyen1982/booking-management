import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../lib/api';
import { useFeedbackContext } from './FeedbackContext';

const AuthContext = createContext(null);

function normalizeAuthError(error, fallbackMessage) {
    return error?.response?.data?.message
        || error?.response?.data?.errors?.email?.[0]
        || fallbackMessage;
}

export function AuthProvider({ children }) {
    const { setMessage } = useFeedbackContext();
    const [auth, setAuth] = useState({
        token: window.localStorage.getItem('booking_token'),
        user: null,
    });
    const [authenticating, setAuthenticating] = useState(false);

    const isAdmin = Boolean(auth.user?.is_admin);

    const login = async (credentials) => {
        setAuthenticating(true);

        try {
            const response = await api.post('/login', credentials);
            const payload = response.data.data;

            window.localStorage.setItem('booking_token', payload.token);
            setAuth({ token: payload.token, user: payload.user });
            setMessage('success', `Signed in as ${payload.user.name}.`);
        } catch (error) {
            setMessage('error', normalizeAuthError(error, 'Login failed.'));
            throw error;
        } finally {
            setAuthenticating(false);
        }
    };

    const hydrateUser = async () => {
        if (!auth.token || auth.user) {
            return;
        }

        try {
            const response = await api.get('/user');
            setAuth((previous) => ({ ...previous, user: response.data }));
        } catch {
            window.localStorage.removeItem('booking_token');
            setAuth({ token: null, user: null });
        }
    };

    const logout = async () => {
        try {
            if (auth.token) {
                await api.post('/logout');
            }
        } finally {
            window.localStorage.removeItem('booking_token');
            setAuth({ token: null, user: null });
            setMessage('success', 'Signed out successfully.');
        }
    };

    useEffect(() => {
        hydrateUser();
    }, [auth.token]);

    const value = useMemo(() => ({
        auth,
        authenticating,
        isAdmin,
        login,
        logout,
    }), [auth, authenticating, isAdmin]);

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error('useAuthContext must be used within an AuthProvider.');
    }

    return context;
}

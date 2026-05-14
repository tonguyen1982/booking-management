import React from 'react';
import ReactDOM from 'react-dom/client';
import './bootstrap';
import { AppProviders } from './context/AppProviders';
import { BookingDashboard } from './pages/booking/BookingDashboard';

ReactDOM.createRoot(document.getElementById('app')).render(
    <React.StrictMode>
        <AppProviders>
            <BookingDashboard />
        </AppProviders>
    </React.StrictMode>
);

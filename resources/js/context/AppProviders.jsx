import { AuthProvider } from './AuthContext';
import { BookingProvider } from './BookingContext';
import { FeedbackProvider } from './FeedbackContext';

export function AppProviders({ children }) {
    return (
        <FeedbackProvider>
            <AuthProvider>
                <BookingProvider>{children}</BookingProvider>
            </AuthProvider>
        </FeedbackProvider>
    );
}

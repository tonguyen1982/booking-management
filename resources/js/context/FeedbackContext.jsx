import { createContext, useContext, useMemo, useState } from 'react';

const FeedbackContext = createContext(null);

export function FeedbackProvider({ children }) {
    const [feedback, setFeedback] = useState({ type: null, message: '' });

    const setMessage = (type, message) => {
        setFeedback({ type, message });
    };

    const clearMessage = () => {
        setFeedback({ type: null, message: '' });
    };

    const value = useMemo(() => ({
        clearMessage,
        feedback,
        setMessage,
    }), [feedback]);

    return <FeedbackContext.Provider value={value}>{children}</FeedbackContext.Provider>;
}

export function useFeedbackContext() {
    const context = useContext(FeedbackContext);

    if (!context) {
        throw new Error('useFeedbackContext must be used within a FeedbackProvider.');
    }

    return context;
}

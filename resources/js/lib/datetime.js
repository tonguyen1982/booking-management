export function toDateTimeLocal(value) {
    if (!value) {
        return '';
    }

    const date = new Date(value);
    const offset = date.getTimezoneOffset();
    const normalized = new Date(date.getTime() - offset * 60_000);

    return normalized.toISOString().slice(0, 16);
}

export function toReadableDateTime(value) {
    if (!value) {
        return '';
    }

    return new Intl.DateTimeFormat('en-GB', {
        dateStyle: 'medium',
        timeStyle: 'short',
    }).format(new Date(value));
}

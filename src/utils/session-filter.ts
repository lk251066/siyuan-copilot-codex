interface SessionSummary {
    id: string;
    title: string;
    updatedAt: number;
    pinned?: boolean;
}

export function sortSessions<T extends SessionSummary>(sessions: readonly T[]): T[] {
    return [...sessions].sort(
        (a, b) => Number(!!b.pinned) - Number(!!a.pinned) || b.updatedAt - a.updatedAt
    );
}

// Search the local index only. Never read message bodies or attachments here.
export function filterSessions<T extends SessionSummary>(sessions: T[], query: string): T[] {
    const text = query.trim().toLowerCase();
    if (!text) return sessions;
    const parts = text.split(/\s+/);
    return sessions.filter(session => {
        const label = (session.title + ' ' + session.id).toLowerCase();
        return parts.every(part => label.includes(part));
    });
}

export function selectedVisibleIds(
    visible: readonly { id: string }[],
    selected: ReadonlySet<string>
): string[] {
    return visible.filter(session => selected.has(session.id)).map(session => session.id);
}

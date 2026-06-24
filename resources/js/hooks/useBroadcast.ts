import { useEffect } from 'react';

// Listen on a public channel
export function usePublicChannel(channel: string, event: string, callback: (data: unknown) => void) {
    useEffect(() => {
        if (!window.Echo) return;
        const ch = window.Echo.channel(channel);
        ch.listen(`.${event}`, callback);
        return () => { ch.stopListening(`.${event}`); };
    }, [channel, event]);
}

// Listen on a private channel (requires auth)
export function usePrivateChannel(channel: string, event: string, callback: (data: unknown) => void) {
    useEffect(() => {
        if (!window.Echo) return;
        const ch = window.Echo.private(channel);
        ch.listen(`.${event}`, callback);
        return () => { ch.stopListening(`.${event}`); };
    }, [channel, event]);
}

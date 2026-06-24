import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

declare global {
    interface Window {
        Pusher: typeof Pusher;
        Echo: Echo<'pusher'>;
    }
}

window.Pusher = Pusher;

window.Echo = new Echo({
    broadcaster: 'pusher',
    key: import.meta.env.VITE_PUSHER_APP_KEY as string,
    cluster: import.meta.env.VITE_PUSHER_APP_CLUSTER as string,
    wsHost: import.meta.env.VITE_PUSHER_HOST as string,
    wsPort: parseInt(import.meta.env.VITE_PUSHER_PORT ?? '6001'),
    wssPort: parseInt(import.meta.env.VITE_PUSHER_PORT ?? '6001'),
    forceTLS: (import.meta.env.VITE_PUSHER_SCHEME ?? 'http') === 'https',
    enabledTransports: ['ws', 'wss'],
    disableStats: true,
    authEndpoint: '/broadcasting/auth',
});

export default window.Echo;

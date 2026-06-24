import { createInertiaApp } from '@inertiajs/react';
import { createRoot } from 'react-dom/client';
import { ComponentType } from 'react';
import '../css/app.css';
import './echo';

type PageModule = { default: ComponentType };

// inertia-laravel v3 menyimpan page JSON di <script data-page="app">
// sementara @inertiajs/react v2 membaca dari <div id="app" data-page="...">
// Inject ke div sebelum createInertiaApp dipanggil agar keduanya kompatibel
const script = document.querySelector<HTMLScriptElement>('script[data-page]');
const appDiv = document.getElementById('app');
if (script && appDiv && !appDiv.dataset.page) {
    appDiv.dataset.page = script.textContent ?? '{}';
}

createInertiaApp({
    resolve: (name) => {
        const pages = import.meta.glob<PageModule>('./Pages/**/*.tsx', { eager: true });
        const page = pages[`./Pages/${name}.tsx`];
        if (!page) throw new Error(`Page not found: ${name}`);
        return page.default;
    },
    setup({ el, App, props }) {
        createRoot(el!).render(<App {...props} />);
    },
    title: (title) => `${title} - SmartTrash Gov`,
}).catch(console.error);

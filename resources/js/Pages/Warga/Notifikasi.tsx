import { router } from '@inertiajs/react';
import { PageProps } from '../../types/models';

interface NotifItem {
    id: string;
    tipe: string;
    judul: string;
    pesan: string;
    url: string | null;
    laporan_id: number | null;
    read_at: string | null;
    created_at: string;
}

interface Props extends PageProps {
    notifikasi: NotifItem[];
    unreadCount: number;
    notifEmail: boolean;
}

const TIPE_ICON: Record<string, string> = {
    laporan_diterima: '📋',
    laporan_selesai:  '✅',
    laporan_masuk:    '🔔',
    info:             'ℹ️',
};

const TIPE_ACCENT: Record<string, string> = {
    laporan_diterima: 'border-l-blue-400',
    laporan_selesai:  'border-l-green-400',
    laporan_masuk:    'border-l-orange-400',
    info:             'border-l-white/30',
};

function timeAgo(iso: string): string {
    const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
    if (diff < 60)   return 'baru saja';
    if (diff < 3600) return Math.floor(diff / 60) + ' menit lalu';
    if (diff < 86400) return Math.floor(diff / 3600) + ' jam lalu';
    return Math.floor(diff / 86400) + ' hari lalu';
}

export default function Notifikasi({ auth, notifikasi, unreadCount, notifEmail, flash }: Props & { flash?: { success?: string } }) {
    function markRead(id: string) {
        router.post('/warga/notifikasi/' + id + '/read', {}, { preserveScroll: true });
    }

    function markAllRead() {
        router.post('/warga/notifikasi/read-all', {}, { preserveScroll: true });
    }

    function toggleEmail() {
        router.post('/warga/notifikasi/toggle-email', {}, { preserveScroll: true });
    }

    return (
        <div
            className="min-h-screen"
            style={{ background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #3730a3 100%)' }}
        >
            {/* Hero */}
            <div className="relative pb-10">
                <nav className="relative z-10 flex items-center justify-between px-4 py-3 glass-dark">
                    <div className="flex items-center gap-3">
                        <a href="/warga" className="text-indigo-300 hover:text-white text-sm transition-colors">← Dashboard</a>
                        <span className="text-indigo-600">|</span>
                        <span className="font-bold text-white">🔔 Notifikasi</span>
                    </div>
                    <span className="text-indigo-300 text-sm hidden sm:block">{auth.user.name}</span>
                </nav>

                <div className="relative z-10 px-4 pt-6 pb-2 flex items-end justify-between">
                    <div>
                        <h1 className="text-xl font-bold text-white">Notifikasi</h1>
                        <p className="text-indigo-300 text-sm mt-0.5">
                            {unreadCount > 0 ? `${unreadCount} belum dibaca` : 'Semua sudah dibaca'}
                        </p>
                    </div>
                    {unreadCount > 0 && (
                        <button
                            onClick={markAllRead}
                            className="glass text-xs text-white hover:bg-white/25 px-3 py-1.5 rounded-lg transition-colors"
                        >
                            Tandai semua dibaca
                        </button>
                    )}
                </div>
            </div>

            <div className="max-w-2xl mx-auto px-4 -mt-4 pb-12 space-y-4">
                {/* Flash */}
                {flash?.success && (
                    <div className="glass rounded-xl px-4 py-3 text-green-300 text-sm">
                        {flash.success}
                    </div>
                )}

                {/* Email toggle */}
                <div className="glass-light rounded-2xl p-4 flex items-center justify-between">
                    <div>
                        <p className="text-sm font-semibold text-gray-700">Notifikasi Email</p>
                        <p className="text-xs text-gray-400 mt-0.5">
                            {notifEmail
                                ? 'Email dikirim saat laporan diterima/selesai'
                                : 'Email notifikasi nonaktif'}
                        </p>
                    </div>
                    <button
                        onClick={toggleEmail}
                        className={`relative w-12 h-6 rounded-full transition-colors ${notifEmail ? 'bg-indigo-500' : 'bg-gray-200'}`}
                    >
                        <span
                            className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${notifEmail ? 'translate-x-6' : 'translate-x-0'}`}
                        />
                    </button>
                </div>

                {/* List notifikasi */}
                <div className="glass-light rounded-2xl overflow-hidden">
                    <div className="px-5 py-4 border-b border-white/30">
                        <h2 className="font-bold text-gray-800">Riwayat Notifikasi</h2>
                    </div>

                    {notifikasi.length === 0 ? (
                        <div className="text-center py-16">
                            <div className="text-5xl mb-3">🔕</div>
                            <p className="text-gray-400 text-sm">Belum ada notifikasi</p>
                            <p className="text-gray-300 text-xs mt-1">Kirim laporan untuk mendapat notifikasi pertama Anda</p>
                        </div>
                    ) : (
                        <div className="divide-y divide-white/20">
                            {notifikasi.map(n => (
                                <div
                                    key={n.id}
                                    className={`flex items-start gap-3 px-5 py-4 border-l-4 transition-colors ${
                                        n.read_at
                                            ? 'border-l-transparent hover:bg-white/20'
                                            : (TIPE_ACCENT[n.tipe] ?? 'border-l-indigo-400') + ' bg-white/20'
                                    }`}
                                >
                                    <span className="text-xl flex-shrink-0 mt-0.5">
                                        {TIPE_ICON[n.tipe] ?? '🔔'}
                                    </span>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between gap-2">
                                            <p className={`text-sm font-semibold ${n.read_at ? 'text-gray-600' : 'text-gray-800'}`}>
                                                {n.judul}
                                            </p>
                                            {!n.read_at && (
                                                <span className="flex-shrink-0 w-2 h-2 rounded-full bg-indigo-500 mt-1.5" />
                                            )}
                                        </div>
                                        <p className="text-xs text-gray-500 mt-0.5">{n.pesan}</p>
                                        <div className="flex items-center gap-3 mt-2">
                                            <span className="text-[10px] text-gray-400">{timeAgo(n.created_at)}</span>
                                            {n.url && (
                                                <a
                                                    href={n.url}
                                                    onClick={() => !n.read_at && markRead(n.id)}
                                                    className="text-[10px] text-indigo-500 hover:underline font-medium"
                                                >
                                                    Lihat →
                                                </a>
                                            )}
                                            {!n.read_at && (
                                                <button
                                                    onClick={() => markRead(n.id)}
                                                    className="text-[10px] text-gray-400 hover:text-gray-600"
                                                >
                                                    Tandai dibaca
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="text-center">
                    <a href="/warga" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-900/30">
                        ← Kembali ke Dashboard
                    </a>
                </div>
            </div>
        </div>
    );
}

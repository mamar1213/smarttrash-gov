import { router } from '@inertiajs/react';
import {
    Star, FileText, CheckCircle2, Brain, Bell, Medal,
    Map, ClipboardCheck, BookOpen, Trophy, Calendar,
    Sprout, Zap, Leaf, Award, Crown,
    type LucideIcon,
} from 'lucide-react';
import { PageProps, UserStats } from '../../types/models';

const BADGE_ICONS: Record<string, string> = {
    pelapor_perdana: '📢', pelapor_aktif: '🔥', pahlawan_lingkungan: '🌿',
    pejuang_bersih: '⚡', pejuang_kuis: '🧠', master_kuis: '🎓',
    bintang_100: '🥉', bintang_300: '🥈', bintang_600: '🥇', legenda_bersih: '👑',
};

interface Props extends PageProps {
    stats: UserStats;
    unreadNotif: number;
}

export default function WargaDashboard({ auth, stats, unreadNotif }: Props) {
    const { user } = auth;

    const menus: { title: string; desc: string; Icon: LucideIcon; href: string; color: string }[] = [
        { title: 'Peta TPS',       desc: 'Lihat lokasi tempat sampah terdekat',           Icon: Map,           href: '/warga/peta',         color: 'from-green-400 to-emerald-500' },
        { title: 'Lapor Sampah',   desc: 'Laporkan sampah liar, TPS penuh, atau limbah',  Icon: ClipboardCheck, href: '/warga/laporan',     color: 'from-blue-400 to-blue-500' },
        { title: 'Panduan Pilah',  desc: 'Cara memilah sampah organik, anorganik & B3',   Icon: BookOpen,      href: '/warga/edukasi',      color: 'from-teal-400 to-teal-500' },
        { title: 'Kuis Berhadiah', desc: 'Jawab soal dan raih hingga 90 poin bonus',      Icon: Brain,         href: '/warga/kuis',         color: 'from-purple-400 to-purple-500' },
        { title: 'Leaderboard',    desc: 'Lihat peringkat dan bandingkan skor Anda',      Icon: Trophy,        href: '/warga/leaderboard',  color: 'from-yellow-400 to-amber-400' },
        { title: 'Jadwal Angkut',  desc: 'Jadwal pengangkutan sampah di kecamatan Anda',  Icon: Calendar,      href: '/warga/jadwal',       color: 'from-teal-400 to-teal-500' },
        { title: 'Notifikasi',     desc: 'Update status laporan dan informasi terbaru',   Icon: Bell,          href: '/warga/notifikasi',   color: 'from-indigo-400 to-indigo-500' },
    ];

    const levelInfo = getLevelInfo(stats.total_poin);

    return (
        <div
            className="min-h-screen"
            style={{ background: 'linear-gradient(135deg, #064e3b 0%, #065f46 35%, #047857 65%, #0f766e 100%)' }}
        >
            {/* ── Hero Header ── */}
            <div
                className="relative overflow-hidden"
                style={{
                    backgroundImage: 'url(/images/hero-dashboard.jpg)',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center 40%',
                    minHeight: '280px',
                }}
            >
                <div className="absolute inset-0 bg-gradient-to-b from-green-900/80 via-green-800/70 to-transparent" />

                {/* Navbar */}
                <nav className="relative z-10 flex justify-between items-center px-4 py-4">
                    <div className="flex items-center gap-2">
                        <img src="/images/smarttrash-icon-mark.svg" alt="SmartTrash" className="w-7 h-9 drop-shadow" />
                        <span className="font-bold text-white text-lg tracking-tight">SmartTrash Gov</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <a href="/warga/notifikasi" className="relative text-white/80 hover:text-white transition-colors p-1.5">
                            <Bell className="w-5 h-5" />
                            {unreadNotif > 0 && (
                                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                                    {unreadNotif > 9 ? '9+' : unreadNotif}
                                </span>
                            )}
                        </a>
                        <span className="text-sm text-white/80 hidden sm:block">Halo, {user.name}</span>
                        <button
                            onClick={() => router.post('/logout')}
                            className="glass text-xs text-white px-3 py-1.5 rounded-lg transition-colors hover:bg-white/20"
                        >
                            Keluar
                        </button>
                    </div>
                </nav>

                {/* Hero content */}
                <div className="relative z-10 px-4 pb-10 pt-4">
                    <div className="max-w-4xl mx-auto">
                        <div className="flex items-end justify-between flex-wrap gap-4">
                            <div>
                                <h1 className="text-2xl font-bold text-white mb-1">
                                    Selamat datang, {user.name.split(' ')[0]}! 👋
                                </h1>
                                <p className="text-green-200 text-sm">
                                    {user.kelurahan
                                        ? `${user.kelurahan}, ${user.kecamatan}`
                                        : 'Kota Surabaya'}
                                </p>
                            </div>

                            {/* Level badge */}
                            <div className="glass rounded-2xl px-4 py-3 text-center">
                                <div className={`w-8 h-8 rounded-lg ${levelInfo.chipBg} flex items-center justify-center mx-auto mb-1`}>
                                    <levelInfo.Icon className={`w-4 h-4 ${levelInfo.iconClass}`} />
                                </div>
                                <div className="text-white font-bold text-sm">{levelInfo.label}</div>
                                <div className="text-green-200 text-xs">{stats.total_poin} poin</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-4xl mx-auto px-4 -mt-4 pb-10 space-y-6">
                {/* Stat Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {([
                        { label: 'Total Poin',      value: stats.total_poin,       chipBg: 'bg-amber-500/15',   Icon: Star,         iconClass: 'text-amber-400',   fill: true  },
                        { label: 'Laporan Dibuat',  value: stats.laporan_dibuat,   chipBg: 'bg-blue-500/15',    Icon: FileText,     iconClass: 'text-blue-400',    fill: false },
                        { label: 'Laporan Selesai', value: stats.laporan_verified, chipBg: 'bg-emerald-500/15', Icon: CheckCircle2, iconClass: 'text-emerald-400', fill: false },
                        { label: 'Kuis Selesai',    value: stats.kuis_selesai,     chipBg: 'bg-violet-500/15',  Icon: Brain,        iconClass: 'text-violet-400',  fill: false },
                    ] as { label: string; value: number; chipBg: string; Icon: LucideIcon; iconClass: string; fill: boolean }[]).map(s => (
                        <div key={s.label} className="glass rounded-xl p-4 text-center">
                            <div className={`w-10 h-10 rounded-xl ${s.chipBg} flex items-center justify-center mx-auto mb-2`}>
                                <s.Icon className={`w-5 h-5 ${s.iconClass}`} {...(s.fill ? { fill: 'currentColor' } : {})} />
                            </div>
                            <div className="text-2xl font-bold text-white">{s.value}</div>
                            <div className="text-white/60 text-xs mt-0.5">{s.label}</div>
                        </div>
                    ))}
                </div>

                {/* Menu Cards */}
                <div>
                    <h2 className="text-sm font-semibold text-white/60 uppercase tracking-wide mb-3">Menu Utama</h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {menus.map(m => (
                            <a
                                key={m.title}
                                href={m.href}
                                className="group glass-light rounded-2xl p-5 hover:bg-white/90 hover:-translate-y-0.5 transition-all block overflow-hidden relative"
                            >
                                <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${m.color} rounded-t-2xl`} />
                                <m.Icon className="w-8 h-8 text-gray-600 mb-3 mt-1" />
                                <div className="font-semibold text-gray-800 text-sm">{m.title}</div>
                                <div className="text-xs text-gray-500 mt-1 leading-relaxed">{m.desc}</div>
                                <div className="mt-3 text-xs text-green-600 font-medium group-hover:underline">Buka →</div>
                            </a>
                        ))}
                    </div>
                </div>

                {/* Badge display */}
                {stats.badges.length > 0 && (
                    <div className="glass-light rounded-2xl p-5">
                        <div className="flex items-center justify-between mb-3">
                            <h2 className="font-semibold text-gray-700 text-sm flex items-center gap-1.5">
                            <Medal className="w-4 h-4 text-amber-500" />
                            Badge Anda ({stats.badges.length})
                        </h2>
                            <a href="/warga/leaderboard" className="text-xs text-green-600 hover:underline">Lihat semua →</a>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {stats.badges.map(b => (
                                <div
                                    key={b.id}
                                    className="flex items-center gap-1.5 bg-white/50 border border-white/60 rounded-lg px-2.5 py-1.5"
                                    title={b.id.replace(/_/g, ' ')}
                                >
                                    <span className="text-lg leading-none">{BADGE_ICONS[b.id] ?? '🎖️'}</span>
                                    <span className="text-xs font-medium text-green-800 capitalize hidden sm:block">
                                        {b.id.replace(/_/g, ' ')}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Progress ke level berikutnya */}
                <div className="glass-light rounded-2xl p-5">
                    <div className="flex items-center justify-between mb-3">
                        <div>
                            <span className="font-semibold text-gray-700 text-sm flex items-center gap-1.5">
                                    <div className={`w-6 h-6 rounded-md ${levelInfo.chipBg} flex items-center justify-center`}>
                                        <levelInfo.Icon className={`w-3.5 h-3.5 ${levelInfo.iconClass}`} />
                                    </div>
                                    Level {levelInfo.label}
                                </span>
                            <span className="text-gray-400 text-xs ml-2">→ {levelInfo.next}</span>
                        </div>
                        <span className="text-sm font-bold text-green-600">{stats.total_poin} / {levelInfo.maxPoin} poin</span>
                    </div>
                    <div className="w-full bg-white/50 rounded-full h-2.5">
                        <div
                            className="h-2.5 rounded-full bg-gradient-to-r from-green-500 to-emerald-400 transition-all"
                            style={{ width: `${Math.min((stats.total_poin / levelInfo.maxPoin) * 100, 100)}%` }}
                        />
                    </div>
                    <p className="text-xs text-gray-400 mt-2">
                        {Math.max(levelInfo.maxPoin - stats.total_poin, 0)} poin lagi untuk naik ke {levelInfo.next}
                    </p>
                </div>
            </div>
        </div>
    );
}

function getLevelInfo(poin: number) {
    const levels: { label: string; Icon: LucideIcon; chipBg: string; iconClass: string; min: number; max: number; next: string }[] = [
        { label: 'Pemula',   Icon: Sprout, chipBg: 'bg-emerald-500/15', iconClass: 'text-emerald-400', min: 0,    max: 99,   next: 'Pejuang'  },
        { label: 'Pejuang',  Icon: Zap,    chipBg: 'bg-amber-500/15',   iconClass: 'text-amber-400',   min: 100,  max: 299,  next: 'Pahlawan' },
        { label: 'Pahlawan', Icon: Leaf,   chipBg: 'bg-emerald-500/15', iconClass: 'text-emerald-400', min: 300,  max: 599,  next: 'Duta'     },
        { label: 'Duta',     Icon: Award,  chipBg: 'bg-blue-500/15',    iconClass: 'text-blue-400',    min: 600,  max: 999,  next: 'Legenda'  },
        { label: 'Legenda',  Icon: Crown,  chipBg: 'bg-amber-500/15',   iconClass: 'text-amber-400',   min: 1000, max: 9999, next: 'Legenda'  },
    ];
    const level = levels.findLast(l => poin >= l.min) ?? levels[0];
    return { ...level, maxPoin: level.max + 1 };
}

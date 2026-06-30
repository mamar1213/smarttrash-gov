import { router } from '@inertiajs/react';
import {
    Truck, Play, CheckCircle2, ClipboardList, Zap, AlertTriangle,
    Map, History, Trash2, Clock,
    type LucideIcon,
} from 'lucide-react';
import { CollectionRoute, PageProps } from '../../types/models';

interface Props extends PageProps {
    rute_hari_ini: CollectionRoute | null;
    tps_butuh_angkut: number;
}

const RUTE_STATUS_BADGE: Record<string, string> = {
    pending:   'bg-white/20 text-white border border-white/30',
    active:    'bg-orange-400/30 text-orange-100 border border-orange-300/40',
    completed: 'bg-green-400/30 text-green-100 border border-green-300/40',
    cancelled: 'bg-red-400/30 text-red-100 border border-red-300/40',
};
const RUTE_STATUS_LABEL: Record<string, string> = {
    pending: 'Belum Dimulai', active: 'Sedang Berjalan', completed: 'Selesai', cancelled: 'Dibatalkan',
};

export default function PetugasDashboard({ auth, rute_hari_ini, tps_butuh_angkut }: Props) {
    const { user } = auth;
    const today = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const tpsSelesai = (rute_hari_ini?.tps_sequence as any[])?.filter((s: any) => s.status === 'selesai').length ?? 0;
    const tpsTotal   = (rute_hari_ini?.tps_sequence as any[])?.length ?? 0;
    const progressPct = tpsTotal > 0 ? Math.round((tpsSelesai / tpsTotal) * 100) : 0;

    return (
        <div
            className="min-h-screen"
            style={{ background: 'linear-gradient(135deg, #431407 0%, #7c2d12 35%, #9a3412 65%, #78350f 100%)' }}
        >
            {/* ── Hero Header ── */}
            <div
                className="relative overflow-hidden"
                style={{
                    backgroundImage: 'url(/images/hero-petugas.jpg)',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center 30%',
                    minHeight: '320px',
                }}
            >
                <div className="absolute inset-0 bg-gradient-to-b from-orange-900/75 via-orange-800/65 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-r from-orange-500/15 via-amber-500/8 to-transparent" />

                {/* Navbar */}
                <nav className="relative z-10 flex justify-between items-center px-4 py-4">
                    <div className="flex items-center gap-2">
                        <img src="/images/smarttrash-icon-mark.svg" alt="SmartTrash" className="w-7 h-9 drop-shadow" />
                        <div>
                            <div className="font-bold text-white leading-tight">SmartTrash Gov</div>
                            <div className="text-orange-200 text-[10px] uppercase tracking-widest">Petugas Lapangan</div>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="text-sm text-white/80 hidden sm:block">{user.name}</span>
                        <button
                            onClick={() => router.post('/logout')}
                            className="glass text-xs text-white hover:bg-white/25 px-3 py-1.5 rounded-lg transition-colors"
                        >
                            Keluar
                        </button>
                    </div>
                </nav>

                {/* Hero Content */}
                <div className="relative z-10 px-4 pb-10 pt-2">
                    <div className="max-w-2xl mx-auto">
                        <p className="text-orange-200 text-sm mb-1">{today}</p>
                        <h1 className="text-2xl font-bold text-white mb-4">
                            Siap bertugas, {user.name.split(' ')[0]}! 💪
                        </h1>

                        {/* Status bar rute */}
                        {rute_hari_ini ? (
                            <div className="glass rounded-2xl p-4">
                                <div className="flex items-center justify-between mb-3">
                                    <span className={`text-xs font-semibold px-3 py-1 rounded-full ${RUTE_STATUS_BADGE[rute_hari_ini.status]}`}>
                                        {rute_hari_ini.status === 'active' && <span className="inline-block w-1.5 h-1.5 rounded-full bg-orange-300 animate-pulse mr-1.5 align-middle" />}
                                        {RUTE_STATUS_LABEL[rute_hari_ini.status]}
                                    </span>
                                    <span className="text-white/70 text-xs">{tpsSelesai}/{tpsTotal} TPS selesai</span>
                                </div>
                                <div className="w-full bg-white/20 rounded-full h-2 mb-3">
                                    <div
                                        className="h-2 rounded-full bg-gradient-to-r from-orange-400 to-amber-300 transition-all"
                                        style={{ width: `${progressPct}%` }}
                                    />
                                </div>
                                <a
                                    href="/petugas/rute"
                                    className="block w-full text-center bg-orange-500 hover:bg-orange-400 text-white font-bold py-2.5 rounded-xl text-sm transition-colors shadow-lg shadow-orange-900/30"
                                >
                                    {rute_hari_ini.status === 'pending'   ? <><Truck className="w-4 h-4 mr-2 inline" />Mulai Rute Sekarang</> :
                                     rute_hari_ini.status === 'active'    ? <><Play className="w-4 h-4 mr-2 inline" />Lanjutkan Rute</> :
                                     rute_hari_ini.status === 'completed' ? <><CheckCircle2 className="w-4 h-4 mr-2 inline" />Rute Selesai — Lihat Detail</> :
                                     <><ClipboardList className="w-4 h-4 mr-2 inline" />Lihat Detail</>}
                                </a>
                            </div>
                        ) : (
                            <div className="glass rounded-2xl p-4 text-center">
                                <p className="text-white/70 text-sm mb-3">Belum ada rute untuk hari ini</p>
                                <a
                                    href="/petugas/rute"
                                    className="inline-block bg-orange-500 hover:bg-orange-400 text-white font-bold px-6 py-2.5 rounded-xl text-sm transition-colors"
                                >
                                    <Zap className="w-4 h-4 mr-2 inline" />Generate Rute Otomatis
                                </a>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* ── Body ── */}
            <div className="max-w-2xl mx-auto px-4 -mt-2 pb-10 space-y-4">
                {/* Alert TPS butuh angkut */}
                {tps_butuh_angkut > 0 && (
                    <div className="glass rounded-2xl p-4 flex items-start gap-3">
                        <AlertTriangle className="w-5 h-5 text-amber-300 flex-shrink-0 mt-0.5" />
                        <div>
                            <div className="font-semibold text-amber-200">
                                {tps_butuh_angkut} TPS membutuhkan pengangkutan
                            </div>
                            <div className="text-sm text-amber-300/80 mt-0.5">
                                Status penuh atau meluap — segera lakukan pengangkutan.
                            </div>
                        </div>
                    </div>
                )}

                {/* Info rute detail */}
                {rute_hari_ini && (
                    <div className="glass-light rounded-2xl overflow-hidden">
                        <div className="px-5 py-3 border-b border-white/30 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-orange-500" />
                            <span className="font-semibold text-gray-700 text-sm">Detail Rute Hari Ini</span>
                        </div>
                        <div className="grid grid-cols-3 divide-x divide-white/30">
                            {([
                                { label: 'Total TPS', value: tpsTotal,              chipBg: 'bg-emerald-500/15', Icon: Trash2,        iconClass: 'text-emerald-500' },
                                { label: 'Selesai',   value: tpsSelesai,            chipBg: 'bg-emerald-500/15', Icon: CheckCircle2,  iconClass: 'text-emerald-500' },
                                { label: 'Sisa',      value: tpsTotal - tpsSelesai, chipBg: 'bg-amber-500/15',   Icon: Clock,         iconClass: 'text-amber-500'   },
                            ] as { label: string; value: number; chipBg: string; Icon: LucideIcon; iconClass: string }[]).map(s => (
                                <div key={s.label} className="p-4 text-center">
                                    <div className={`w-10 h-10 rounded-xl ${s.chipBg} flex items-center justify-center mx-auto mb-2`}>
                                        <s.Icon className={`w-5 h-5 ${s.iconClass}`} />
                                    </div>
                                    <div className="text-2xl font-bold text-gray-800">{s.value}</div>
                                    <div className="text-xs text-gray-500">{s.label}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Quick menu */}
                <div className="grid grid-cols-2 gap-3">
                    <a
                        href="/petugas/rute"
                        className="group glass-light rounded-2xl p-5 hover:bg-white/90 hover:shadow-md transition-all relative overflow-hidden"
                    >
                        <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-orange-500 to-amber-400 rounded-t-2xl" />
                        <Map className="w-8 h-8 text-gray-600 mb-3" />
                        <span className="font-semibold text-gray-700 text-sm block">Rute & Peta</span>
                        <span className="text-xs text-gray-500">Checklist & navigasi TPS</span>
                        <span className="text-xs text-orange-500 font-medium block mt-2 group-hover:underline">Buka →</span>
                    </a>
                    <a
                        href="/petugas/riwayat"
                        className="group glass-light rounded-2xl p-5 hover:bg-white/90 hover:shadow-md transition-all relative overflow-hidden block"
                    >
                        <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-amber-500 to-yellow-400 rounded-t-2xl" />
                        <History className="w-8 h-8 text-gray-600 mb-3" />
                        <span className="font-semibold text-gray-700 text-sm block">Riwayat Rute</span>
                        <span className="text-xs text-gray-500">Rekap pengangkutan</span>
                        <span className="text-xs text-orange-500 font-medium block mt-2 group-hover:underline">Buka →</span>
                    </a>
                </div>
            </div>
        </div>
    );
}

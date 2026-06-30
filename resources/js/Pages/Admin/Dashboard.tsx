import { router } from '@inertiajs/react';
import { useState } from 'react';
import {
    Trash2, AlertTriangle, FileText, Clock, Users, HardHat,
    Settings2, ClipboardCheck, Map, BarChart3, Receipt, Trophy,
    type LucideIcon,
} from 'lucide-react';
import { PageProps } from '../../types/models';
import { usePrivateChannel, usePublicChannel } from '../../hooks/useBroadcast';
import { STATUS_CONFIG } from '../../lib/status-config';

// ── Types ─────────────────────────────────────────────────────────

interface Stats {
    total_tps: number; tps_penuh: number;
    laporan_hari_ini: number; laporan_pending: number;
    total_warga: number; total_petugas: number;
}
interface TpsStatusItem  { status: string; jumlah: number; persen: number; warna: string }
interface LaporanKatItem { kategori: string; jumlah: number; persen: number }
interface LaporanHarian  { tanggal: string; label: string; jumlah: number }
interface LeaderItem     { id: number; name: string; kelurahan: string|null; kecamatan: string|null; total_rute: number; rute_selesai: number; tps_collected: number }
interface RecentItem     { id: number; kategori: string; status: string; priority: number; created_at: string; reporter_name: string; kecamatan: string|null; tps_name: string|null }

interface Props extends PageProps {
    stats: Stats;
    chartTpsStatus: TpsStatusItem[];
    chartLaporanKat: LaporanKatItem[];
    chartLaporanHarian: LaporanHarian[];
    leaderboard: LeaderItem[];
    recentLaporan: RecentItem[];
}

// ── Helpers ───────────────────────────────────────────────────────

const STATUS_LABEL: Record<string, string> = { kosong: 'Kosong', normal: 'Normal', penuh: 'Penuh', overflow: 'Meluap', nonaktif: 'Nonaktif' };

const PRIORITY_COLOR = ['', 'text-gray-400', 'text-blue-500', 'text-orange-500', 'text-red-600'];

function tgl(iso: string) {
    return new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

// ── Donut Chart ───────────────────────────────────────────────────

function DonutChart({ data }: { data: TpsStatusItem[] }) {
    let cumul = 0;
    const segments = data.map(d => {
        const start = cumul;
        cumul += d.persen;
        return { ...d, start, end: cumul };
    });

    const gradient = segments.map(s => `${s.warna} ${s.start}% ${s.end}%`).join(', ');

    return (
        <div className="flex flex-col items-center gap-4">
            <div
                className="w-36 h-36 rounded-full relative"
                style={{ background: `conic-gradient(${gradient || '#e5e7eb 0% 100%'})` }}
            >
                <div className="absolute inset-4 bg-white/70 backdrop-blur-sm rounded-full flex flex-col items-center justify-center">
                    <span className="text-2xl font-bold text-gray-700">
                        {data.reduce((a, d) => a + d.jumlah, 0)}
                    </span>
                    <span className="text-xs text-gray-400">TPS</span>
                </div>
            </div>
            <div className="w-full space-y-1.5">
                {data.map(d => (
                    <div key={d.status} className="flex items-center gap-2 text-xs">
                        <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: d.warna }} />
                        <span className="text-gray-600 flex-1">{STATUS_LABEL[d.status] ?? d.status}</span>
                        <span className="font-semibold text-gray-700">{d.jumlah}</span>
                        <span className="text-gray-400">{d.persen}%</span>
                    </div>
                ))}
                {data.length === 0 && <p className="text-xs text-gray-400 text-center">Tidak ada data</p>}
            </div>
        </div>
    );
}

// ── Bar Chart ─────────────────────────────────────────────────────

function BarChart({ data }: { data: LaporanKatItem[] }) {
    if (data.length === 0) return <p className="text-xs text-gray-400 py-4 text-center">Belum ada laporan 30 hari terakhir</p>;
    return (
        <div className="space-y-2.5">
            {data.map(d => (
                <div key={d.kategori}>
                    <div className="flex justify-between text-xs text-gray-600 mb-1">
                        <span>{d.kategori}</span>
                        <span className="font-semibold">{d.jumlah}</span>
                    </div>
                    <div className="w-full bg-gray-100/80 rounded-full h-2">
                        <div
                            className="h-2 rounded-full bg-green-500 transition-all"
                            style={{ width: `${d.persen}%` }}
                        />
                    </div>
                </div>
            ))}
        </div>
    );
}

// ── Sparkline ─────────────────────────────────────────────────────

function Sparkline({ data }: { data: LaporanHarian[] }) {
    if (data.length === 0) return <p className="text-xs text-gray-400 py-4 text-center">Belum ada data 7 hari terakhir</p>;
    const max = Math.max(...data.map(d => d.jumlah), 1);
    return (
        <div className="flex items-end gap-1.5 h-20">
            {data.map(d => (
                <div key={d.tanggal} className="flex-1 flex flex-col items-center gap-1">
                    <span className="text-xs font-semibold text-gray-600">{d.jumlah}</span>
                    <div
                        className="w-full rounded-t-lg bg-green-500"
                        style={{ height: `${Math.max((d.jumlah / max) * 48, 4)}px` }}
                    />
                    <span className="text-[10px] text-gray-400 leading-none">{d.label.split(' ')[0]}</span>
                </div>
            ))}
        </div>
    );
}

// ── Main ──────────────────────────────────────────────────────────

interface LiveLaporan {
    id: number; kategori: string; kategori_label: string; priority: number;
    reporter_name: string; kecamatan: string | null; created_at: string; status: string;
}
interface LiveTps { id: number; name: string; status: string; volume_saat_ini: number | null; kapasitas_m3: number | null }

export default function AdminDashboard({ auth, stats, chartTpsStatus, chartLaporanKat, chartLaporanHarian, leaderboard, recentLaporan }: Props) {
    const [liveNotif, setLiveNotif]     = useState<LiveLaporan[]>([]);
    const [liveTpsCount, setLiveTps]    = useState(stats.tps_penuh);
    const [liveLaporanCount, setCount]  = useState(stats.laporan_hari_ini);
    const [livePending, setLivePending] = useState(stats.laporan_pending);

    usePrivateChannel('admin', 'LaporanDibuat', (data) => {
        const item = data as LiveLaporan;
        setLiveNotif(prev => [item, ...prev].slice(0, 5));
        setCount(c => c + 1);
        setLivePending(c => c + 1);
    });

    usePublicChannel('tps-status', 'TpsStatusUpdated', (data) => {
        const tps = data as LiveTps;
        setLiveTps(prev => {
            router.reload({ only: ['stats', 'chartTpsStatus'] });
            return prev;
        });
    });

    const statCards: { label: string; value: number; chipBg: string; Icon: LucideIcon; iconClass: string }[] = [
        { label: 'TPS Aktif',        value: stats.total_tps,     chipBg: 'bg-emerald-500/15', Icon: Trash2,        iconClass: 'text-emerald-400' },
        { label: 'TPS Butuh Angkut', value: liveTpsCount,        chipBg: 'bg-amber-500/15',   Icon: AlertTriangle, iconClass: 'text-amber-400'   },
        { label: 'Laporan Hari Ini', value: liveLaporanCount,    chipBg: 'bg-blue-500/15',    Icon: FileText,      iconClass: 'text-blue-400'    },
        { label: 'Laporan Pending',  value: livePending,         chipBg: 'bg-amber-500/15',   Icon: Clock,         iconClass: 'text-amber-400'   },
        { label: 'Total Warga',      value: stats.total_warga,   chipBg: 'bg-blue-500/15',    Icon: Users,         iconClass: 'text-blue-400'    },
        { label: 'Total Petugas',    value: stats.total_petugas, chipBg: 'bg-blue-500/15',    Icon: HardHat,       iconClass: 'text-blue-400'    },
    ];

    return (
        <div
            className="min-h-screen"
            style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 40%, #0f172a 100%)' }}
        >
            {/* ── Hero Header ── */}
            <div
                className="relative overflow-hidden"
                style={{
                    backgroundImage: 'url(/images/hero-admin.jpg)',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center center',
                    minHeight: '260px',
                }}
            >
                <div className="absolute inset-0 bg-gradient-to-b from-slate-900/88 via-slate-800/78 to-transparent" />
                <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-amber-400/60 to-transparent" />

                <nav className="relative z-10 flex justify-between items-center px-4 py-4 sticky top-0">
                    <div className="flex items-center gap-2.5">
                        <img src="/images/smarttrash-icon-mark.svg" alt="SmartTrash" className="w-7 h-9 drop-shadow" />
                        <div>
                            <div className="font-bold text-white leading-tight">SmartTrash Gov</div>
                            <div className="text-amber-300/80 text-[10px] uppercase tracking-widest">Dinas Lingkungan Hidup</div>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="text-sm text-white/70 hidden sm:block">{auth.user.name}</span>
                        <button
                            onClick={() => router.post('/logout')}
                            className="glass text-xs text-white hover:bg-white/20 px-3 py-1.5 rounded-lg transition-colors"
                        >
                            Keluar
                        </button>
                    </div>
                </nav>

                <div className="relative z-10 px-4 pb-10 pt-2">
                    <div className="max-w-6xl mx-auto">
                        <div className="flex items-end justify-between flex-wrap gap-4">
                            <div>
                                <p className="text-amber-300/70 text-xs uppercase tracking-widest mb-1">
                                    {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                                </p>
                                <h1 className="text-2xl font-bold text-white">Selamat datang, Admin 👋</h1>
                                <p className="text-slate-300 text-sm mt-1">Pantau & kelola sampah kota Surabaya secara real-time</p>
                            </div>
                            <div className="glass flex items-center gap-2 px-3 py-2 rounded-xl">
                                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                                <span className="text-xs text-white/80 font-medium">Live Monitoring</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-4 -mt-2 pb-6 space-y-6">
                {/* Stat Cards */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                    {statCards.map(c => (
                        <div key={c.label} className="glass rounded-xl p-4 text-center">
                            <div className={`w-10 h-10 rounded-xl ${c.chipBg} flex items-center justify-center mx-auto mb-2`}>
                                <c.Icon className={`w-5 h-5 ${c.iconClass}`} />
                            </div>
                            <div className="text-2xl font-bold text-white">{c.value}</div>
                            <div className="text-white/50 text-xs mt-0.5">{c.label}</div>
                        </div>
                    ))}
                </div>

                {/* Live Notifikasi */}
                {liveNotif.length > 0 && (
                    <div className="glass rounded-2xl p-4">
                        <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
                                <span className="font-semibold text-blue-200 text-sm">Laporan Masuk (Live)</span>
                            </div>
                            <button
                                onClick={() => setLiveNotif([])}
                                className="text-xs text-blue-400 hover:text-blue-200"
                            >
                                Bersihkan
                            </button>
                        </div>
                        <div className="space-y-2">
                            {liveNotif.map((n, i) => (
                                <div key={`${n.id}-${i}`} className="flex items-center gap-3 glass-light rounded-xl px-3 py-2">
                                    <span className={`text-xs font-bold ${PRIORITY_COLOR[n.priority]}`}>▲</span>
                                    <div className="flex-1 min-w-0">
                                        <span className="text-sm font-medium text-gray-800">{n.kategori_label}</span>
                                        <span className="text-xs text-gray-400 ml-2">{n.reporter_name} · {n.kecamatan}</span>
                                    </div>
                                    <a href="/admin/laporan" className="text-xs text-blue-600 hover:underline flex-shrink-0">Tinjau →</a>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Charts Row */}
                <div className="grid md:grid-cols-3 gap-4">
                    <div className="glass-light rounded-2xl p-5">
                        <h3 className="font-semibold text-gray-700 text-sm mb-4">Status TPS</h3>
                        <DonutChart data={chartTpsStatus} />
                    </div>

                    <div className="glass-light rounded-2xl p-5">
                        <h3 className="font-semibold text-gray-700 text-sm mb-4">Laporan per Kategori <span className="text-gray-400 font-normal">(30 hari)</span></h3>
                        <BarChart data={chartLaporanKat} />
                    </div>

                    <div className="glass-light rounded-2xl p-5">
                        <h3 className="font-semibold text-gray-700 text-sm mb-4">Laporan 7 Hari Terakhir</h3>
                        <Sparkline data={chartLaporanHarian} />
                    </div>
                </div>

                {/* Bottom Row: Leaderboard + Recent */}
                <div className="grid md:grid-cols-2 gap-4">
                    <div className="glass-light rounded-2xl p-5">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-semibold text-gray-700 text-sm flex items-center gap-2">
                                <Trophy className="w-4 h-4 text-amber-500" />
                                Leaderboard Petugas
                            </h3>
                        </div>
                        {leaderboard.length === 0 ? (
                            <p className="text-sm text-gray-400 text-center py-4">Belum ada data petugas</p>
                        ) : (
                            <div className="space-y-2">
                                {leaderboard.map((p, i) => (
                                    <div key={p.id} className={`flex items-center gap-3 p-3 rounded-xl ${i === 0 ? 'bg-yellow-50/80 border border-yellow-200/60' : 'bg-gray-50/60'}`}>
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${
                                            i === 0 ? 'bg-yellow-400 text-white' :
                                            i === 1 ? 'bg-gray-400 text-white' :
                                            i === 2 ? 'bg-amber-600 text-white' : 'bg-gray-200 text-gray-600'
                                        }`}>
                                            {i + 1}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="font-semibold text-gray-800 text-sm truncate">{p.name}</div>
                                            <div className="text-xs text-gray-400 truncate">{p.kelurahan}</div>
                                        </div>
                                        <div className="text-right flex-shrink-0">
                                            <div className="text-sm font-bold text-gray-700">{p.tps_collected} TPS</div>
                                            <div className="text-xs text-gray-400">{p.rute_selesai} rute</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="glass-light rounded-2xl p-5">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-semibold text-gray-700 text-sm flex items-center gap-2">
                                <FileText className="w-4 h-4 text-blue-500" />
                                Laporan Terbaru
                            </h3>
                            <a href="/admin/laporan" className="text-xs text-green-600 hover:text-green-700">Lihat semua →</a>
                        </div>
                        {recentLaporan.length === 0 ? (
                            <p className="text-sm text-gray-400 text-center py-4">Belum ada laporan</p>
                        ) : (
                            <div className="space-y-2 overflow-y-auto max-h-64">
                                {recentLaporan.map(r => {
                                    const cfg = STATUS_CONFIG[r.status] ?? STATUS_CONFIG['submitted'];
                                    return (
                                        <div key={r.id} className="flex items-start gap-2 p-2.5 rounded-lg hover:bg-white/50 transition-colors">
                                            <span className={`text-xs font-bold mt-0.5 ${PRIORITY_COLOR[r.priority]}`}>▲</span>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <span className="text-sm font-medium text-gray-800">{r.kategori}</span>
                                                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${cfg.badge}`}>
                                                        <cfg.Icon className={`w-3.5 h-3.5 ${cfg.iconClass} ${cfg.spin ? 'animate-spin' : ''}`} />
                                                        {cfg.label}
                                                    </span>
                                                </div>
                                                <div className="text-xs text-gray-400 truncate">
                                                    {r.reporter_name} · {r.kecamatan} · {tgl(r.created_at)}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>

                {/* Quick Nav */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {([
                        { href: '/admin/tps',       Icon: Settings2,      label: 'Kelola TPS',    sub: 'Update status & volume'   },
                        { href: '/admin/laporan',   Icon: ClipboardCheck, label: 'Semua Laporan', sub: 'Verifikasi & selesaikan'  },
                        { href: '/admin/peta',      Icon: Map,            label: 'Peta TPS',      sub: 'Sebaran TPS & laporan'    },
                        { href: '/admin/analytics', Icon: BarChart3,      label: 'Analytics',     sub: 'Statistik & performa'     },
                        { href: '/admin/billing',   Icon: Receipt,        label: 'Tagihan',       sub: 'Invoice & pembayaran'     },
                    ] as { href: string; Icon: LucideIcon; label: string; sub: string }[]).map(m => (
                        <a key={m.label} href={m.href} className="glass-light rounded-xl p-4 hover:bg-white/90 hover:shadow-md hover:border-green-200 transition-all">
                            <m.Icon className="w-8 h-8 text-gray-600 mb-2" />
                            <div className="font-semibold text-gray-700 text-sm">{m.label}</div>
                            <div className="text-xs text-gray-400 mt-0.5">{m.sub}</div>
                        </a>
                    ))}
                </div>
            </div>
        </div>
    );
}

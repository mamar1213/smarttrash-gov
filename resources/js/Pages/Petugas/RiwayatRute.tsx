import { Link } from '@inertiajs/react';
import { PageProps } from '../../types/models';

// ── Types ─────────────────────────────────────────────────────────

interface RiwayatItem {
    id: number;
    tanggal: string;
    status: 'pending' | 'active' | 'completed' | 'cancelled';
    engine_used: string;
    total_tps: number;
    tps_selesai: number;
    tps_kendala: number;
    jarak_km: number | null;
    durasi_aktual: string | null;
    started_at: string | null;
    completed_at: string | null;
}

interface Ringkasan {
    total_rute: number;
    total_tps_selesai: number;
    total_rute_selesai: number;
}

interface Props extends PageProps {
    riwayat: RiwayatItem[];
    ringkasan: Ringkasan;
}

// ── Helpers ───────────────────────────────────────────────────────

const STATUS_BADGE: Record<string, { label: string; cls: string }> = {
    completed: { label: 'Selesai',    cls: 'bg-green-100 text-green-700' },
    active:    { label: 'Aktif',      cls: 'bg-blue-100 text-blue-700' },
    pending:   { label: 'Menunggu',   cls: 'bg-yellow-100 text-yellow-700' },
    cancelled: { label: 'Dibatalkan', cls: 'bg-red-100 text-red-700' },
};

function formatTanggal(dateStr: string): string {
    const d = new Date(dateStr);
    return d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

function formatJam(isoStr: string | null): string {
    if (!isoStr) return '-';
    return new Date(isoStr).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}

function EngineChip({ engine }: { engine: string }) {
    const map: Record<string, string> = {
        osrm:             'OSRM',
        ors:              'ORS',
        nearest_neighbor: 'Manual',
    };
    return (
        <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-500 font-mono">
            {map[engine] ?? engine}
        </span>
    );
}

// ── Page ─────────────────────────────────────────────────────────

export default function RiwayatRute({ riwayat, ringkasan }: Props) {
    const bulanLabel = new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });

    return (
        <div className="min-h-screen bg-gradient-to-br from-orange-900 via-amber-800 to-orange-700">
            {/* Header */}
            <div className="px-4 pt-12 pb-4">
                <div className="flex items-center gap-3 mb-1">
                    <Link
                        href="/petugas"
                        className="text-orange-200 hover:text-white transition-colors text-sm"
                    >
                        ← Dashboard
                    </Link>
                </div>
                <h1 className="text-2xl font-bold text-white">Riwayat Rute</h1>
                <p className="text-orange-200 text-sm mt-0.5">Rekap pengangkutan 30 hari terakhir</p>
            </div>

            {/* Ringkasan bulan ini */}
            <div className="px-4 mb-4">
                <div className="bg-white/10 backdrop-blur rounded-2xl p-4">
                    <p className="text-orange-200 text-xs font-medium mb-3 uppercase tracking-wide">{bulanLabel}</p>
                    <div className="grid grid-cols-3 gap-3 text-center">
                        <div>
                            <div className="text-2xl font-bold text-white">{ringkasan.total_rute}</div>
                            <div className="text-orange-200 text-xs mt-0.5">Total Rute</div>
                        </div>
                        <div>
                            <div className="text-2xl font-bold text-white">{ringkasan.total_rute_selesai}</div>
                            <div className="text-orange-200 text-xs mt-0.5">Rute Selesai</div>
                        </div>
                        <div>
                            <div className="text-2xl font-bold text-white">{ringkasan.total_tps_selesai}</div>
                            <div className="text-orange-200 text-xs mt-0.5">TPS Diangkut</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Daftar riwayat */}
            <div className="px-4 pb-8">
                {riwayat.length === 0 ? (
                    <div className="bg-white/10 backdrop-blur rounded-2xl p-8 text-center">
                        <span className="text-5xl block mb-3">📋</span>
                        <p className="text-white font-medium">Belum ada riwayat rute</p>
                        <p className="text-orange-200 text-sm mt-1">
                            Rute akan muncul setelah kamu menyelesaikan pengangkutan pertama.
                        </p>
                        <Link
                            href="/petugas/rute"
                            className="inline-block mt-4 px-4 py-2 bg-orange-500 hover:bg-orange-400 text-white text-sm font-medium rounded-xl transition-colors"
                        >
                            Buka Rute Hari Ini →
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {riwayat.map((item) => {
                            const badge = STATUS_BADGE[item.status] ?? STATUS_BADGE.pending;
                            const selesaiPct = item.total_tps > 0
                                ? Math.round((item.tps_selesai / item.total_tps) * 100)
                                : 0;

                            return (
                                <div
                                    key={item.id}
                                    className="bg-white rounded-2xl p-4 shadow-sm"
                                >
                                    {/* Baris atas: tanggal + status */}
                                    <div className="flex items-start justify-between gap-2 mb-3">
                                        <div>
                                            <p className="font-semibold text-gray-800 text-sm leading-tight">
                                                {formatTanggal(item.tanggal)}
                                            </p>
                                            <div className="flex items-center gap-1.5 mt-1">
                                                <EngineChip engine={item.engine_used} />
                                                {item.started_at && (
                                                    <span className="text-xs text-gray-400">
                                                        {formatJam(item.started_at)}
                                                        {item.completed_at && ` – ${formatJam(item.completed_at)}`}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        <span className={`text-xs font-medium px-2.5 py-1 rounded-full whitespace-nowrap ${badge.cls}`}>
                                            {badge.label}
                                        </span>
                                    </div>

                                    {/* Progress bar */}
                                    <div className="mb-3">
                                        <div className="flex justify-between text-xs text-gray-500 mb-1">
                                            <span>{item.tps_selesai} dari {item.total_tps} TPS selesai</span>
                                            <span>{selesaiPct}%</span>
                                        </div>
                                        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-green-500 rounded-full transition-all"
                                                style={{ width: `${selesaiPct}%` }}
                                            />
                                        </div>
                                    </div>

                                    {/* Stats bawah */}
                                    <div className="grid grid-cols-3 gap-2 text-center border-t border-gray-100 pt-3">
                                        <div>
                                            <div className="text-sm font-semibold text-gray-700">
                                                {item.jarak_km !== null ? `${item.jarak_km} km` : '-'}
                                            </div>
                                            <div className="text-[11px] text-gray-400">Jarak</div>
                                        </div>
                                        <div>
                                            <div className="text-sm font-semibold text-gray-700">
                                                {item.durasi_aktual ?? '-'}
                                            </div>
                                            <div className="text-[11px] text-gray-400">Durasi</div>
                                        </div>
                                        <div>
                                            <div className="text-sm font-semibold text-red-500">
                                                {item.tps_kendala > 0 ? item.tps_kendala : '-'}
                                            </div>
                                            <div className="text-[11px] text-gray-400">Kendala</div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}

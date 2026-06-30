import { lazy, Suspense, useState } from 'react';
import { router } from '@inertiajs/react';
import {
    Check, AlertTriangle, Truck, Map, Flag, CheckCheck,
} from 'lucide-react';
import { PageProps } from '../../types/models';
import type { RouteStop } from '../../components/maps/RouteMap';

const RouteMap = lazy(() => import('../../components/maps/RouteMap'));

// ── Types ─────────────────────────────────────────────────────────

interface Rute {
    id: number;
    status: 'pending' | 'active' | 'completed' | 'cancelled';
    tanggal: string;
    estimasi_durasi_format: string;
    jarak_format: string;
    engine_used: string | null;
    started_at: string | null;
    completed_at: string | null;
}

interface Props extends PageProps {
    rute: Rute | null;
    tpsSequence: RouteStop[];
    totalTps: number;
    selesaiCount: number;
    kendalaCount: number;
    tpsButuhAngkut: number;
    flash?: { success?: string; error?: string };
}

// ── Status config ─────────────────────────────────────────────────

const RUTE_STATUS: Record<string, { label: string; badge: string; dot: string }> = {
    pending:   { label: 'Belum Dimulai', badge: 'bg-gray-100 text-gray-600',   dot: 'bg-gray-400' },
    active:    { label: 'Sedang Berjalan', badge: 'bg-orange-100 text-orange-700', dot: 'bg-orange-500 animate-pulse' },
    completed: { label: 'Selesai',       badge: 'bg-green-100 text-green-700', dot: 'bg-green-500' },
    cancelled: { label: 'Dibatalkan',    badge: 'bg-red-100 text-red-700',     dot: 'bg-red-500' },
};

// ── Component ─────────────────────────────────────────────────────

export default function Rute({ auth, rute, tpsSequence, totalTps, selesaiCount, kendalaCount, tpsButuhAngkut, flash }: Props) {
    const [showKendalaModal, setShowKendalaModal] = useState<number | null>(null);
    const [catatanKendala, setCatatanKendala]     = useState('');
    const [loadingAction, setLoadingAction]       = useState<string | null>(null);

    const statusCfg = rute ? (RUTE_STATUS[rute.status] ?? RUTE_STATUS.pending) : null;
    const nextStop  = tpsSequence.find(s => s.status === 'pending');
    const progress  = totalTps > 0 ? Math.round((selesaiCount / totalTps) * 100) : 0;

    function act(action: () => void, key: string) {
        setLoadingAction(key);
        action();
        setTimeout(() => setLoadingAction(null), 2000);
    }

    function handleMulai() {
        act(() => router.post('/petugas/rute/mulai', {}, { preserveScroll: true }), 'mulai');
    }

    function handleTpsSelesai(tpsId: number) {
        act(() => router.post('/petugas/rute/tps-selesai', { tps_id: tpsId }, { preserveScroll: true }), `tps-${tpsId}`);
    }

    function handleKendala() {
        if (!showKendalaModal || !catatanKendala.trim()) return;
        act(() => {
            router.post('/petugas/rute/kendala', {
                tps_id:  showKendalaModal,
                catatan: catatanKendala,
            }, { preserveScroll: true });
            setShowKendalaModal(null);
            setCatatanKendala('');
        }, `kendala-${showKendalaModal}`);
    }

    function handleSelesai() {
        if (!confirm('Tandai seluruh rute sebagai selesai?')) return;
        act(() => router.post('/petugas/rute/selesai', {}, { preserveScroll: true }), 'selesai');
    }

    return (
        <div className="h-screen flex flex-col text-white overflow-hidden" style={{ background: 'linear-gradient(135deg, #0c1445 0%, #1e3a5f 50%, #0c1445 100%)' }}>
            {/* Navbar */}
            <nav className="glass-dark px-4 py-3 flex items-center justify-between flex-shrink-0">
                <div className="flex items-center gap-3">
                    <img src="/images/smarttrash-icon-mark.svg" alt="SmartTrash" className="w-5 h-7 flex-shrink-0" />
                    <a href="/petugas" className="text-blue-300 hover:text-white text-sm">← Dashboard</a>
                    <span className="text-blue-500">|</span>
                    <span className="font-semibold text-sm">Rute Pengangkutan</span>
                    {rute && (
                        <span className="text-xs text-blue-300">
                            {new Date(rute.tanggal).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })}
                        </span>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-xs text-blue-300 hidden sm:block">{auth.user.name}</span>
                    <button
                        onClick={() => router.post('/logout')}
                        className="text-xs bg-white/10 hover:bg-white/20 px-2 py-1 rounded"
                    >
                        Keluar
                    </button>
                </div>
            </nav>

            {/* Flash */}
            {flash?.success && (
                <div className="bg-green-700 px-4 py-2 text-sm text-center text-green-100 flex-shrink-0">
                    {flash.success}
                </div>
            )}
            {flash?.error && (
                <div className="bg-red-700 px-4 py-2 text-sm text-center text-red-100 flex-shrink-0">
                    {flash.error}
                </div>
            )}

            {/* ── Tidak ada rute ─────────────────────────────────── */}
            {!rute && (
                <div className="flex-1 flex items-center justify-center p-8">
                    <div className="text-center max-w-sm">
                        <Truck className="w-16 h-16 mx-auto mb-4 text-white/30" />
                        <h2 className="text-xl font-bold mb-2">Tidak Ada Rute Hari Ini</h2>
                        <p className="text-gray-400 text-sm mb-2">
                            Saat ini ada <strong className="text-orange-400">{tpsButuhAngkut} TPS</strong> yang membutuhkan pengangkutan.
                        </p>
                        <p className="text-gray-500 text-xs mb-6">
                            Generate rute otomatis berdasarkan TPS dengan status penuh/meluap.
                        </p>
                        <button
                            onClick={() => router.post('/petugas/rute/generate')}
                            className="bg-orange-500 hover:bg-orange-600 text-white font-bold px-6 py-3 rounded-xl transition-colors"
                        >
                            <Map className="w-4 h-4 inline mr-1.5" />Generate Rute Hari Ini
                        </button>
                    </div>
                </div>
            )}

            {/* ── Ada rute ───────────────────────────────────────── */}
            {rute && (
                <div className="flex-1 flex overflow-hidden">

                    {/* Sidebar checklist */}
                    <div className="w-72 glass-dark flex flex-col overflow-hidden flex-shrink-0 hidden md:flex">

                        {/* Route status header */}
                        <div className="p-4 border-b border-white/10">
                            <div className="flex items-center gap-2 mb-3">
                                <span className={`w-2.5 h-2.5 rounded-full ${statusCfg?.dot}`} />
                                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${statusCfg?.badge}`}>
                                    {statusCfg?.label}
                                </span>
                            </div>

                            {/* Progress bar */}
                            <div className="mb-2">
                                <div className="flex justify-between text-xs text-gray-400 mb-1">
                                    <span>{selesaiCount}/{totalTps} TPS selesai</span>
                                    <span>{progress}%</span>
                                </div>
                                <div className="w-full bg-gray-700 rounded-full h-2">
                                    <div
                                        className="h-2 rounded-full bg-green-500 transition-all duration-500"
                                        style={{ width: `${progress}%` }}
                                    />
                                </div>
                            </div>

                            {/* Stats row */}
                            <div className="flex gap-3 text-xs mt-2">
                                <span className="text-green-400 flex items-center gap-1"><Check className="w-3 h-3" /> {selesaiCount} selesai</span>
                                {kendalaCount > 0 && <span className="text-red-400 flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> {kendalaCount} kendala</span>}
                                <span className="text-gray-400">{rute.estimasi_durasi_format}</span>
                            </div>
                        </div>

                        {/* TPS checklist */}
                        <div className="flex-1 overflow-y-auto divide-y divide-white/10">
                            {tpsSequence.map((stop, idx) => {
                                const isNext    = stop.status === 'pending' && tpsSequence.slice(0, idx).every(s => s.status !== 'pending');
                                const isSelesai = stop.status === 'selesai';
                                const isKendala = stop.status === 'kendala';

                                return (
                                    <div
                                        key={stop.tps_id}
                                        className={`p-3 ${isNext ? 'bg-orange-900/30' : ''}`}
                                    >
                                        <div className="flex items-start gap-2.5">
                                            {/* Status icon */}
                                            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5 ${
                                                isSelesai ? 'bg-green-600 text-white' :
                                                isKendala ? 'bg-red-600 text-white' :
                                                isNext    ? 'bg-orange-500 text-white' :
                                                'bg-gray-600 text-gray-300'
                                            }`}>
                                                {isSelesai ? <Check className="w-3.5 h-3.5" /> : isKendala ? <AlertTriangle className="w-3.5 h-3.5" /> : stop.order}
                                            </div>

                                            <div className="flex-1 min-w-0">
                                                <div className={`text-sm font-medium truncate ${
                                                    isSelesai ? 'text-green-400 line-through' :
                                                    isKendala ? 'text-red-400' :
                                                    isNext    ? 'text-orange-300' :
                                                    'text-gray-300'
                                                }`}>
                                                    {stop.tps?.name ?? `TPS #${stop.tps_id}`}
                                                </div>
                                                <div className="text-xs text-gray-500 truncate">
                                                    {stop.tps?.kelurahan}, {stop.tps?.kecamatan}
                                                </div>
                                                {isNext && (
                                                    <div className="text-xs text-orange-400 font-medium mt-0.5">▶ Tujuan Berikutnya</div>
                                                )}
                                                {stop.catatan && (
                                                    <div className="text-xs text-red-400 mt-0.5 truncate">{stop.catatan}</div>
                                                )}
                                                {stop.tiba_at && (
                                                    <div className="text-xs text-gray-500">
                                                        {new Date(stop.tiba_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                                                    </div>
                                                )}

                                                {/* Action buttons (only active + pending) */}
                                                {rute.status === 'active' && stop.status === 'pending' && (
                                                    <div className="flex gap-1.5 mt-2">
                                                        <button
                                                            onClick={() => handleTpsSelesai(stop.tps_id)}
                                                            disabled={loadingAction === `tps-${stop.tps_id}`}
                                                            className="flex-1 inline-flex items-center justify-center gap-1 bg-green-700 hover:bg-green-600 text-white text-xs py-1 px-2 rounded-lg disabled:opacity-50 transition-colors"
                                                        >
                                                            <Check className="w-3.5 h-3.5" /> Selesai
                                                        </button>
                                                        <button
                                                            onClick={() => setShowKendalaModal(stop.tps_id)}
                                                            className="bg-red-800 hover:bg-red-700 text-white text-xs py-1 px-2 rounded-lg transition-colors"
                                                        >
                                                            <AlertTriangle className="w-3.5 h-3.5" />
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Action buttons bottom */}
                        <div className="p-3 border-t border-white/10 space-y-2">
                            {rute.status === 'pending' && (
                                <button
                                    onClick={handleMulai}
                                    disabled={loadingAction === 'mulai'}
                                    className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-2.5 rounded-xl text-sm disabled:opacity-50 transition-colors"
                                >
                                    <Truck className="w-4 h-4 inline mr-1.5" />Mulai Rute
                                </button>
                            )}

                            {rute.status === 'active' && (
                                <button
                                    onClick={handleSelesai}
                                    disabled={loadingAction === 'selesai'}
                                    className="w-full inline-flex items-center justify-center gap-1.5 bg-green-600 hover:bg-green-700 text-white font-bold py-2.5 rounded-xl text-sm disabled:opacity-50 transition-colors"
                                >
                                    <Flag className="w-4 h-4" />Selesai Semua
                                </button>
                            )}

                            {rute.status === 'completed' && (
                                <div className="text-center text-green-400 text-sm font-medium py-2 flex items-center justify-center gap-1.5">
                                    <CheckCheck className="w-4 h-4" /> Rute selesai! Terima kasih.
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Map area */}
                    <div className="flex-1 relative">
                        <Suspense fallback={
                            <div className="w-full h-full flex items-center justify-center bg-gray-900 text-gray-400">
                                Memuat peta rute...
                            </div>
                        }>
                            <RouteMap stops={tpsSequence} routeStatus={rute.status} />
                        </Suspense>

                        {/* Mobile action overlay */}
                        <div className="md:hidden absolute bottom-4 left-4 right-4 z-[1000]">
                            {rute.status === 'pending' && (
                                <button
                                    onClick={handleMulai}
                                    className="w-full bg-orange-500 text-white font-bold py-3 rounded-xl text-sm shadow-lg"
                                >
                                    <Truck className="w-4 h-4 inline mr-1.5" />Mulai Rute — {totalTps} TPS
                                </button>
                            )}
                            {rute.status === 'active' && nextStop && (
                                <div className="glass-dark rounded-xl p-3 mb-2">
                                    <div className="text-xs text-orange-400 font-medium mb-1">▶ Tujuan Berikutnya</div>
                                    <div className="font-semibold">{nextStop.tps?.name}</div>
                                    <div className="text-xs text-gray-400">{nextStop.tps?.address}</div>
                                    <div className="flex gap-2 mt-2">
                                        <button
                                            onClick={() => handleTpsSelesai(nextStop.tps_id)}
                                            className="flex-1 inline-flex items-center justify-center gap-1 bg-green-600 text-white text-xs py-2 rounded-lg font-medium"
                                        >
                                            <Check className="w-3.5 h-3.5" /> TPS Selesai
                                        </button>
                                        <button
                                            onClick={() => setShowKendalaModal(nextStop.tps_id)}
                                            className="inline-flex items-center gap-1 bg-red-700 text-white text-xs py-2 px-3 rounded-lg"
                                        >
                                            <AlertTriangle className="w-3.5 h-3.5" /> Kendala
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Legend */}
                        <div className="absolute top-3 left-3 glass-dark rounded-xl p-3 text-xs z-[1000] space-y-1.5">
                            {[
                                ['bg-orange-500', 'Tujuan Berikutnya'],
                                ['bg-green-600',  'Selesai'],
                                ['bg-red-600',    'Kendala'],
                                ['bg-gray-600',   'Menunggu'],
                            ].map(([dot, label]) => (
                                <div key={label} className="flex items-center gap-2 text-gray-300">
                                    <span className={`w-3 h-3 rounded-full ${dot}`} />
                                    {label}
                                </div>
                            ))}
                        </div>

                        {/* Progress overlay */}
                        <div className="absolute top-3 right-3 glass-dark rounded-xl px-3 py-2 text-xs z-[1000] text-center">
                            <div className="text-2xl font-bold text-white">{progress}%</div>
                            <div className="text-gray-400">{selesaiCount}/{totalTps} TPS</div>
                        </div>
                    </div>
                </div>
            )}

            {/* ── Modal Kendala ────────────────────────────────── */}
            {showKendalaModal !== null && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="glass-modal rounded-2xl w-full max-w-sm p-5">
                        <h3 className="font-bold text-lg mb-1 flex items-center gap-2"><AlertTriangle className="w-5 h-5 text-amber-400" /> Laporkan Kendala</h3>
                        <p className="text-gray-400 text-sm mb-4">
                            TPS #{tpsSequence.find(s => s.tps_id === showKendalaModal)?.tps?.name}
                        </p>
                        <textarea
                            value={catatanKendala}
                            onChange={e => setCatatanKendala(e.target.value)}
                            placeholder="Jelaskan kendala (contoh: jalan sempit, akses ditutup, truk tidak bisa masuk...)"
                            rows={4}
                            className="glass-input w-full rounded-xl px-3 py-2.5 text-sm text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-red-400 resize-none"
                            autoFocus
                        />
                        <div className="flex gap-2 mt-4">
                            <button
                                onClick={() => { setShowKendalaModal(null); setCatatanKendala(''); }}
                                className="flex-1 py-2.5 rounded-xl glass text-white/80 text-sm hover:bg-white/20 transition-colors"
                            >
                                Batal
                            </button>
                            <button
                                onClick={handleKendala}
                                disabled={!catatanKendala.trim()}
                                className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold disabled:opacity-50 transition-colors"
                            >
                                Kirim Kendala
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

import { lazy, Suspense, useState } from 'react';
import { PageProps } from '../../types/models';

const AdminPetaMap = lazy(() => import('../../components/maps/AdminPetaMap'));

interface TpsPoint {
    id: number; name: string; code: string; address: string | null;
    kelurahan: string | null; kecamatan: string | null; status: string;
    kapasitas_m3: number | null; volume_saat_ini: number | null;
    is_active: boolean; lat: number | null; lng: number | null;
}
interface LaporanPoint {
    id: number; kategori: string; status: string; priority: number;
    created_at: string; lat: number; lng: number; reporter_name: string;
}
interface Props extends PageProps { tpsPoints: TpsPoint[]; laporanPoints: LaporanPoint[] }

const STATUS_CFG: Record<string, { label: string; color: string; dot: string }> = {
    kosong:   { label: 'Kosong',   color: '#16a34a', dot: 'bg-green-500' },
    normal:   { label: 'Normal',   color: '#2563eb', dot: 'bg-blue-500' },
    penuh:    { label: 'Penuh',    color: '#ea580c', dot: 'bg-orange-500' },
    overflow: { label: 'Meluap',   color: '#dc2626', dot: 'bg-red-500' },
    nonaktif: { label: 'Nonaktif', color: '#9ca3af', dot: 'bg-gray-400' },
};

export default function AdminPetaTps({ auth, tpsPoints, laporanPoints }: Props) {
    const [filterStatus, setFilterStatus] = useState('all');
    const [showLaporan, setShowLaporan]   = useState(true);
    const [selectedTps, setSelectedTps]   = useState<TpsPoint | null>(null);

    const statusCount = Object.keys(STATUS_CFG).reduce((acc, s) => {
        acc[s] = tpsPoints.filter(t => t.status === s).length;
        return acc;
    }, {} as Record<string, number>);

    const visibleTps = filterStatus === 'all'
        ? tpsPoints.filter(t => t.lat && t.lng)
        : tpsPoints.filter(t => t.status === filterStatus && t.lat && t.lng);

    function persenVol(t: TpsPoint) {
        if (!t.kapasitas_m3) return 0;
        return Math.round(((t.volume_saat_ini ?? 0) / t.kapasitas_m3) * 100);
    }

    return (
        <div className="min-h-screen bg-gray-100 flex flex-col">
            {/* Navbar */}
            <nav
                className="relative z-20 flex-shrink-0 px-4 py-3 flex items-center justify-between"
                style={{
                    background: 'linear-gradient(135deg, rgba(15,23,42,0.97) 0%, rgba(30,41,59,0.95) 100%)',
                    borderBottom: '1px solid rgba(251,191,36,0.2)',
                }}
            >
                <div className="flex items-center gap-3">
                    <a href="/admin" className="text-slate-400 hover:text-white text-sm transition-colors">← Dashboard</a>
                    <span className="text-slate-600">|</span>
                    <span className="font-bold text-white">🗺️ Peta TPS Surabaya</span>
                </div>
                <span className="text-sm text-slate-400 hidden sm:block">{auth.user.name}</span>
            </nav>

            <div className="flex flex-1 overflow-hidden" style={{ height: 'calc(100vh - 52px)' }}>
                {/* Sidebar */}
                <div className="w-72 bg-white shadow-lg flex flex-col overflow-hidden flex-shrink-0">
                    <div className="p-4 border-b border-gray-100">
                        <h3 className="font-semibold text-gray-700 text-sm mb-3">Filter Status TPS</h3>
                        <div className="space-y-1.5">
                            <button
                                onClick={() => setFilterStatus('all')}
                                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${filterStatus === 'all' ? 'bg-gray-900 text-white' : 'hover:bg-gray-100 text-gray-700'}`}
                            >
                                <span className="w-2.5 h-2.5 rounded-full bg-gray-400" />
                                <span className="flex-1 text-left">Semua</span>
                                <span className="text-xs opacity-60">{tpsPoints.length}</span>
                            </button>
                            {Object.entries(STATUS_CFG).map(([s, cfg]) => (
                                <button
                                    key={s}
                                    onClick={() => setFilterStatus(filterStatus === s ? 'all' : s)}
                                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${filterStatus === s ? 'bg-gray-900 text-white' : 'hover:bg-gray-100 text-gray-700'}`}
                                >
                                    <span className={`w-2.5 h-2.5 rounded-full ${cfg.dot}`} />
                                    <span className="flex-1 text-left">{cfg.label}</span>
                                    <span className="text-xs opacity-60">{statusCount[s] ?? 0}</span>
                                </button>
                            ))}
                        </div>

                        <div className="mt-4 pt-3 border-t border-gray-100">
                            <label className="flex items-center gap-2.5 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={showLaporan}
                                    onChange={e => setShowLaporan(e.target.checked)}
                                    className="rounded"
                                />
                                <span className="text-sm text-gray-700">Tampilkan laporan</span>
                                <span className="text-xs text-gray-400 ml-auto">{laporanPoints.length}</span>
                            </label>
                        </div>
                    </div>

                    {/* TPS List */}
                    <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
                        <div className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-2 px-1">
                            {visibleTps.length} TPS ditampilkan
                        </div>
                        {visibleTps.map(tps => (
                            <button
                                key={tps.id}
                                onClick={() => setSelectedTps(selectedTps?.id === tps.id ? null : tps)}
                                className={`w-full text-left p-3 rounded-xl transition-all ${
                                    selectedTps?.id === tps.id
                                        ? 'bg-gray-900 text-white shadow-md'
                                        : 'hover:bg-gray-50 border border-gray-100'
                                }`}
                            >
                                <div className="flex items-center gap-2 mb-1">
                                    <span
                                        className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                                        style={{ background: STATUS_CFG[tps.status]?.color ?? '#6b7280' }}
                                    />
                                    <span className="font-medium text-sm truncate">{tps.name}</span>
                                </div>
                                <div className={`text-xs ${selectedTps?.id === tps.id ? 'text-gray-400' : 'text-gray-500'}`}>
                                    {tps.kecamatan}
                                    {tps.kapasitas_m3 ? ` · ${persenVol(tps)}% penuh` : ''}
                                </div>
                                {tps.kapasitas_m3 && (
                                    <div className="mt-1.5 w-full bg-gray-200 rounded-full h-1">
                                        <div
                                            className="h-1 rounded-full"
                                            style={{
                                                width: `${persenVol(tps)}%`,
                                                background: persenVol(tps) >= 80 ? '#dc2626' : persenVol(tps) >= 60 ? '#ea580c' : '#16a34a'
                                            }}
                                        />
                                    </div>
                                )}
                            </button>
                        ))}
                    </div>

                    {/* Legend */}
                    <div className="p-3 border-t border-gray-100 bg-gray-50">
                        <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Legenda</div>
                        <div className="flex gap-3 flex-wrap">
                            <div className="flex items-center gap-1 text-xs text-gray-500">
                                <span className="w-4 h-4 rounded-full bg-blue-400 border border-white inline-block" />
                                Laporan
                            </div>
                            {Object.entries(STATUS_CFG).slice(0, 3).map(([s, cfg]) => (
                                <div key={s} className="flex items-center gap-1 text-xs text-gray-500">
                                    <span className={`w-3 h-3 rounded-full ${cfg.dot} inline-block`} />
                                    {cfg.label}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Map */}
                <div className="flex-1 relative">
                    <Suspense fallback={
                        <div className="w-full h-full flex items-center justify-center bg-gray-200">
                            <div className="text-gray-500 text-sm">Memuat peta...</div>
                        </div>
                    }>
                        <AdminPetaMap
                            tpsPoints={tpsPoints}
                            laporanPoints={laporanPoints}
                            showLaporan={showLaporan}
                            filterStatus={filterStatus}
                        />
                    </Suspense>

                    {/* Stats overlay */}
                    <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm rounded-xl shadow-lg p-3 z-[1000] text-xs space-y-1">
                        <div className="font-semibold text-gray-700 mb-1.5">Ringkasan</div>
                        <div className="text-gray-500">{tpsPoints.length} TPS total</div>
                        <div className="text-orange-600 font-medium">
                            {(statusCount.penuh ?? 0) + (statusCount.overflow ?? 0)} butuh angkut
                        </div>
                        {showLaporan && (
                            <div className="text-blue-600">{laporanPoints.length} laporan (30 hari)</div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

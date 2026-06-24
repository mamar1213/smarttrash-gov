import { useState, lazy, Suspense } from 'react';
import { router } from '@inertiajs/react';
import { PageProps } from '../../types/models';
import type { TpsPoint } from '../../components/maps/TpsMap';

// Lazy-load map component agar tidak SSR
const TpsMap = lazy(() => import('../../components/maps/TpsMap'));

// ── Types ─────────────────────────────────────────────────────────

interface Ringkasan {
    total: number;
    kosong: number;
    normal: number;
    penuh: number;
    overflow: number;
}

interface Props extends PageProps {
    tpsStations: TpsPoint[];
    ringkasan: Ringkasan;
    terdekat?: TpsPoint[];
    userLat?: number | null;
    userLng?: number | null;
}

// ── Konstanta ─────────────────────────────────────────────────────

const STATUS_FILTER = [
    { key: 'semua',   label: 'Semua',   dot: 'bg-gray-400' },
    { key: 'kosong',  label: 'Kosong',  dot: 'bg-green-500' },
    { key: 'normal',  label: 'Normal',  dot: 'bg-blue-500' },
    { key: 'penuh',   label: 'Penuh',   dot: 'bg-orange-500' },
    { key: 'overflow',label: 'Meluap',  dot: 'bg-red-500' },
] as const;

const STATUS_LABEL: Record<string, string> = {
    kosong: 'Kosong', normal: 'Normal', penuh: 'Penuh', overflow: 'Meluap', nonaktif: 'Nonaktif',
};
const STATUS_BADGE: Record<string, string> = {
    kosong:   'bg-green-100 text-green-700',
    normal:   'bg-blue-100 text-blue-700',
    penuh:    'bg-orange-100 text-orange-700',
    overflow: 'bg-red-100 text-red-700',
    nonaktif: 'bg-gray-100 text-gray-500',
};

// ── Component ─────────────────────────────────────────────────────

export default function PetaTps({ auth, tpsStations, ringkasan, terdekat, userLat, userLng }: Props) {
    const [filterStatus, setFilterStatus] = useState<string>('semua');
    const [selectedTps, setSelectedTps]   = useState<TpsPoint | null>(null);
    const [locating, setLocating]         = useState(false);
    const [sidebarOpen, setSidebarOpen]   = useState(true);
    const [viewMode, setViewMode]         = useState<'semua' | 'terdekat'>('semua');

    const tampilTerdekat = viewMode === 'terdekat' && terdekat && terdekat.length > 0;

    const filteredTps = tpsStations.filter(t =>
        filterStatus === 'semua' || t.status === filterStatus
    );

    const highlightIds = tampilTerdekat ? terdekat!.map(t => t.id) : [];

    function cariTerdekat() {
        if (!navigator.geolocation) {
            alert('Browser Anda tidak mendukung geolokasi.');
            return;
        }
        setLocating(true);
        navigator.geolocation.getCurrentPosition(
            ({ coords }) => {
                router.get(
                    '/warga/peta/terdekat',
                    { lat: coords.latitude, lng: coords.longitude },
                    {
                        onFinish: () => {
                            setLocating(false);
                            setViewMode('terdekat');
                        },
                    }
                );
            },
            () => {
                setLocating(false);
                alert('Gagal mendapatkan lokasi. Pastikan izin lokasi diaktifkan.');
            },
            { timeout: 10000 }
        );
    }

    return (
        <div className="h-screen flex flex-col bg-gradient-to-br from-green-900 via-emerald-800 to-teal-900">
            {/* Navbar */}
            <nav className="glass-dark text-white px-4 py-3 flex items-center justify-between z-10 flex-shrink-0">
                <div className="flex items-center gap-3">
                    <a href="/warga" className="text-white/80 hover:text-white text-sm">← Dashboard</a>
                    <span className="text-white/40">|</span>
                    <span className="font-semibold">Peta TPS Surabaya</span>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-sm opacity-75 hidden sm:block">{auth.user.name}</span>
                    <button
                        onClick={() => router.post('/logout')}
                        className="text-xs bg-white/20 hover:bg-white/30 px-2 py-1 rounded-lg"
                    >
                        Keluar
                    </button>
                </div>
            </nav>

            {/* Toolbar */}
            <div className="glass-dark px-4 py-2 flex items-center gap-3 flex-wrap z-10 flex-shrink-0">
                {/* Filter chips */}
                <div className="flex gap-1.5 flex-wrap">
                    {STATUS_FILTER.map(f => (
                        <button
                            key={f.key}
                            onClick={() => { setFilterStatus(f.key); setViewMode('semua'); }}
                            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                                filterStatus === f.key && viewMode === 'semua'
                                    ? 'bg-green-600 text-white shadow-sm'
                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                        >
                            <span className={`w-2 h-2 rounded-full ${f.dot}`} />
                            {f.label}
                            {f.key !== 'semua' && (
                                <span className="opacity-70">
                                    {ringkasan[f.key as keyof Ringkasan] ?? 0}
                                </span>
                            )}
                        </button>
                    ))}
                </div>

                <div className="flex-1" />

                {/* Cari terdekat */}
                <button
                    onClick={viewMode === 'terdekat' ? () => setViewMode('semua') : cariTerdekat}
                    disabled={locating}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        viewMode === 'terdekat'
                            ? 'bg-purple-600 text-white'
                            : 'bg-purple-100 text-purple-700 hover:bg-purple-200'
                    } disabled:opacity-50`}
                >
                    <span>{locating ? '⏳' : '📍'}</span>
                    {locating ? 'Mencari...' : viewMode === 'terdekat' ? 'Reset' : 'TPS Terdekat'}
                </button>

                {/* Toggle sidebar */}
                <button
                    onClick={() => setSidebarOpen(!sidebarOpen)}
                    className="text-gray-500 hover:text-gray-700 text-lg hidden md:block"
                    title="Toggle daftar TPS"
                >
                    {sidebarOpen ? '◀' : '▶'}
                </button>
            </div>

            {/* Body: Map + Sidebar */}
            <div className="flex flex-1 overflow-hidden">
                {/* Map */}
                <div className="flex-1 relative">
                    <Suspense fallback={
                        <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-500">
                            Memuat peta...
                        </div>
                    }>
                        <TpsMap
                            tpsStations={tampilTerdekat ? filteredTps : filteredTps}
                            userLat={userLat ?? null}
                            userLng={userLng ?? null}
                            highlightIds={highlightIds}
                            onMarkerClick={setSelectedTps}
                        />
                    </Suspense>

                    {/* Legend */}
                    <div className="absolute bottom-4 left-4 glass-light rounded-xl p-3 text-xs z-[1000]">
                        <div className="font-semibold text-gray-600 mb-2">Status TPS</div>
                        {[
                            ['#16a34a', 'Kosong'],
                            ['#2563eb', 'Normal'],
                            ['#ea580c', 'Penuh'],
                            ['#dc2626', 'Meluap'],
                        ].map(([color, label]) => (
                            <div key={label} className="flex items-center gap-2 mb-1">
                                <span className="w-3 h-3 rounded-full border-2 border-white shadow-sm inline-block" style={{ background: color }} />
                                <span className="text-gray-600">{label}</span>
                            </div>
                        ))}
                        {(userLat != null) && (
                            <div className="flex items-center gap-2 mt-1 pt-1 border-t">
                                <span className="w-3 h-3 rounded-full border-2 border-white shadow-sm inline-block bg-purple-600" />
                                <span className="text-gray-600">Lokasi Anda</span>
                            </div>
                        )}
                    </div>

                    {/* Stats badge */}
                    <div className="absolute top-3 right-3 glass-light rounded-xl px-3 py-2 text-xs z-[1000]">
                        <span className="font-semibold text-gray-700">{filteredTps.length}</span>
                        <span className="text-gray-500"> TPS ditampilkan</span>
                    </div>
                </div>

                {/* Sidebar daftar TPS */}
                {sidebarOpen && (
                    <div className="w-72 glass-light flex flex-col overflow-hidden hidden md:flex" style={{ backdropFilter: 'blur(16px)' }}>
                        <div className="px-4 py-3 border-b border-white/30">
                            <div className="font-semibold text-gray-700 text-sm">
                                {tampilTerdekat ? `${terdekat!.length} TPS Terdekat` : `Daftar TPS (${filteredTps.length})`}
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto divide-y">
                            {(tampilTerdekat ? terdekat! : filteredTps).map(tps => (
                                <TpsListItem
                                    key={tps.id}
                                    tps={tps}
                                    active={selectedTps?.id === tps.id}
                                    onClick={() => setSelectedTps(tps)}
                                />
                            ))}

                            {filteredTps.length === 0 && (
                                <div className="p-6 text-center text-gray-400 text-sm">
                                    Tidak ada TPS dengan status ini
                                </div>
                            )}
                        </div>

                        {/* Selected TPS detail */}
                        {selectedTps && (
                            <div className="border-t border-white/30 bg-white/50 backdrop-blur-sm p-4">
                                <div className="flex justify-between items-start mb-2">
                                    <div className="font-semibold text-gray-800 text-sm">{selectedTps.name}</div>
                                    <button onClick={() => setSelectedTps(null)} className="text-gray-400 hover:text-gray-600 text-lg leading-none">×</button>
                                </div>
                                <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full mb-2 ${STATUS_BADGE[selectedTps.status]}`}>
                                    {STATUS_LABEL[selectedTps.status]}
                                </span>
                                {selectedTps.address && <p className="text-xs text-gray-500 mb-1">{selectedTps.address}</p>}
                                {selectedTps.kapasitas_m3 && (
                                    <p className="text-xs text-gray-500">
                                        Kapasitas: {selectedTps.volume_saat_ini ?? 0}/{selectedTps.kapasitas_m3} m³
                                    </p>
                                )}
                                {selectedTps.jadwal_angkut.length > 0 && (
                                    <p className="text-xs text-gray-500 mt-1">
                                        Jadwal: {selectedTps.jadwal_angkut.join(', ')}
                                    </p>
                                )}
                                {selectedTps.jarak_meter !== undefined && (
                                    <p className="text-xs font-medium text-purple-600 mt-1">
                                        {selectedTps.jarak_meter >= 1000
                                            ? `${(selectedTps.jarak_meter / 1000).toFixed(1)} km dari Anda`
                                            : `${selectedTps.jarak_meter} m dari Anda`}
                                    </p>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

// ── TPS List Item ─────────────────────────────────────────────────

const DOT_COLOR: Record<string, string> = {
    kosong: 'bg-green-500', normal: 'bg-blue-500', penuh: 'bg-orange-500', overflow: 'bg-red-500', nonaktif: 'bg-gray-400',
};

function TpsListItem({ tps, active, onClick }: { tps: TpsPoint; active: boolean; onClick: () => void }) {
    return (
        <button
            onClick={onClick}
            className={`w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors ${active ? 'bg-green-50 border-l-2 border-green-500' : ''}`}
        >
            <div className="flex items-start gap-2">
                <span className={`mt-1.5 w-2.5 h-2.5 rounded-full flex-shrink-0 ${DOT_COLOR[tps.status] ?? 'bg-gray-400'}`} />
                <div className="min-w-0">
                    <div className="text-sm font-medium text-gray-800 truncate">{tps.name}</div>
                    <div className="text-xs text-gray-400 truncate">{tps.kelurahan}, {tps.kecamatan}</div>
                    {tps.jarak_meter !== undefined && (
                        <div className="text-xs text-purple-600 font-medium mt-0.5">
                            {tps.jarak_meter >= 1000
                                ? `${(tps.jarak_meter / 1000).toFixed(1)} km`
                                : `${tps.jarak_meter} m`}
                        </div>
                    )}
                </div>
            </div>
        </button>
    );
}

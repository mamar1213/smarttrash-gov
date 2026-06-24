import { useState } from 'react';
import { router } from '@inertiajs/react';
import { PageProps } from '../../types/models';

interface TpsItem {
    id: number; code: string; name: string; address: string | null;
    kelurahan: string | null; kecamatan: string | null; status: string;
    kapasitas_m3: number | null; volume_saat_ini: number | null;
    persen_volume: number; jadwal_angkut: string[];
    lat: number | null; lng: number | null;
}

interface Props extends PageProps {
    tpsKelurahan: TpsItem[];
    jadwalMinggu: Record<string, string[]>;
    kecamatanList: string[];
    myKecamatan: string | null;
}

const HARI_ORDER = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
const HARI_TODAY = HARI_ORDER[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1];

const STATUS_COLOR: Record<string, string> = {
    kosong:   'bg-green-100/80 text-green-700',
    normal:   'bg-blue-100/80 text-blue-700',
    penuh:    'bg-orange-100/80 text-orange-700',
    overflow: 'bg-red-100/80 text-red-700',
    nonaktif: 'bg-gray-100/80 text-gray-500',
};

export default function Jadwal({ auth, tpsKelurahan, jadwalMinggu, kecamatanList, myKecamatan }: Props) {
    const [selectedKec, setSelectedKec] = useState(myKecamatan ?? '');

    function gantiKecamatan(kec: string) {
        setSelectedKec(kec);
        router.get('/warga/jadwal/' + encodeURIComponent(kec));
    }

    const hariAda = HARI_ORDER.filter(h => jadwalMinggu[h]?.length > 0);

    return (
        <div
            className="min-h-screen"
            style={{ background: 'linear-gradient(135deg, #134e4a 0%, #0f766e 50%, #047857 100%)' }}
        >
            {/* Hero */}
            <div className="relative pb-10">
                <div
                    className="absolute inset-0 opacity-5"
                    style={{ backgroundImage: 'url(/images/hero-dashboard.jpg)', backgroundSize: 'cover', backgroundPosition: 'center' }}
                />
                <nav className="relative z-10 flex items-center justify-between px-4 py-3 glass-dark">
                    <div className="flex items-center gap-3">
                        <a href="/warga" className="text-teal-300 hover:text-white text-sm transition-colors">← Dashboard</a>
                        <span className="text-teal-600">|</span>
                        <span className="font-bold text-white">🗓️ Jadwal Pengangkutan</span>
                    </div>
                    <span className="text-teal-300 text-sm hidden sm:block">{auth.user.name}</span>
                </nav>

                <div className="relative z-10 px-4 pt-6 pb-2">
                    <h1 className="text-xl font-bold text-white mb-1">Jadwal Angkut Sampah</h1>
                    <p className="text-teal-300 text-sm">
                        {myKecamatan ? `Kecamatan ${myKecamatan}` : 'Pilih kecamatan Anda'}
                    </p>

                    <div className="mt-4">
                        <select
                            value={selectedKec}
                            onChange={e => gantiKecamatan(e.target.value)}
                            className="glass text-white rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-white/50"
                        >
                            <option value="" disabled className="text-gray-800 bg-white">Pilih kecamatan...</option>
                            {kecamatanList.map(k => (
                                <option key={k} value={k} className="text-gray-800 bg-white">{k}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            <div className="max-w-4xl mx-auto px-4 -mt-4 pb-12 space-y-5">
                {/* Kalender Mingguan */}
                <div className="glass-light rounded-2xl overflow-hidden">
                    <div className="px-5 py-4 border-b border-white/30">
                        <h2 className="font-bold text-gray-800">Kalender Mingguan</h2>
                        <p className="text-xs text-gray-400 mt-0.5">Hari pengangkutan sampah per TPS</p>
                    </div>
                    {hariAda.length === 0 ? (
                        <div className="text-center py-10 text-gray-400 text-sm">
                            {myKecamatan
                                ? 'Belum ada jadwal untuk kecamatan ini.'
                                : 'Pilih kecamatan untuk melihat jadwal.'}
                        </div>
                    ) : (
                        <div className="grid grid-cols-7 divide-x divide-white/20">
                            {HARI_ORDER.map(hari => {
                                const tpsList = jadwalMinggu[hari] ?? [];
                                const isToday = hari === HARI_TODAY;
                                return (
                                    <div
                                        key={hari}
                                        className={`flex flex-col min-h-24 ${isToday ? 'bg-teal-50/50' : ''}`}
                                    >
                                        <div className={`px-2 py-2 text-center text-xs font-bold border-b ${isToday ? 'text-teal-700 border-teal-200/60 bg-teal-100/60' : 'text-gray-500 border-white/20'}`}>
                                            <span className="hidden sm:block">{hari}</span>
                                            <span className="sm:hidden">{hari.slice(0, 3)}</span>
                                            {isToday && <div className="text-[9px] text-teal-500 mt-0.5">Hari ini</div>}
                                        </div>
                                        <div className="p-1.5 space-y-1 flex-1">
                                            {tpsList.map((nama, i) => (
                                                <div
                                                    key={i}
                                                    className={`text-[10px] leading-tight px-1.5 py-1 rounded-lg ${isToday ? 'bg-teal-500 text-white' : 'bg-teal-100/70 text-teal-700'}`}
                                                    title={nama}
                                                >
                                                    <span className="block truncate">{nama}</span>
                                                </div>
                                            ))}
                                            {tpsList.length === 0 && (
                                                <div className="text-[10px] text-gray-300 text-center pt-2">—</div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Daftar TPS + Jadwal */}
                {tpsKelurahan.length > 0 && (
                    <div className="glass-light rounded-2xl overflow-hidden">
                        <div className="px-5 py-4 border-b border-white/30 flex items-center justify-between">
                            <h2 className="font-bold text-gray-800">TPS di Kecamatan {myKecamatan}</h2>
                            <span className="text-xs text-gray-400">{tpsKelurahan.length} TPS aktif</span>
                        </div>
                        <div className="divide-y divide-white/20">
                            {tpsKelurahan.map(tps => (
                                <div key={tps.id} className="px-5 py-4 flex items-start gap-4">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span className="font-semibold text-gray-800 text-sm">{tps.name}</span>
                                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${STATUS_COLOR[tps.status] ?? 'bg-gray-100/80 text-gray-500'}`}>
                                                {tps.status}
                                            </span>
                                        </div>
                                        <div className="text-xs text-gray-400 mt-0.5">
                                            {[tps.address, tps.kelurahan].filter(Boolean).join(' · ')}
                                        </div>

                                        {tps.kapasitas_m3 && (
                                            <div className="mt-2 flex items-center gap-2">
                                                <div className="flex-1 bg-gray-100/70 rounded-full h-1.5 max-w-28">
                                                    <div
                                                        className="h-1.5 rounded-full"
                                                        style={{
                                                            width: `${Math.min(tps.persen_volume, 100)}%`,
                                                            background: tps.persen_volume >= 80 ? '#dc2626' : tps.persen_volume >= 60 ? '#ea580c' : '#0d9488',
                                                        }}
                                                    />
                                                </div>
                                                <span className="text-[10px] text-gray-400">{tps.persen_volume}% penuh</span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex-shrink-0 flex flex-wrap gap-1 justify-end max-w-40">
                                        {tps.jadwal_angkut.length === 0 ? (
                                            <span className="text-xs text-gray-300">—</span>
                                        ) : (
                                            tps.jadwal_angkut.map(hari => (
                                                <span
                                                    key={hari}
                                                    className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${hari === HARI_TODAY ? 'bg-teal-500 text-white' : 'bg-teal-100/70 text-teal-700'}`}
                                                >
                                                    {hari}
                                                </span>
                                            ))
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Info pengingat */}
                <div className="glass rounded-2xl p-4 flex gap-3">
                    <span className="text-2xl flex-shrink-0">💡</span>
                    <div>
                        <p className="text-sm font-semibold text-white">Tips Pengangkutan</p>
                        <p className="text-xs text-white/70 mt-1">
                            Keluarkan sampah pada hari pengangkutan sebelum pukul 06.00 WIB. Pisahkan sampah organik dan anorganik
                            untuk memudahkan petugas.
                        </p>
                    </div>
                </div>

                <div className="text-center">
                    <a href="/warga" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 text-white text-sm font-medium hover:bg-teal-700 transition-colors shadow-lg shadow-teal-900/30">
                        ← Kembali ke Dashboard
                    </a>
                </div>
            </div>
        </div>
    );
}

import { useState } from 'react';
import { router } from '@inertiajs/react';
import { PageProps } from '../../types/models';

interface TpsRow {
    id: number; name: string; code: string; address: string|null;
    kelurahan: string|null; kecamatan: string|null; status: string;
    kapasitas_m3: number|null; volume_saat_ini: number|null;
    is_active: boolean; jadwal_angkut: string[]; lat: number|null; lng: number|null;
    updated_by_name: string|null;
}
interface Ringkasan { kosong: number; normal: number; penuh: number; overflow: number; nonaktif: number }
interface Props extends PageProps { tpsStations: TpsRow[]; ringkasan: Ringkasan; flash?: { success?: string; error?: string } }

const STATUS_CFG: Record<string, { label: string; badge: string; dot: string; accent: string }> = {
    kosong:   { label: 'Kosong',   badge: 'bg-green-100/80 text-green-700',   dot: 'bg-green-500',   accent: 'text-green-300' },
    normal:   { label: 'Normal',   badge: 'bg-blue-100/80 text-blue-700',     dot: 'bg-blue-500',    accent: 'text-blue-300' },
    penuh:    { label: 'Penuh',    badge: 'bg-orange-100/80 text-orange-700', dot: 'bg-orange-500',  accent: 'text-orange-300' },
    overflow: { label: 'Meluap',   badge: 'bg-red-100/80 text-red-700',       dot: 'bg-red-500 animate-pulse', accent: 'text-red-300' },
    nonaktif: { label: 'Nonaktif', badge: 'bg-gray-100/80 text-gray-500',     dot: 'bg-gray-400',    accent: 'text-gray-300' },
};

export default function TpsManagement({ auth, tpsStations, ringkasan, flash }: Props) {
    const [filterStatus, setFilterStatus] = useState('all');
    const [filterKec, setFilterKec]       = useState('all');
    const [editId, setEditId]             = useState<number | null>(null);
    const [editStatus, setEditStatus]     = useState('');
    const [editVolume, setEditVolume]     = useState('');
    const [saving, setSaving]             = useState(false);

    const kecamatanList = [...new Set(tpsStations.map(t => t.kecamatan).filter(Boolean))].sort() as string[];

    const filtered = tpsStations.filter(t =>
        (filterStatus === 'all' || t.status === filterStatus) &&
        (filterKec === 'all' || t.kecamatan === filterKec)
    );

    function startEdit(tps: TpsRow) {
        setEditId(tps.id);
        setEditStatus(tps.status);
        setEditVolume(tps.volume_saat_ini?.toString() ?? '');
    }

    function saveEdit(id: number) {
        setSaving(true);
        router.post(`/admin/tps/${id}/status`, {
            status: editStatus,
            volume_saat_ini: editVolume !== '' ? parseFloat(editVolume) : undefined,
        }, {
            preserveScroll: true,
            onFinish: () => { setSaving(false); setEditId(null); },
        });
    }

    function persenVolume(t: TpsRow): number {
        if (!t.kapasitas_m3 || t.kapasitas_m3 === 0) return 0;
        return Math.round(((t.volume_saat_ini ?? 0) / t.kapasitas_m3) * 100);
    }

    return (
        <div
            className="min-h-screen"
            style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 40%, #0f172a 100%)' }}
        >
            <div
                className="relative"
                style={{ backgroundImage: 'url(/images/hero-admin.jpg)', backgroundSize: 'cover', backgroundPosition: 'center 60%' }}
            >
                <div className="absolute inset-0 bg-slate-900/85" />
                <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-amber-400/60 to-transparent" />
                <nav className="relative z-10 px-4 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <a href="/admin" className="text-slate-400 hover:text-white text-sm transition-colors">← Dashboard</a>
                        <span className="text-slate-600">|</span>
                        <span className="font-bold text-white">Kelola TPS</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <a
                            href="/admin/export/tps"
                            className="glass text-xs text-amber-300 hover:bg-amber-500/20 px-3 py-1.5 rounded-lg transition-colors"
                        >
                            ⬇ Export CSV
                        </a>
                        <span className="text-sm text-slate-400 hidden sm:block">{auth.user.name}</span>
                    </div>
                </nav>
            </div>

            {flash?.success && (
                <div className="glass mx-4 mt-3 px-4 py-2 text-green-300 text-sm text-center rounded-xl">
                    {flash.success}
                </div>
            )}

            <div className="max-w-6xl mx-auto px-4 py-6">
                {/* Ringkasan */}
                <div className="grid grid-cols-5 gap-2 mb-5">
                    {Object.entries(ringkasan).map(([s, n]) => (
                        <button
                            key={s}
                            onClick={() => setFilterStatus(filterStatus === s ? 'all' : s)}
                            className={`glass-light rounded-xl p-3 text-center transition-all ${filterStatus === s ? 'ring-2 ring-offset-2 ring-offset-transparent ring-white/30 shadow-lg' : 'hover:bg-white/90'}`}
                        >
                            <div className="flex items-center justify-center gap-1.5 mb-1">
                                <span className={`w-2 h-2 rounded-full ${STATUS_CFG[s].dot}`} />
                                <span className="text-xs font-medium text-gray-700">{STATUS_CFG[s].label}</span>
                            </div>
                            <div className="text-xl font-bold text-gray-800">{n}</div>
                        </button>
                    ))}
                </div>

                {/* Filters */}
                <div className="flex gap-3 mb-4 flex-wrap">
                    <select
                        value={filterKec}
                        onChange={e => setFilterKec(e.target.value)}
                        className="glass-light rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                    >
                        <option value="all">Semua Kecamatan</option>
                        {kecamatanList.map(k => <option key={k} value={k}>{k}</option>)}
                    </select>
                    <span className="self-center text-sm text-white/60">{filtered.length} TPS ditampilkan</span>
                </div>

                {/* Table */}
                <div className="glass-light rounded-2xl overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-white/30 border-b border-white/30">
                                <tr>
                                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">TPS</th>
                                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Wilayah</th>
                                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Volume</th>
                                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/20">
                                {filtered.map(tps => (
                                    <tr key={tps.id} className={`transition-colors ${editId === tps.id ? 'bg-yellow-50/40' : 'hover:bg-white/30'}`}>
                                        <td className="px-4 py-3">
                                            <div className="font-medium text-gray-800">{tps.name}</div>
                                            <div className="text-xs text-gray-400">{tps.code}</div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="text-gray-700">{tps.kecamatan}</div>
                                            <div className="text-xs text-gray-400">{tps.kelurahan}</div>
                                        </td>
                                        <td className="px-4 py-3">
                                            {editId === tps.id ? (
                                                <select
                                                    value={editStatus}
                                                    onChange={e => setEditStatus(e.target.value)}
                                                    className="glass-input rounded-lg px-2 py-1 text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500"
                                                >
                                                    {Object.entries(STATUS_CFG).map(([s, c]) => (
                                                        <option key={s} value={s}>{c.label}</option>
                                                    ))}
                                                </select>
                                            ) : (
                                                <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ${STATUS_CFG[tps.status]?.badge ?? ''}`}>
                                                    <span className={`w-1.5 h-1.5 rounded-full ${STATUS_CFG[tps.status]?.dot ?? ''}`} />
                                                    {STATUS_CFG[tps.status]?.label ?? tps.status}
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
                                            {tps.kapasitas_m3 ? (
                                                editId === tps.id ? (
                                                    <div className="flex items-center gap-1">
                                                        <input
                                                            type="number"
                                                            value={editVolume}
                                                            onChange={e => setEditVolume(e.target.value)}
                                                            min={0}
                                                            max={tps.kapasitas_m3}
                                                            className="glass-input w-20 rounded px-2 py-1 text-xs text-gray-800 focus:outline-none"
                                                            placeholder="m³"
                                                        />
                                                        <span className="text-xs text-gray-400">/ {tps.kapasitas_m3} m³</span>
                                                    </div>
                                                ) : (
                                                    <div>
                                                        <div className="flex justify-between text-xs text-gray-500 mb-0.5">
                                                            <span>{tps.volume_saat_ini ?? 0} / {tps.kapasitas_m3} m³</span>
                                                            <span>{persenVolume(tps)}%</span>
                                                        </div>
                                                        <div className="w-24 bg-gray-100/70 rounded-full h-1.5">
                                                            <div
                                                                className={`h-1.5 rounded-full ${persenVolume(tps) >= 80 ? 'bg-red-500' : persenVolume(tps) >= 60 ? 'bg-orange-500' : 'bg-green-500'}`}
                                                                style={{ width: `${persenVolume(tps)}%` }}
                                                            />
                                                        </div>
                                                    </div>
                                                )
                                            ) : (
                                                <span className="text-xs text-gray-400">–</span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
                                            {editId === tps.id ? (
                                                <div className="flex gap-1.5">
                                                    <button
                                                        onClick={() => saveEdit(tps.id)}
                                                        disabled={saving}
                                                        className="bg-green-600 hover:bg-green-700 text-white text-xs px-3 py-1.5 rounded-lg disabled:opacity-50 transition-colors"
                                                    >
                                                        {saving ? '...' : 'Simpan'}
                                                    </button>
                                                    <button
                                                        onClick={() => setEditId(null)}
                                                        className="bg-gray-200/80 hover:bg-gray-300/80 text-gray-700 text-xs px-3 py-1.5 rounded-lg transition-colors"
                                                    >
                                                        Batal
                                                    </button>
                                                </div>
                                            ) : (
                                                <button
                                                    onClick={() => startEdit(tps)}
                                                    className="text-xs text-blue-600 hover:text-blue-800 font-medium hover:underline"
                                                >
                                                    Edit Status
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {filtered.length === 0 && (
                            <div className="text-center py-10 text-gray-400 text-sm">Tidak ada TPS yang sesuai filter</div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

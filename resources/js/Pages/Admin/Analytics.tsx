import { PageProps } from '../../types/models';

interface Summary {
    total_laporan: number; selesai: number; aktif: number; minggu_ini: number;
    avg_jam_selesai: number; tps_total: number; tps_butuh_angkut: number;
    tps_overflow: number; selesai_rate: number;
}
interface Laporan30 { tanggal: string; label: string; jumlah: number }
interface LaporanStatus { status: string; label: string; jumlah: number; persen: number; warna: string }
interface LaporanKat { kategori: string; jumlah: number; selesai: number; persen: number; selesai_rate: number }
interface TpsVolume { id: number; name: string; kecamatan: string; status: string; kapasitas_m3: number; volume_saat_ini: number; persen_volume: number }
interface Petugas { id: number; name: string; kecamatan: string | null; total_rute: number; rute_selesai: number; tps_collected: number; tps_kendala: number; completion_rate: number }

interface Props extends PageProps {
    summary: Summary;
    laporan30Hari: Laporan30[];
    laporanByStatus: LaporanStatus[];
    laporanByKategori: LaporanKat[];
    tpsByVolume: TpsVolume[];
    petugasPerforma: Petugas[];
}

// ── Components ────────────────────────────────────────────────────

function BarChart30({ data }: { data: Laporan30[] }) {
    if (data.length === 0) return <p className="text-sm text-gray-400 py-8 text-center">Belum ada data</p>;
    const max = Math.max(...data.map(d => d.jumlah), 1);
    return (
        <div className="flex items-end gap-0.5 h-32 overflow-x-auto pb-1">
            {data.map(d => (
                <div key={d.tanggal} className="flex-1 min-w-[14px] flex flex-col items-center gap-0.5">
                    <div
                        className={`w-full rounded-t transition-all ${d.jumlah === 0 ? 'bg-gray-100' : 'bg-green-500'}`}
                        style={{ height: `${Math.max((d.jumlah / max) * 100, 4)}%` }}
                        title={`${d.label}: ${d.jumlah}`}
                    />
                </div>
            ))}
        </div>
    );
}

function DonutStatus({ data }: { data: LaporanStatus[] }) {
    let cumul = 0;
    const segments = data.map(d => { const s = cumul; cumul += d.persen; return { ...d, start: s, end: cumul }; });
    const gradient = segments.map(s => `${s.warna} ${s.start}% ${s.end}%`).join(', ');
    const total = data.reduce((a, d) => a + d.jumlah, 0);
    return (
        <div className="flex gap-4 items-center">
            <div className="relative flex-shrink-0 w-28 h-28">
                <div
                    className="w-28 h-28 rounded-full"
                    style={{ background: `conic-gradient(${gradient || '#e5e7eb 0% 100%'})` }}
                />
                <div className="absolute inset-3 bg-white rounded-full flex flex-col items-center justify-center shadow-sm">
                    <span className="text-xl font-bold text-gray-700">{total}</span>
                    <span className="text-[10px] text-gray-400">total</span>
                </div>
            </div>
            <div className="space-y-1.5 flex-1">
                {data.map(d => (
                    <div key={d.status} className="flex items-center gap-2 text-xs">
                        <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: d.warna }} />
                        <span className="flex-1 text-gray-600">{d.label}</span>
                        <span className="font-semibold text-gray-800">{d.jumlah}</span>
                        <span className="text-gray-400 w-9 text-right">{d.persen}%</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

const TPS_STATUS_COLORS: Record<string, string> = {
    kosong: 'bg-green-500', normal: 'bg-blue-500', penuh: 'bg-orange-500', overflow: 'bg-red-500', nonaktif: 'bg-gray-400',
};
const TPS_STATUS_LABELS: Record<string, string> = {
    kosong: 'Kosong', normal: 'Normal', penuh: 'Penuh', overflow: 'Meluap', nonaktif: 'Nonaktif',
};

// ── Main ──────────────────────────────────────────────────────────

export default function Analytics({ auth, summary, laporan30Hari, laporanByStatus, laporanByKategori, tpsByVolume, petugasPerforma }: Props) {
    const summaryCards = [
        { label: 'Total Laporan',    value: summary.total_laporan,    sub: `${summary.minggu_ini} minggu ini`,      color: 'text-blue-600',   bg: 'bg-blue-50' },
        { label: 'Selesai',          value: `${summary.selesai_rate}%`, sub: `${summary.selesai} laporan`,           color: 'text-green-600',  bg: 'bg-green-50' },
        { label: 'Masih Aktif',      value: summary.aktif,            sub: 'Butuh tindakan',                        color: 'text-orange-600', bg: 'bg-orange-50' },
        { label: 'Avg Waktu Selesai',value: `${summary.avg_jam_selesai}j`, sub: 'Rata-rata per laporan',            color: 'text-purple-600', bg: 'bg-purple-50' },
        { label: 'TPS Aktif',        value: summary.tps_total,        sub: `${summary.tps_butuh_angkut} butuh angkut`, color: 'text-gray-700',   bg: 'bg-gray-50' },
        { label: 'TPS Overflow',     value: summary.tps_overflow,     sub: 'Perlu segera ditangani',                color: 'text-red-600',    bg: 'bg-red-50' },
    ];

    // X-axis labels for 30-day chart: show every 5th
    const labelsToShow = laporan30Hari.filter((_, i) => i % 5 === 0 || i === laporan30Hari.length - 1).map(d => d.label);
    const xLabels = laporan30Hari.map((d, i) => (i % 5 === 0 || i === laporan30Hari.length - 1) ? d.label : '');

    const max30 = Math.max(...laporan30Hari.map(d => d.jumlah), 1);

    return (
        <div className="min-h-screen bg-gray-100">
            <div
                className="relative"
                style={{ backgroundImage: 'url(/images/hero-admin.jpg)', backgroundSize: 'cover', backgroundPosition: 'center 60%' }}
            >
                <div className="absolute inset-0 bg-slate-900/80" />
                <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-amber-400/60 to-transparent" />
                <nav className="relative z-10 px-4 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <a href="/admin" className="text-slate-400 hover:text-white text-sm transition-colors">← Dashboard</a>
                        <span className="text-slate-600">|</span>
                        <span className="font-bold text-white">Analytics</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <a
                            href="/admin/export/analytics"
                            className="text-xs bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 px-3 py-1.5 rounded-lg transition-colors"
                        >
                            ⬇ Export CSV
                        </a>
                        <span className="text-sm text-slate-400 hidden sm:block">{auth.user.name}</span>
                    </div>
                </nav>
            </div>

            <div className="max-w-6xl mx-auto px-4 py-6 space-y-5">
                {/* Summary Cards */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                    {summaryCards.map(c => (
                        <div key={c.label} className={`${c.bg} rounded-xl p-4 text-center shadow-sm`}>
                            <div className={`text-2xl font-bold ${c.color}`}>{c.value}</div>
                            <div className="text-xs font-semibold text-gray-700 mt-0.5">{c.label}</div>
                            <div className="text-[10px] text-gray-400 mt-0.5">{c.sub}</div>
                        </div>
                    ))}
                </div>

                {/* 30-Day Trend */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold text-gray-700 text-sm">Tren Laporan 30 Hari</h3>
                        <span className="text-xs text-gray-400">Total: {laporan30Hari.reduce((a, d) => a + d.jumlah, 0)}</span>
                    </div>
                    <div className="flex items-end gap-0.5 h-36">
                        {laporan30Hari.map((d, i) => (
                            <div key={d.tanggal} className="flex-1 flex flex-col items-center gap-0.5 min-w-0 group relative">
                                <div
                                    className="w-full rounded-t transition-all group-hover:opacity-80"
                                    style={{
                                        height: `${Math.max((d.jumlah / max30) * 120, d.jumlah > 0 ? 4 : 2)}px`,
                                        background: d.jumlah === 0 ? '#f3f4f6' : d.jumlah >= max30 * 0.7 ? '#dc2626' : d.jumlah >= max30 * 0.4 ? '#ea580c' : '#16a34a',
                                    }}
                                />
                                {/* tooltip on hover */}
                                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 bg-gray-800 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 pointer-events-none">
                                    {d.label}: {d.jumlah}
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="flex mt-1">
                        {laporan30Hari.map((d, i) => (
                            <div key={d.tanggal} className="flex-1 text-center">
                                <span className="text-[9px] text-gray-300">
                                    {(i % 5 === 0 || i === laporan30Hari.length - 1) ? d.label : ''}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Charts Row */}
                <div className="grid md:grid-cols-2 gap-4">
                    {/* Status Donut */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                        <h3 className="font-semibold text-gray-700 text-sm mb-4">Laporan per Status</h3>
                        <DonutStatus data={laporanByStatus} />
                    </div>

                    {/* Kategori Bar */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                        <h3 className="font-semibold text-gray-700 text-sm mb-4">Laporan per Kategori</h3>
                        {laporanByKategori.length === 0 ? (
                            <p className="text-sm text-gray-400 py-4 text-center">Belum ada data</p>
                        ) : (
                            <div className="space-y-3">
                                {laporanByKategori.map(d => (
                                    <div key={d.kategori}>
                                        <div className="flex justify-between text-xs mb-1">
                                            <span className="text-gray-700 font-medium">{d.kategori}</span>
                                            <span className="text-gray-500">
                                                {d.jumlah} · <span className="text-green-600">{d.selesai_rate}% selesai</span>
                                            </span>
                                        </div>
                                        <div className="w-full bg-gray-100 rounded-full h-2.5 relative overflow-hidden">
                                            <div
                                                className="h-2.5 rounded-full bg-blue-400 absolute left-0 top-0 transition-all"
                                                style={{ width: `${d.persen}%` }}
                                            />
                                            <div
                                                className="h-2.5 rounded-full bg-green-500 absolute left-0 top-0 transition-all"
                                                style={{ width: `${Math.round(d.persen * d.selesai_rate / 100)}%` }}
                                            />
                                        </div>
                                    </div>
                                ))}
                                <div className="flex gap-3 text-[10px] text-gray-400 mt-1">
                                    <span className="flex items-center gap-1"><span className="w-3 h-2 rounded-sm bg-blue-400 inline-block" /> Total</span>
                                    <span className="flex items-center gap-1"><span className="w-3 h-2 rounded-sm bg-green-500 inline-block" /> Selesai</span>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Bottom Row */}
                <div className="grid md:grid-cols-2 gap-4">
                    {/* TPS Volume Ranking */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-semibold text-gray-700 text-sm">TPS Volume Tertinggi</h3>
                            <a href="/admin/tps" className="text-xs text-green-600 hover:underline">Kelola →</a>
                        </div>
                        {tpsByVolume.length === 0 ? (
                            <p className="text-sm text-gray-400 py-4 text-center">Belum ada data</p>
                        ) : (
                            <div className="space-y-2.5">
                                {tpsByVolume.map((t, i) => (
                                    <div key={t.id} className="flex items-center gap-2">
                                        <span className="text-xs text-gray-400 w-4 text-right flex-shrink-0">{i + 1}</span>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex justify-between text-xs mb-0.5">
                                                <span className="font-medium text-gray-700 truncate">{t.name}</span>
                                                <span className={`font-bold flex-shrink-0 ml-1 ${t.persen_volume >= 80 ? 'text-red-600' : t.persen_volume >= 60 ? 'text-orange-500' : 'text-gray-600'}`}>
                                                    {t.persen_volume}%
                                                </span>
                                            </div>
                                            <div className="w-full bg-gray-100 rounded-full h-1.5">
                                                <div
                                                    className="h-1.5 rounded-full transition-all"
                                                    style={{
                                                        width: `${t.persen_volume}%`,
                                                        background: t.persen_volume >= 80 ? '#dc2626' : t.persen_volume >= 60 ? '#ea580c' : '#16a34a'
                                                    }}
                                                />
                                            </div>
                                        </div>
                                        <span className={`text-xs px-1.5 py-0.5 rounded flex-shrink-0 ${
                                            TPS_STATUS_COLORS[t.status] ?? 'bg-gray-100'
                                        } text-white`}>
                                            {TPS_STATUS_LABELS[t.status] ?? t.status}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Petugas Performance */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                        <h3 className="font-semibold text-gray-700 text-sm mb-4">Performa Petugas</h3>
                        {petugasPerforma.length === 0 ? (
                            <p className="text-sm text-gray-400 py-4 text-center">Belum ada data petugas</p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-xs">
                                    <thead>
                                        <tr className="text-gray-400 border-b border-gray-100">
                                            <th className="text-left py-2 pr-3 font-semibold">Petugas</th>
                                            <th className="text-center py-2 px-2 font-semibold">Rute</th>
                                            <th className="text-center py-2 px-2 font-semibold">TPS</th>
                                            <th className="text-center py-2 px-2 font-semibold">Kendala</th>
                                            <th className="text-right py-2 font-semibold">Rate</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-50">
                                        {petugasPerforma.map((p, i) => (
                                            <tr key={p.id} className={i === 0 ? 'bg-yellow-50' : ''}>
                                                <td className="py-2 pr-3">
                                                    <div className="flex items-center gap-1.5">
                                                        <span className="text-gray-400">{i === 0 ? '🥇' : i + 1}</span>
                                                        <div>
                                                            <div className="font-semibold text-gray-800">{p.name}</div>
                                                            <div className="text-gray-400">{p.kecamatan ?? '–'}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="text-center py-2 px-2 text-gray-700">
                                                    {p.rute_selesai}/{p.total_rute}
                                                </td>
                                                <td className="text-center py-2 px-2 font-semibold text-gray-800">
                                                    {p.tps_collected}
                                                </td>
                                                <td className="text-center py-2 px-2 text-red-500">
                                                    {p.tps_kendala > 0 ? p.tps_kendala : '–'}
                                                </td>
                                                <td className="text-right py-2">
                                                    <span className={`px-2 py-0.5 rounded-full font-bold ${
                                                        p.completion_rate >= 80 ? 'bg-green-100 text-green-700' :
                                                        p.completion_rate >= 50 ? 'bg-orange-100 text-orange-700' :
                                                        'bg-red-100 text-red-700'
                                                    }`}>
                                                        {p.completion_rate}%
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

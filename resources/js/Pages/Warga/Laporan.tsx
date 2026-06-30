import { FormEvent, lazy, Suspense, useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import {
    ClipboardCheck, History, MapPin, Trash2, Loader2, Send, ClipboardList, Map,
} from 'lucide-react';
import { PageProps } from '../../types/models';
import { STATUS_CONFIG } from '../../lib/status-config';
import type { TpsMarker } from '../../components/maps/PickLocationMap';

const PickLocationMap = lazy(() => import('../../components/maps/PickLocationMap'));

// ── Types ─────────────────────────────────────────────────────────

interface KategoriMeta {
    label: string;
    emoji: string;
    prioritas: number;
}

interface LaporanItem {
    id: number;
    kategori: string;
    deskripsi: string | null;
    address_detail: string | null;
    status: string;
    priority: number;
    poin_diberikan: number | null;
    created_at: string;
    verified_at: string | null;
    resolved_at: string | null;
    lat: number | null;
    lng: number | null;
    tps_name: string | null;
}

interface TpsOption {
    id: number;
    name: string;
    code: string;
    kelurahan: string;
    kecamatan: string;
    status: string;
    lat: number;
    lng: number;
}

interface Props extends PageProps {
    laporan: LaporanItem[];
    tpsOptions: TpsOption[];
    kategoriList: Record<string, KategoriMeta>;
    totalLaporan: number;
    flash?: { success?: string; error?: string };
}

// ── Konstanta ─────────────────────────────────────────────────────


const PRIORITY_LABEL: Record<number, { label: string; color: string }> = {
    1: { label: 'Rendah',  color: 'text-gray-500' },
    2: { label: 'Normal',  color: 'text-blue-600' },
    3: { label: 'Tinggi',  color: 'text-orange-600' },
    4: { label: 'Darurat', color: 'text-red-600' },
};

function formatTanggal(iso: string): string {
    return new Date(iso).toLocaleDateString('id-ID', {
        day: 'numeric', month: 'short', year: 'numeric',
    });
}

// ── Component ─────────────────────────────────────────────────────

export default function Laporan({ auth, laporan, tpsOptions, kategoriList, totalLaporan, flash }: Props) {
    const [tab, setTab] = useState<'form' | 'riwayat'>(flash?.success ? 'riwayat' : 'form');

    const [form, setForm] = useState({
        kategori: '',
        deskripsi: '',
        address_detail: '',
        tps_id: '',
        lat: null as number | null,
        lng: null as number | null,
    });
    const [locating, setLocating]     = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [errors, setErrors]         = useState<Record<string, string>>({});

    const tpsMarkers: TpsMarker[] = tpsOptions.map(t => ({
        id: t.id, name: t.name, status: t.status, lat: t.lat, lng: t.lng,
    }));

    const selectedKat = kategoriList[form.kategori];

    function gunakanLokasiSaya() {
        if (!navigator.geolocation) return;
        setLocating(true);
        navigator.geolocation.getCurrentPosition(
            ({ coords }) => {
                setForm(f => ({ ...f, lat: coords.latitude, lng: coords.longitude }));
                setLocating(false);
            },
            () => {
                alert('Gagal mendapatkan lokasi. Pastikan izin lokasi diaktifkan.');
                setLocating(false);
            },
            { timeout: 10000 }
        );
    }

    function handleSubmit(e: FormEvent) {
        e.preventDefault();
        if (!form.lat || !form.lng) {
            setErrors({ lat: 'Pilih lokasi kejadian di peta terlebih dahulu.' });
            return;
        }
        if (!form.kategori) {
            setErrors({ kategori: 'Pilih kategori laporan.' });
            return;
        }
        setErrors({});
        setSubmitting(true);
        router.post('/warga/laporan', {
            kategori:       form.kategori,
            deskripsi:      form.deskripsi || null,
            address_detail: form.address_detail || null,
            tps_id:         form.tps_id || null,
            lat:            form.lat,
            lng:            form.lng,
        }, {
            onError:  (e) => { setErrors(e); setSubmitting(false); },
            onFinish: () => setSubmitting(false),
            onSuccess: () => {
                setForm({ kategori: '', deskripsi: '', address_detail: '', tps_id: '', lat: null, lng: null });
                setTab('riwayat');
            },
        });
    }

    return (
        <div
            className="min-h-screen"
            style={{ background: 'linear-gradient(135deg, #064e3b 0%, #065f46 40%, #0f766e 100%)' }}
        >
            {/* Navbar */}
            <nav className="glass-dark px-4 py-3 flex items-center justify-between sticky top-0 z-10">
                <div className="flex items-center gap-3">
                    <a href="/warga" className="text-white/70 hover:text-white text-sm">← Dashboard</a>
                    <span className="text-white/30">|</span>
                    <span className="font-semibold text-white">Laporan Sampah</span>
                </div>
                <span className="text-sm text-white/60 hidden sm:block">{auth.user.name}</span>
            </nav>

            {/* Flash success */}
            {flash?.success && (
                <div className="glass mx-4 mt-3 px-4 py-3 text-green-200 text-sm text-center rounded-xl">
                    {flash.success}
                </div>
            )}

            {/* Tabs */}
            <div className="glass-dark px-4">
                <div className="flex gap-0 max-w-2xl mx-auto">
                    {([
                        { key: 'form',    label: 'Buat Laporan',           Icon: ClipboardCheck },
                        { key: 'riwayat', label: `Riwayat (${totalLaporan})`, Icon: History    },
                    ] as const).map(t => (
                        <button
                            key={t.key}
                            onClick={() => setTab(t.key)}
                            className={`flex items-center gap-1.5 px-5 py-3.5 text-sm font-medium border-b-2 transition-colors ${
                                tab === t.key
                                    ? 'border-green-400 text-green-300'
                                    : 'border-transparent text-white/50 hover:text-white/80'
                            }`}
                        >
                            <t.Icon className="w-4 h-4" /> {t.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* ── Tab: Form ──────────────────────────────────────── */}
            {tab === 'form' && (
                <div className="max-w-4xl mx-auto px-4 py-6">
                    <div className="grid md:grid-cols-2 gap-5">

                        {/* Peta pilih lokasi */}
                        <div className="flex flex-col gap-3">
                            <div>
                                <h3 className="font-semibold text-white/90 text-sm mb-1">
                                    1. Tandai Lokasi di Peta <span className="text-red-400">*</span>
                                </h3>
                                <p className="text-xs text-white/50">Klik pada peta untuk menentukan lokasi kejadian</p>
                            </div>

                            <div className="rounded-xl overflow-hidden border-2 border-dashed border-white/20 h-72 relative">
                                <Suspense fallback={
                                    <div className="w-full h-full flex items-center justify-center bg-green-900/50 text-white/50 text-sm">
                                        Memuat peta...
                                    </div>
                                }>
                                    <PickLocationMap
                                        onLocationPick={(lat, lng) => {
                                            setForm(f => ({ ...f, lat, lng }));
                                            setErrors(e => ({ ...e, lat: '' }));
                                        }}
                                        pickedLat={form.lat}
                                        pickedLng={form.lng}
                                        tpsMarkers={tpsMarkers}
                                    />
                                </Suspense>
                            </div>

                            {form.lat && form.lng ? (
                                <div className="flex items-center gap-2 glass rounded-lg px-3 py-2 text-xs text-green-200">
                                    <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                                    <span>{form.lat.toFixed(5)}, {form.lng.toFixed(5)}</span>
                                    <button
                                        type="button"
                                        onClick={() => setForm(f => ({ ...f, lat: null, lng: null }))}
                                        className="ml-auto text-red-400 hover:text-red-300"
                                    >
                                        ✕ Hapus
                                    </button>
                                </div>
                            ) : (
                                <div className="text-xs text-white/40 glass rounded-lg px-3 py-2 flex items-center gap-2">
                                    <Map className="w-3.5 h-3.5" /> Belum ada lokasi dipilih
                                </div>
                            )}

                            {errors.lat && <p className="text-red-400 text-xs">{errors.lat}</p>}

                            <button
                                type="button"
                                onClick={gunakanLokasiSaya}
                                disabled={locating}
                                className="flex items-center justify-center gap-2 w-full py-2 rounded-lg glass text-white/80 text-sm hover:bg-white/20 transition-colors disabled:opacity-50"
                            >
                                {locating ? <Loader2 className="w-4 h-4 animate-spin" /> : <MapPin className="w-4 h-4" />}
                                {locating ? 'Mendapatkan lokasi...' : 'Gunakan Lokasi Saya'}
                            </button>

                            <div className="flex gap-3 text-xs text-white/40 flex-wrap">
                                {[['#16a34a','Kosong'],['#2563eb','Normal'],['#ea580c','Penuh'],['#dc2626','Meluap']].map(([c,l]) => (
                                    <span key={l} className="flex items-center gap-1">
                                        <span className="w-2 h-2 rounded-full inline-block" style={{ background: c }} />
                                        {l}
                                    </span>
                                ))}
                            </div>
                        </div>

                        {/* Form isian */}
                        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                            <div>
                                <h3 className="font-semibold text-white/90 text-sm mb-1">2. Isi Detail Laporan</h3>
                                <p className="text-xs text-white/50">Lengkapi informasi untuk memudahkan petugas</p>
                            </div>

                            {/* Kategori */}
                            <div>
                                <label className="block text-sm font-medium text-white/80 mb-2">
                                    Kategori <span className="text-red-400">*</span>
                                </label>
                                <div className="grid grid-cols-2 gap-2">
                                    {Object.entries(kategoriList).map(([key, meta]) => (
                                        <button
                                            key={key}
                                            type="button"
                                            onClick={() => {
                                                setForm(f => ({ ...f, kategori: key }));
                                                setErrors(e => ({ ...e, kategori: '' }));
                                            }}
                                            className={`flex items-center gap-2 p-2.5 rounded-xl border-2 text-left text-xs transition-all ${
                                                form.kategori === key
                                                    ? 'border-green-400 bg-green-400/20 text-green-200'
                                                    : 'border-white/20 glass hover:border-white/40 text-white/70'
                                            }`}
                                        >
                                            <span className="text-base">{meta.emoji}</span>
                                            <span className="font-medium leading-tight">{meta.label}</span>
                                        </button>
                                    ))}
                                </div>
                                {errors.kategori && <p className="text-red-400 text-xs mt-1">{errors.kategori}</p>}
                                {selectedKat && (
                                    <div className="mt-2 flex items-center gap-2 text-xs text-white/60">
                                        <span>Prioritas otomatis:</span>
                                        <span className={`font-semibold ${PRIORITY_LABEL[selectedKat.prioritas]?.color}`}>
                                            {PRIORITY_LABEL[selectedKat.prioritas]?.label}
                                        </span>
                                    </div>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-white/80 mb-1">Keterangan Lokasi</label>
                                <input
                                    type="text"
                                    value={form.address_detail}
                                    onChange={e => setForm(f => ({ ...f, address_detail: e.target.value }))}
                                    placeholder="Contoh: Depan warung Bu Siti, Jl. Bratang No. 5"
                                    className="glass-input w-full rounded-lg px-3 py-2 text-sm text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-green-400"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-white/80 mb-1">Deskripsi Masalah</label>
                                <textarea
                                    value={form.deskripsi}
                                    onChange={e => setForm(f => ({ ...f, deskripsi: e.target.value }))}
                                    placeholder="Jelaskan kondisi sampah yang dilaporkan..."
                                    rows={3}
                                    className="glass-input w-full rounded-lg px-3 py-2 text-sm text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-green-400 resize-none"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-white/80 mb-1">
                                    TPS Terkait <span className="text-white/40 font-normal">(opsional)</span>
                                </label>
                                <select
                                    value={form.tps_id}
                                    onChange={e => setForm(f => ({ ...f, tps_id: e.target.value }))}
                                    className="glass-input w-full rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-green-400 bg-transparent"
                                >
                                    <option value="" className="text-gray-800 bg-white">— Tidak terkait TPS —</option>
                                    {tpsOptions.map(t => (
                                        <option key={t.id} value={t.id} className="text-gray-800 bg-white">
                                            {t.name} ({t.kecamatan})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <button
                                type="submit"
                                disabled={submitting || !form.kategori || !form.lat}
                                className="w-full bg-green-600 hover:bg-green-500 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition-colors text-sm flex items-center justify-center gap-2 shadow-lg shadow-green-900/30"
                            >
                                {submitting ? (
                                    <><Loader2 className="w-4 h-4 animate-spin" /> Mengirim...</>
                                ) : (
                                    <><Send className="w-4 h-4" /> Kirim Laporan (+5 poin)</>
                                )}
                            </button>

                            <p className="text-xs text-white/40 text-center">
                                Laporan akan diproses oleh petugas kebersihan Surabaya.
                            </p>
                        </form>
                    </div>
                </div>
            )}

            {/* ── Tab: Riwayat ───────────────────────────────────── */}
            {tab === 'riwayat' && (
                <div className="max-w-2xl mx-auto px-4 py-6">
                    {laporan.length === 0 ? (
                        <div className="text-center py-16">
                            <ClipboardList className="w-16 h-16 mx-auto mb-4 text-white/30" />
                            <p className="text-white/70 font-medium">Belum ada laporan</p>
                            <p className="text-white/40 text-sm mt-1">Buat laporan pertama Anda!</p>
                            <button
                                onClick={() => setTab('form')}
                                className="mt-4 bg-green-600 text-white px-5 py-2 rounded-lg text-sm hover:bg-green-500 transition-colors"
                            >
                                Buat Laporan →
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {laporan.map(item => {
                                const statusCfg = STATUS_CONFIG[item.status] ?? STATUS_CONFIG.submitted;
                                const kat       = kategoriList[item.kategori];
                                const priCfg    = PRIORITY_LABEL[item.priority];

                                return (
                                    <div key={item.id} className="glass-light rounded-xl p-4">
                                        <div className="flex items-start justify-between mb-2">
                                            <div className="flex items-center gap-2">
                                                <ClipboardList className="w-5 h-5 text-gray-400 flex-shrink-0" />
                                                <div>
                                                    <div className="font-semibold text-gray-800 text-sm">
                                                        {kat?.label ?? item.kategori}
                                                    </div>
                                                    <div className="text-xs text-gray-400">
                                                        {formatTanggal(item.created_at)}
                                                    </div>
                                                </div>
                                            </div>
                                            <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ${statusCfg.badge}`}>
                                                <statusCfg.Icon className={`w-3.5 h-3.5 ${statusCfg.iconClass} ${statusCfg.spin ? 'animate-spin' : ''}`} />
                                                {statusCfg.label}
                                            </span>
                                        </div>

                                        {item.address_detail && (
                                            <p className="text-xs text-gray-500 mb-1 flex items-start gap-1">
                                                <MapPin className="w-3 h-3 flex-shrink-0 mt-0.5" />
                                                <span>{item.address_detail}</span>
                                            </p>
                                        )}

                                        {item.deskripsi && (
                                            <p className="text-sm text-gray-600 line-clamp-2 mb-2">{item.deskripsi}</p>
                                        )}

                                        <div className="flex items-center gap-3 text-xs text-gray-400 mt-2 pt-2 border-t border-white/30">
                                            <span className={priCfg?.color}>▲ {priCfg?.label}</span>
                                            {item.tps_name && <span className="flex items-center gap-1"><Trash2 className="w-3 h-3" />{item.tps_name}</span>}
                                            {item.poin_diberikan && (
                                                <span className="ml-auto text-green-600 font-medium">+{item.poin_diberikan} poin</span>
                                            )}
                                            {item.resolved_at && (
                                                <span className="ml-auto text-gray-400">Selesai: {formatTanggal(item.resolved_at)}</span>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

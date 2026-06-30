import { useState } from 'react';
import { router } from '@inertiajs/react';
import {
    CheckCircle2, CheckCheck, XCircle, ClipboardList, User, MapPin, Trash2,
} from 'lucide-react';
import { PageProps } from '../../types/models';
import { STATUS_CONFIG } from '../../lib/status-config';

interface LaporanRow {
    id: number; kategori: string; kategori_label: string; deskripsi: string|null;
    address_detail: string|null; status: string; priority: number;
    poin_diberikan: number|null; created_at: string; verified_at: string|null;
    resolved_at: string|null; lat: number|null; lng: number|null;
    reporter_name: string; reporter_kecamatan: string|null;
    tps_name: string|null; verified_by_name: string|null;
}
interface Props extends PageProps {
    laporan: LaporanRow[]; filterStatus: string; filterKategori: string;
    flash?: { success?: string; error?: string };
}


const PRIORITY_BADGE = ['', 'text-gray-400', 'text-blue-500 font-bold', 'text-orange-500 font-bold', 'text-red-600 font-bold animate-pulse'];
const PRIORITY_LABEL = ['', 'Rendah', 'Normal', 'Tinggi', 'Darurat'];

function tgl(iso: string) {
    return new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function AdminLaporan({ auth, laporan, filterStatus, filterKategori, flash }: Props) {
    const [actionId, setActionId]  = useState<number | null>(null);
    const [actionType, setAction]  = useState<'resolve' | 'reject' | null>(null);
    const [poin, setPoin]          = useState('20');
    const [alasan, setAlasan]      = useState('');
    const [submitting, setSub]     = useState(false);

    function applyFilter(key: string, val: string) {
        router.get('/admin/laporan', { status: filterStatus, kategori: filterKategori, [key]: val }, { preserveScroll: true });
    }

    function handleVerify(id: number) {
        router.post(`/admin/laporan/${id}/verify`, {}, { preserveScroll: true });
    }

    function openAction(id: number, type: 'resolve' | 'reject') {
        setActionId(id); setAction(type); setPoin('20'); setAlasan('');
    }

    function submitAction() {
        if (!actionId || !actionType) return;
        setSub(true);
        const payload = actionType === 'resolve' ? { poin: parseInt(poin) } : { alasan };
        router.post(`/admin/laporan/${actionId}/${actionType}`, payload, {
            preserveScroll: true,
            onFinish: () => { setSub(false); setActionId(null); setAction(null); },
        });
    }

    const statuses = ['all', 'submitted', 'verified', 'in_progress', 'resolved', 'rejected'];
    const kategoriList = ['all', 'sampah_liar', 'tps_penuh', 'b3_terbuang', 'got_tersumbat', 'bangkai', 'lainnya'];
    const katLabels: Record<string, string> = { all: 'Semua', sampah_liar: 'Sampah Liar', tps_penuh: 'TPS Penuh', b3_terbuang: 'Limbah B3', got_tersumbat: 'Got', bangkai: 'Bangkai', lainnya: 'Lainnya' };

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
                        <span className="font-bold text-white">Semua Laporan</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <a
                            href={`/admin/export/laporan?status=${filterStatus}&kategori=${filterKategori}`}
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
                {/* Filters */}
                <div className="glass-light rounded-2xl p-4 mb-5">
                    <div className="flex flex-wrap gap-4">
                        <div>
                            <div className="text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wide">Status</div>
                            <div className="flex gap-1.5 flex-wrap">
                                {statuses.map(s => (
                                    <button
                                        key={s}
                                        onClick={() => applyFilter('status', s)}
                                        className={`text-xs px-3 py-1.5 rounded-full transition-colors font-medium ${
                                            filterStatus === s
                                                ? 'bg-gray-900 text-white'
                                                : 'bg-white/60 text-gray-600 hover:bg-white/80'
                                        }`}
                                    >
                                        {s === 'all' ? 'Semua' : (STATUS_CFG[s]?.label ?? s)}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div>
                            <div className="text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wide">Kategori</div>
                            <div className="flex gap-1.5 flex-wrap">
                                {kategoriList.map(k => (
                                    <button
                                        key={k}
                                        onClick={() => applyFilter('kategori', k)}
                                        className={`text-xs px-3 py-1.5 rounded-full transition-colors font-medium ${
                                            filterKategori === k
                                                ? 'bg-green-600 text-white'
                                                : 'bg-white/60 text-gray-600 hover:bg-white/80'
                                        }`}
                                    >
                                        {katLabels[k]}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="text-sm text-white/60 mb-3">{laporan.length} laporan ditemukan</div>

                {laporan.length === 0 ? (
                    <div className="glass-light rounded-2xl p-12 text-center text-gray-400">
                        <ClipboardList className="w-16 h-16 mx-auto mb-3 text-gray-400" />
                        <p>Tidak ada laporan yang sesuai filter</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {laporan.map(r => {
                            const sCfg = STATUS_CONFIG[r.status] ?? STATUS_CONFIG['submitted'];
                            return (
                                <div key={r.id} className="glass-light rounded-xl p-4">
                                    <div className="flex items-start justify-between mb-2 flex-wrap gap-2">
                                        <div className="flex items-center gap-2">
                                            <span className={`text-sm font-bold ${PRIORITY_BADGE[r.priority]}`}>▲</span>
                                            <span className="font-semibold text-gray-800">{r.kategori_label}</span>
                                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${sCfg.badge}`}>
                                                <sCfg.Icon className={`w-3.5 h-3.5 ${sCfg.iconClass} ${sCfg.spin ? 'animate-spin' : ''}`} />
                                                {sCfg.label}
                                            </span>
                                            {r.priority >= 3 && (
                                                <span className={`text-xs font-bold ${PRIORITY_BADGE[r.priority]}`}>
                                                    {PRIORITY_LABEL[r.priority]}
                                                </span>
                                            )}
                                        </div>
                                        <span className="text-xs text-gray-400">#{r.id} · {tgl(r.created_at)}</span>
                                    </div>

                                    <div className="grid sm:grid-cols-2 gap-x-6 gap-y-1 mb-3">
                                        <div className="text-xs text-gray-500 flex items-center gap-1">
                                            <User className="w-3 h-3 flex-shrink-0" />
                                            <span><strong>{r.reporter_name}</strong> · {r.reporter_kecamatan ?? '–'}</span>
                                        </div>
                                        {r.address_detail && (
                                            <div className="text-xs text-gray-500 flex items-center gap-1">
                                                <MapPin className="w-3 h-3 flex-shrink-0" />
                                                <span>{r.address_detail}</span>
                                            </div>
                                        )}
                                        {r.tps_name && (
                                            <div className="text-xs text-gray-500 flex items-center gap-1">
                                                <Trash2 className="w-3 h-3 flex-shrink-0" />
                                                <span>{r.tps_name}</span>
                                            </div>
                                        )}
                                        {r.deskripsi && (
                                            <div className="text-xs text-gray-600 sm:col-span-2 italic">"{r.deskripsi}"</div>
                                        )}
                                    </div>

                                    <div className="flex gap-2 flex-wrap">
                                        {r.status === 'submitted' && (
                                            <button
                                                onClick={() => handleVerify(r.id)}
                                                className="inline-flex items-center gap-1.5 text-xs bg-purple-100/80 hover:bg-purple-200/80 text-purple-700 px-3 py-1.5 rounded-lg transition-colors font-medium"
                                            >
                                                <CheckCircle2 className="w-3.5 h-3.5" /> Verifikasi
                                            </button>
                                        )}
                                        {['submitted', 'verified', 'in_progress'].includes(r.status) && (
                                            <button
                                                onClick={() => openAction(r.id, 'resolve')}
                                                className="inline-flex items-center gap-1.5 text-xs bg-green-100/80 hover:bg-green-200/80 text-green-700 px-3 py-1.5 rounded-lg transition-colors font-medium"
                                            >
                                                <CheckCheck className="w-3.5 h-3.5" /> Selesaikan
                                            </button>
                                        )}
                                        {['submitted', 'verified'].includes(r.status) && (
                                            <button
                                                onClick={() => openAction(r.id, 'reject')}
                                                className="inline-flex items-center gap-1.5 text-xs bg-red-50/80 hover:bg-red-100/80 text-red-600 px-3 py-1.5 rounded-lg transition-colors"
                                            >
                                                <XCircle className="w-3.5 h-3.5" /> Tolak
                                            </button>
                                        )}
                                        {r.poin_diberikan && (
                                            <span className="text-xs text-green-600 font-medium self-center ml-auto">+{r.poin_diberikan} poin diberikan</span>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Action Modal */}
            {actionId !== null && actionType !== null && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="glass-modal rounded-2xl w-full max-w-sm p-5 shadow-2xl">
                        <h3 className="font-bold text-lg mb-1 text-white flex items-center gap-2">
                            {actionType === 'resolve'
                                ? <><CheckCheck className="w-5 h-5 text-green-400" /> Selesaikan Laporan</>
                                : <><XCircle className="w-5 h-5 text-red-400" /> Tolak Laporan</>
                            }
                        </h3>
                        <p className="text-white/60 text-sm mb-4">Laporan #{actionId}</p>

                        {actionType === 'resolve' ? (
                            <div>
                                <label className="block text-sm font-medium text-white/80 mb-1">Poin untuk pelapor</label>
                                <input
                                    type="number"
                                    value={poin}
                                    onChange={e => setPoin(e.target.value)}
                                    min={0} max={100}
                                    className="glass-input w-full rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-green-400"
                                />
                            </div>
                        ) : (
                            <div>
                                <label className="block text-sm font-medium text-white/80 mb-1">Alasan penolakan</label>
                                <input
                                    type="text"
                                    value={alasan}
                                    onChange={e => setAlasan(e.target.value)}
                                    placeholder="Contoh: lokasi tidak ditemukan..."
                                    className="glass-input w-full rounded-lg px-3 py-2 text-sm text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-red-400"
                                />
                            </div>
                        )}

                        <div className="flex gap-2 mt-4">
                            <button
                                onClick={() => { setActionId(null); setAction(null); }}
                                className="flex-1 py-2.5 rounded-xl glass text-white/80 text-sm hover:bg-white/20 transition-colors"
                            >
                                Batal
                            </button>
                            <button
                                onClick={submitAction}
                                disabled={submitting}
                                className={`flex-1 py-2.5 rounded-xl text-white text-sm font-semibold disabled:opacity-50 transition-colors ${
                                    actionType === 'resolve' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'
                                }`}
                            >
                                {submitting ? 'Memproses...' : 'Konfirmasi'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

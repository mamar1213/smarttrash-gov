import { router } from '@inertiajs/react';
import { PageProps } from '../../types/models';

interface InstansiRow {
    id: number;
    name: string;
    email: string;
    instansi_nama: string | null;
    kecamatan: string | null;
    is_active: boolean;
    invoices_count: number;
    invoice_unpaid_count: number;
    invoice_overdue_count: number;
}

interface Props extends PageProps {
    instansi: InstansiRow[];
}

export default function InternalInstansi({ auth, instansi }: Props) {
    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-700">
            {/* Header */}
            <div className="px-4 pt-12 pb-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <img src="/images/smarttrash-icon-mark.svg" alt="SmartTrash" className="w-7 h-9" />
                        <div>
                            <h1 className="text-2xl font-bold text-white">Daftar Instansi</h1>
                            <p className="text-slate-400 text-sm">SmartTrash Gov — Panel Internal</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <a
                            href="/internal/settings"
                            className="text-sm text-slate-300 hover:text-white flex items-center gap-1 transition-colors"
                        >
                            ⚙️ Pengaturan
                        </a>
                        <button
                            onClick={() => router.post('/logout')}
                            className="text-sm bg-white/10 hover:bg-white/20 text-slate-200 px-3 py-1.5 rounded-lg transition-colors"
                        >
                            Keluar
                        </button>
                    </div>
                </div>
                <p className="text-slate-500 text-xs mt-2">{auth.user.name}</p>
            </div>

            {/* Stats */}
            <div className="px-4 mb-4 grid grid-cols-3 gap-3">
                <div className="bg-white/10 rounded-2xl p-3 text-center">
                    <p className="text-2xl font-bold text-white">{instansi.length}</p>
                    <p className="text-xs text-slate-300 mt-0.5">Total</p>
                </div>
                <div className="bg-white/10 rounded-2xl p-3 text-center">
                    <p className="text-2xl font-bold text-white">{instansi.filter(i => i.is_active).length}</p>
                    <p className="text-xs text-slate-300 mt-0.5">Aktif</p>
                </div>
                <div className="bg-red-500/20 rounded-2xl p-3 text-center">
                    <p className="text-2xl font-bold text-white">{instansi.reduce((s, i) => s + i.invoice_unpaid_count + i.invoice_overdue_count, 0)}</p>
                    <p className="text-xs text-slate-300 mt-0.5">Tagihan Pending</p>
                </div>
            </div>

            {/* Daftar */}
            <div className="px-4 pb-8 space-y-3">
                {instansi.length === 0 ? (
                    <div className="bg-white/10 rounded-2xl p-8 text-center">
                        <p className="text-white/60">Belum ada instansi terdaftar.</p>
                    </div>
                ) : instansi.map(row => (
                    <a
                        key={row.id}
                        href={`/internal/instansi/${row.id}`}
                        className="block bg-white rounded-2xl p-4 hover:shadow-md transition-shadow"
                    >
                        <div className="flex items-start justify-between gap-2 mb-2">
                            <div className="flex-1 min-w-0">
                                <p className="font-semibold text-gray-800 text-sm truncate">
                                    {row.instansi_nama ?? row.name}
                                </p>
                                <p className="text-xs text-gray-400 truncate">{row.email}</p>
                                {row.kecamatan && <p className="text-xs text-gray-400">📍 {row.kecamatan}</p>}
                            </div>
                            {!row.is_active && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-400 whitespace-nowrap">Nonaktif</span>
                            )}
                        </div>

                        <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
                            <span className="text-xs text-gray-400">{row.invoices_count} invoice</span>
                            {row.invoice_unpaid_count > 0 && (
                                <span className="text-xs px-1.5 py-0.5 bg-yellow-100 text-yellow-700 rounded-full font-medium">
                                    {row.invoice_unpaid_count} belum bayar
                                </span>
                            )}
                            {row.invoice_overdue_count > 0 && (
                                <span className="text-xs px-1.5 py-0.5 bg-red-100 text-red-600 rounded-full font-medium">
                                    {row.invoice_overdue_count} jatuh tempo
                                </span>
                            )}
                            <span className="ml-auto text-gray-300 text-sm">→</span>
                        </div>
                    </a>
                ))}
            </div>
        </div>
    );
}

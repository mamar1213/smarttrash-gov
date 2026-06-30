import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { PageProps } from '../../types/models';
import InfoPembayaran, { ChannelData, InvoiceData } from '../../components/InfoPembayaran';

interface Props extends PageProps {
    invoices: InvoiceData[];
    channels: ChannelData[];
    instansi_nama: string;
    flash?: { success?: string; error?: string };
}

const STATUS_ORDER: Record<string, number> = { unpaid: 0, overdue: 1, draft: 2, paid: 3, cancelled: 4 };

function StatusTab({ label, count, active, onClick }: { label: string; count: number; active: boolean; onClick: () => void }) {
    return (
        <button
            onClick={onClick}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                active ? 'bg-orange-500 text-white' : 'bg-white/60 text-gray-600 hover:bg-white/80'
            }`}
        >
            {label}
            {count > 0 && (
                <span className={`text-xs px-1.5 py-0.5 rounded-full ${active ? 'bg-white/20 text-white' : 'bg-gray-200 text-gray-600'}`}>
                    {count}
                </span>
            )}
        </button>
    );
}

export default function AdminBilling({ invoices, channels, instansi_nama, flash }: Props) {
    const [tab, setTab]             = useState<'unpaid' | 'all'>('unpaid');
    const [selectedId, setSelected] = useState<number | null>(
        invoices.find(i => i.status === 'unpaid' || i.status === 'overdue')?.id ?? null
    );

    const unpaid     = invoices.filter(i => i.status === 'unpaid' || i.status === 'overdue');
    const displayed  = tab === 'unpaid' ? unpaid : [...invoices].sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status]);
    const selected   = invoices.find(i => i.id === selectedId) ?? displayed[0] ?? null;

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-800 via-slate-700 to-slate-600">
            {/* Header */}
            <div className="px-4 pt-12 pb-4">
                <div className="flex items-center gap-3 mb-1">
                    <a href="/admin" className="text-slate-300 hover:text-white transition-colors text-sm">← Dashboard</a>
                </div>
                <h1 className="text-2xl font-bold text-white">Tagihan & Pembayaran</h1>
                <p className="text-slate-300 text-sm mt-0.5">{instansi_nama}</p>
            </div>

            {/* Flash */}
            {flash?.success && (
                <div className="mx-4 mb-4 p-3 bg-green-500/20 border border-green-400/30 rounded-xl text-green-300 text-sm flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                    {flash.success}
                </div>
            )}

            {/* Tab selector */}
            <div className="px-4 mb-4 flex gap-2">
                <StatusTab label="Belum Bayar" count={unpaid.length}      active={tab === 'unpaid'} onClick={() => setTab('unpaid')} />
                <StatusTab label="Semua"       count={invoices.length}    active={tab === 'all'}    onClick={() => setTab('all')} />
            </div>

            {displayed.length === 0 ? (
                <div className="mx-4 bg-white/10 backdrop-blur rounded-2xl p-8 text-center">
                    <CheckCircle2 className="w-14 h-14 mx-auto mb-3 text-green-400" />
                    <p className="text-white font-medium">Tidak ada tagihan tertunda</p>
                    <p className="text-slate-300 text-sm mt-1">Semua invoice sudah lunas.</p>
                </div>
            ) : (
                <div className="px-4 space-y-3 pb-4">
                    {/* Pilih invoice (jika lebih dari 1) */}
                    {displayed.length > 1 && (
                        <div className="space-y-2">
                            {displayed.map(inv => (
                                <button
                                    key={inv.id}
                                    onClick={() => setSelected(inv.id)}
                                    className={`w-full text-left p-3 rounded-xl flex items-center justify-between transition-all ${
                                        selectedId === inv.id
                                            ? 'bg-orange-500 text-white'
                                            : 'bg-white/10 text-white/80 hover:bg-white/20'
                                    }`}
                                >
                                    <div>
                                        <p className="text-xs font-mono opacity-70">{inv.nomor_invoice}</p>
                                        <p className="font-semibold text-sm">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(inv.total)}</p>
                                    </div>
                                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                                        selectedId === inv.id ? 'bg-white/20 text-white' :
                                        inv.status === 'paid' ? 'bg-green-400/20 text-green-300' :
                                        inv.status === 'overdue' ? 'bg-red-400/20 text-red-300' :
                                        'bg-yellow-400/20 text-yellow-300'
                                    }`}>
                                        {inv.status === 'paid' ? 'Lunas' : inv.status === 'overdue' ? 'Jatuh Tempo' : 'Belum Bayar'}
                                    </span>
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Detail pembayaran invoice terpilih */}
                    {selected && (
                        <InfoPembayaran
                            invoice={selected}
                            channels={channels}
                            instansiNama={instansi_nama}
                            uploadRoute={`/admin/invoices/${selected.id}/bukti-transfer`}
                        />
                    )}
                </div>
            )}
        </div>
    );
}

import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { PageProps } from '../../types/models';

interface Channel {
    id: number;
    jenis: string;
    label: string;
    nomor: string;
    atas_nama: string | null;
    urutan: number;
    is_active: boolean;
}

interface Props extends PageProps {
    channels: Channel[];
    flash?: { success?: string; error?: string };
}

const JENIS_OPTS = [
    { value: 'bank_transfer', label: 'Bank Transfer (BCA, Mandiri, dll)' },
    { value: 'dana',          label: 'DANA' },
    { value: 'ovo',           label: 'OVO' },
    { value: 'gopay',         label: 'GoPay' },
    { value: 'whatsapp',      label: 'WhatsApp' },
];

const PAYMENT_LOGO: Record<string, string> = {
    bca:     '/images/payment/bca.png',
    mandiri: '/images/payment/mandiri.png',
    dana:    '/images/payment/dana.png',
    gopay:   '/images/payment/gopay.png',
    whatsapp:'/images/payment/whatsapp.png',
};

function getLogoSrc(jenis: string, label: string): string | null {
    const labelKey = label.toLowerCase().replace(/\s+/g, '-');
    return PAYMENT_LOGO[labelKey] ?? PAYMENT_LOGO[jenis] ?? null;
}

function ChannelForm({
    initial,
    onSubmit,
    onCancel,
    submitLabel,
}: {
    initial?: Partial<Channel>;
    onSubmit: (data: Omit<Channel, 'id' | 'is_active'> & { is_active: boolean }) => void;
    onCancel: () => void;
    submitLabel: string;
}) {
    const { data, setData, processing } = useForm({
        jenis:     initial?.jenis     ?? 'bank_transfer',
        label:     initial?.label     ?? '',
        nomor:     initial?.nomor     ?? '',
        atas_nama: initial?.atas_nama ?? '',
        urutan:    initial?.urutan    ?? 0,
        is_active: initial?.is_active ?? true,
    });

    const isWa = data.jenis === 'whatsapp';

    return (
        <form
            onSubmit={e => { e.preventDefault(); onSubmit(data as any); }}
            className="space-y-3"
        >
            <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                    <label className="text-xs text-gray-500 block mb-1">Jenis</label>
                    <select
                        value={data.jenis}
                        onChange={e => setData('jenis', e.target.value)}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                    >
                        {JENIS_OPTS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                </div>
                <div>
                    <label className="text-xs text-gray-500 block mb-1">Label (tampil)</label>
                    <input
                        type="text"
                        placeholder="contoh: BCA"
                        value={data.label}
                        onChange={e => setData('label', e.target.value)}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                        required
                    />
                </div>
                <div>
                    <label className="text-xs text-gray-500 block mb-1">Urutan</label>
                    <input
                        type="number"
                        min={0}
                        value={data.urutan}
                        onChange={e => setData('urutan', +e.target.value)}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                    />
                </div>
                <div className="col-span-2">
                    <label className="text-xs text-gray-500 block mb-1">
                        {isWa ? 'Nomor WhatsApp (format: 628xxx)' : 'Nomor Rekening / Dompet'}
                    </label>
                    <input
                        type="text"
                        placeholder={isWa ? '6281234560000' : '1234567890'}
                        value={data.nomor}
                        onChange={e => setData('nomor', e.target.value)}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                        required
                    />
                </div>
                {!isWa && (
                    <div className="col-span-2">
                        <label className="text-xs text-gray-500 block mb-1">Atas Nama (opsional)</label>
                        <input
                            type="text"
                            placeholder="PT SmartTrash Nusantara"
                            value={data.atas_nama ?? ''}
                            onChange={e => setData('atas_nama', e.target.value)}
                            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                        />
                    </div>
                )}
                {initial?.id && (
                    <div className="col-span-2 flex items-center gap-2">
                        <input
                            type="checkbox"
                            id="is_active"
                            checked={data.is_active}
                            onChange={e => setData('is_active', e.target.checked)}
                            className="accent-orange-500"
                        />
                        <label htmlFor="is_active" className="text-sm text-gray-600">Aktif (tampil ke instansi)</label>
                    </div>
                )}
            </div>

            <div className="flex gap-2 pt-1">
                <button
                    type="submit"
                    disabled={processing}
                    className="flex-1 py-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
                >
                    {processing ? 'Menyimpan…' : submitLabel}
                </button>
                <button
                    type="button"
                    onClick={onCancel}
                    className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-600 text-sm rounded-lg transition-colors"
                >
                    Batal
                </button>
            </div>
        </form>
    );
}

export default function InternalSettings({ channels, flash }: Props) {
    const [showAdd, setShowAdd]     = useState(false);
    const [editId, setEditId]       = useState<number | null>(null);

    function handleAdd(data: any) {
        router.post('/internal/payment-channels', data, {
            onSuccess: () => setShowAdd(false),
        });
    }

    function handleEdit(id: number, data: any) {
        router.put(`/internal/payment-channels/${id}`, data, {
            onSuccess: () => setEditId(null),
        });
    }

    function handleDelete(id: number) {
        if (!confirm('Hapus kanal pembayaran ini?')) return;
        router.delete(`/internal/payment-channels/${id}`);
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-700">
            {/* Header */}
            <div className="px-4 pt-12 pb-4">
                <div className="flex items-center gap-3 mb-1">
                    <a href="/internal/instansi" className="text-slate-300 hover:text-white text-sm">← Instansi</a>
                </div>
                <h1 className="text-2xl font-bold text-white">Pengaturan Pembayaran</h1>
                <p className="text-slate-400 text-sm mt-0.5">Kelola kanal transfer manual untuk instansi</p>
            </div>

            {/* Flash */}
            {flash?.success && (
                <div className="mx-4 mb-4 p-3 bg-green-500/20 border border-green-400/30 rounded-xl text-green-300 text-sm">
                    ✅ {flash.success}
                </div>
            )}

            <div className="px-4 pb-8 space-y-4">
                {/* Daftar kanal */}
                <div className="space-y-3">
                    {channels.map(ch => (
                        <div key={ch.id} className="bg-white rounded-2xl p-4">
                            {editId === ch.id ? (
                                <ChannelForm
                                    initial={ch}
                                    onSubmit={data => handleEdit(ch.id, data)}
                                    onCancel={() => setEditId(null)}
                                    submitLabel="Simpan Perubahan"
                                />
                            ) : (
                                <div className="flex items-start gap-3">
                                    {getLogoSrc(ch.jenis, ch.label)
                                        ? <img src={getLogoSrc(ch.jenis, ch.label)!} alt={ch.label} className="w-12 h-8 object-contain flex-shrink-0 mt-0.5" />
                                        : <span className="w-12 h-8 flex items-center justify-center bg-gray-100 rounded text-xs font-bold text-gray-500 mt-0.5">{ch.label.slice(0,3).toUpperCase()}</span>
                                    }
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-0.5">
                                            <span className="font-semibold text-gray-800 text-sm">{ch.label}</span>
                                            {!ch.is_active && (
                                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-400">Nonaktif</span>
                                            )}
                                        </div>
                                        <p className="font-mono text-gray-700 text-sm">{ch.nomor}</p>
                                        {ch.atas_nama && <p className="text-xs text-gray-400">a.n. {ch.atas_nama}</p>}
                                        <p className="text-[10px] text-gray-300 mt-0.5">urutan {ch.urutan}</p>
                                    </div>
                                    <div className="flex gap-1.5 flex-shrink-0">
                                        <button
                                            onClick={() => setEditId(ch.id)}
                                            className="text-xs px-2.5 py-1 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => handleDelete(ch.id)}
                                            className="text-xs px-2.5 py-1 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors"
                                        >
                                            Hapus
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                {/* Tambah kanal */}
                {showAdd ? (
                    <div className="bg-white rounded-2xl p-4">
                        <p className="font-semibold text-gray-700 text-sm mb-3">Tambah Kanal Baru</p>
                        <ChannelForm
                            onSubmit={handleAdd}
                            onCancel={() => setShowAdd(false)}
                            submitLabel="Tambah Kanal"
                        />
                    </div>
                ) : (
                    <button
                        onClick={() => setShowAdd(true)}
                        className="w-full py-3 border-2 border-dashed border-white/20 text-white/60 hover:border-white/40 hover:text-white/80 rounded-2xl text-sm transition-colors"
                    >
                        + Tambah Kanal Pembayaran
                    </button>
                )}
            </div>
        </div>
    );
}

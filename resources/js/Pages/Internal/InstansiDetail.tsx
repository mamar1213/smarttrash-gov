import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { PageProps } from '../../types/models';
import InfoPembayaran, { ChannelData, InvoiceData } from '../../components/InfoPembayaran';

interface InstansiData {
    id: number;
    name: string;
    email: string;
    instansi_nama: string | null;
    kecamatan: string | null;
    phone: string | null;
    is_active: boolean;
    created_at: string;
}

interface Props extends PageProps {
    instansi: InstansiData;
    invoices: InvoiceData[];
    channels?: ChannelData[];
    flash?: { success?: string; error?: string };
}

const STATUS_COLOR: Record<string, string> = {
    paid:      'bg-green-100 text-green-700',
    unpaid:    'bg-yellow-100 text-yellow-700',
    overdue:   'bg-red-100 text-red-700',
    draft:     'bg-gray-100 text-gray-500',
    cancelled: 'bg-gray-100 text-gray-400',
};
const STATUS_LABEL: Record<string, string> = {
    paid: 'Lunas', unpaid: 'Belum Bayar', overdue: 'Jatuh Tempo', draft: 'Draft', cancelled: 'Dibatalkan',
};

function rupiah(n: number) {
    return 'Rp ' + n.toLocaleString('id-ID');
}

function CreateInvoiceForm({ userId }: { userId: number }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        items: [{ nama: 'Lisensi SmartTrash Gov', qty: 1, satuan: 'bulan', harga_satuan: 2500000, total: 2500000 }],
        diskon: 0,
        jatuh_tempo: '',
        catatan: '',
    });

    function updateItem(i: number, field: string, value: string | number) {
        const items = [...data.items] as any[];
        items[i] = { ...items[i], [field]: value };
        if (field === 'qty' || field === 'harga_satuan') {
            items[i].total = items[i].qty * items[i].harga_satuan;
        }
        setData('items', items);
    }

    function addItem() {
        setData('items', [...data.items, { nama: '', qty: 1, satuan: 'bulan', harga_satuan: 0, total: 0 }]);
    }

    function removeItem(i: number) {
        setData('items', data.items.filter((_, idx) => idx !== i));
    }

    const subtotal = data.items.reduce((s, it) => s + it.total, 0);

    function submit(e: React.FormEvent) {
        e.preventDefault();
        post(`/internal/instansi/${userId}/invoices`, { onSuccess: reset });
    }

    return (
        <form onSubmit={submit} className="space-y-3">
            <div className="space-y-2">
                {data.items.map((item, i) => (
                    <div key={i} className="grid grid-cols-12 gap-1.5 items-start">
                        <input
                            type="text"
                            placeholder="Nama item"
                            value={item.nama}
                            onChange={e => updateItem(i, 'nama', e.target.value)}
                            className="col-span-5 border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-orange-400"
                            required
                        />
                        <input
                            type="number"
                            min={0}
                            value={item.qty}
                            onChange={e => updateItem(i, 'qty', +e.target.value)}
                            className="col-span-1 border border-gray-200 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-orange-400"
                        />
                        <input
                            type="text"
                            placeholder="satuan"
                            value={item.satuan}
                            onChange={e => updateItem(i, 'satuan', e.target.value)}
                            className="col-span-2 border border-gray-200 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-orange-400"
                        />
                        <input
                            type="number"
                            min={0}
                            value={item.harga_satuan}
                            onChange={e => updateItem(i, 'harga_satuan', +e.target.value)}
                            className="col-span-3 border border-gray-200 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-orange-400"
                        />
                        <button type="button" onClick={() => removeItem(i)} className="col-span-1 text-red-400 hover:text-red-600 text-xs pt-1.5">✕</button>
                    </div>
                ))}
                <button type="button" onClick={addItem} className="text-xs text-orange-500 hover:underline">+ Tambah item</button>
            </div>

            <div className="grid grid-cols-2 gap-3">
                <div>
                    <label className="text-xs text-gray-500 block mb-1">Diskon (Rp)</label>
                    <input
                        type="number"
                        min={0}
                        value={data.diskon}
                        onChange={e => setData('diskon', +e.target.value)}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-orange-400"
                    />
                </div>
                <div>
                    <label className="text-xs text-gray-500 block mb-1">Jatuh Tempo</label>
                    <input
                        type="date"
                        value={data.jatuh_tempo}
                        onChange={e => setData('jatuh_tempo', e.target.value)}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-orange-400"
                        required
                    />
                </div>
                <div className="col-span-2">
                    <label className="text-xs text-gray-500 block mb-1">Catatan (opsional)</label>
                    <input
                        type="text"
                        placeholder="Periode layanan: Juli 2026"
                        value={data.catatan}
                        onChange={e => setData('catatan', e.target.value)}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-orange-400"
                    />
                </div>
            </div>

            <div className="flex items-center justify-between py-2 border-t border-dashed border-gray-200">
                <span className="text-sm text-gray-500">Total: <strong className="text-gray-800">{rupiah(subtotal - data.diskon)}</strong></span>
                <button
                    type="submit"
                    disabled={processing}
                    className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white text-sm rounded-lg disabled:opacity-50 transition-colors"
                >
                    {processing ? 'Membuat…' : 'Buat Invoice'}
                </button>
            </div>
        </form>
    );
}

export default function InstansiDetail({ instansi, invoices, channels = [], flash }: Props) {
    const [showInvoiceForm, setShowInvoiceForm] = useState(false);
    const [previewId, setPreviewId]             = useState<number | null>(null);

    const unpaidInvoice = invoices.find(i => i.status === 'unpaid' || i.status === 'overdue');
    const preview       = invoices.find(i => i.id === previewId);

    function confirmPayment(invoiceId: number) {
        if (!confirm('Konfirmasi pembayaran invoice ini sebagai LUNAS?')) return;
        router.post(`/internal/invoices/${invoiceId}/confirm`);
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-700">
            {/* Header */}
            <div className="px-4 pt-12 pb-4">
                <a href="/internal/instansi" className="text-slate-300 hover:text-white text-sm">← Daftar Instansi</a>
                <h1 className="text-2xl font-bold text-white mt-2">{instansi.instansi_nama ?? instansi.name}</h1>
                <p className="text-slate-400 text-sm">{instansi.email}</p>
            </div>

            {/* Flash */}
            {flash?.success && (
                <div className="mx-4 mb-3 p-3 bg-green-500/20 border border-green-400/30 rounded-xl text-green-300 text-sm">
                    ✅ {flash.success}
                </div>
            )}

            <div className="px-4 pb-8 space-y-4">
                {/* Info instansi */}
                <div className="bg-white rounded-2xl p-4 grid grid-cols-2 gap-3 text-sm">
                    <div>
                        <p className="text-xs text-gray-400">PIC</p>
                        <p className="font-medium text-gray-800">{instansi.name}</p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-400">Wilayah</p>
                        <p className="font-medium text-gray-800">{instansi.kecamatan ?? '-'}</p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-400">Telepon</p>
                        <p className="font-medium text-gray-800">{instansi.phone ?? '-'}</p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-400">Bergabung</p>
                        <p className="font-medium text-gray-800">{instansi.created_at}</p>
                    </div>
                </div>

                {/* Buat invoice baru */}
                <div className="bg-white rounded-2xl p-4">
                    <div className="flex items-center justify-between mb-3">
                        <p className="font-semibold text-gray-800 text-sm">Invoice</p>
                        <button
                            onClick={() => setShowInvoiceForm(v => !v)}
                            className="text-xs px-3 py-1.5 bg-orange-50 text-orange-600 hover:bg-orange-100 rounded-lg transition-colors font-medium"
                        >
                            {showInvoiceForm ? 'Tutup' : '+ Buat Invoice'}
                        </button>
                    </div>

                    {showInvoiceForm && (
                        <div className="mb-4 p-3 bg-gray-50 rounded-xl">
                            <CreateInvoiceForm userId={instansi.id} />
                        </div>
                    )}

                    {invoices.length === 0 ? (
                        <p className="text-sm text-gray-400 text-center py-4">Belum ada invoice</p>
                    ) : (
                        <div className="space-y-2">
                            {invoices.map(inv => (
                                <div key={inv.id} className="border border-gray-100 rounded-xl p-3">
                                    <div className="flex items-start justify-between gap-2 mb-2">
                                        <div>
                                            <p className="text-xs font-mono text-gray-400">{inv.nomor_invoice}</p>
                                            <p className="font-semibold text-gray-800 text-sm">{rupiah(inv.total)}</p>
                                            {inv.catatan && <p className="text-xs text-gray-400">{inv.catatan}</p>}
                                        </div>
                                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLOR[inv.status]}`}>
                                            {STATUS_LABEL[inv.status]}
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-2 flex-wrap">
                                        {inv.bukti_transfer_url && (
                                            <a
                                                href={inv.bukti_transfer_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-xs px-2 py-1 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100"
                                            >
                                                📎 Lihat Bukti
                                            </a>
                                        )}
                                        {(inv.status === 'unpaid' || inv.status === 'overdue') && (
                                            <>
                                                <button
                                                    onClick={() => confirmPayment(inv.id)}
                                                    className="text-xs px-2 py-1 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors"
                                                >
                                                    ✅ Konfirmasi Lunas
                                                </button>
                                                {channels.length > 0 && (
                                                    <button
                                                        onClick={() => setPreviewId(previewId === inv.id ? null : inv.id)}
                                                        className="text-xs px-2 py-1 bg-gray-50 text-gray-500 rounded-lg hover:bg-gray-100 transition-colors"
                                                    >
                                                        👁 Preview Klien
                                                    </button>
                                                )}
                                            </>
                                        )}
                                    </div>

                                    {/* Preview tampilan klien */}
                                    {previewId === inv.id && preview && channels.length > 0 && (
                                        <div className="mt-3 p-3 bg-gray-50 rounded-xl">
                                            <p className="text-xs text-gray-400 mb-2">Preview tampilan klien:</p>
                                            <InfoPembayaran
                                                invoice={preview}
                                                channels={channels}
                                                instansiNama={instansi.instansi_nama ?? instansi.name}
                                                uploadRoute={`/admin/invoices/${preview.id}/bukti-transfer`}
                                            />
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Navigasi */}
                <a
                    href="/internal/settings"
                    className="flex items-center gap-3 bg-white/10 hover:bg-white/20 rounded-2xl p-4 text-white transition-colors"
                >
                    <span className="text-2xl">⚙️</span>
                    <div>
                        <p className="font-medium text-sm">Pengaturan Kanal Pembayaran</p>
                        <p className="text-xs text-slate-300">Ubah nomor rekening tanpa redeploy</p>
                    </div>
                    <span className="ml-auto text-slate-300">→</span>
                </a>
            </div>
        </div>
    );
}

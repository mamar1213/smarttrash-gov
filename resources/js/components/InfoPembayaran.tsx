import { useRef, useState } from 'react';
import { router } from '@inertiajs/react';
import { Landmark, Wallet, Info, AlertCircle, Calendar, CheckCircle2, Paperclip, Upload } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

// ── Types ─────────────────────────────────────────────────────────

export interface InvoiceItem {
    nama: string;
    qty: number;
    satuan: string;
    harga_satuan: number;
    total: number;
}

export interface InvoiceData {
    id: number;
    nomor_invoice: string;
    items: InvoiceItem[];
    subtotal: number;
    diskon: number;
    total: number;
    status: string;
    jatuh_tempo: string;
    bukti_transfer_url: string | null;
    catatan: string | null;
}

export interface ChannelData {
    id: number;
    jenis: 'bank_transfer' | 'dana' | 'ovo' | 'gopay' | 'whatsapp';
    label: string;
    nomor: string;
    atas_nama: string | null;
}

interface Props {
    invoice: InvoiceData;
    channels: ChannelData[];
    instansiNama: string;
    uploadRoute: string;
}

// ── Helpers ───────────────────────────────────────────────────────

const JENIS_FALLBACK_ICON: Record<string, { Icon: LucideIcon; cls: string }> = {
    bank_transfer: { Icon: Landmark, cls: 'text-slate-500' },
    dana:          { Icon: Wallet,   cls: 'text-blue-500'  },
    ovo:           { Icon: Wallet,   cls: 'text-purple-500' },
    gopay:         { Icon: Wallet,   cls: 'text-green-600' },
};

function getPaymentLogo(jenis: string, label: string): string | null {
    const labelKey = label.toLowerCase().replace(/\s+/g, '-');
    const byLabel: Record<string, string> = {
        bca:     '/images/payment/bca.png',
        mandiri: '/images/payment/mandiri.png',
    };
    const byJenis: Record<string, string> = {
        dana:      '/images/payment/dana.png',
        gopay:     '/images/payment/gopay.png',
        whatsapp:  '/images/payment/whatsapp.png',
    };
    return byLabel[labelKey] ?? byJenis[jenis] ?? null;
}

function PaymentLogo({ jenis, label }: { jenis: string; label: string }) {
    const src = getPaymentLogo(jenis, label);
    if (src) {
        return (
            <img
                src={src}
                alt={label}
                className="w-12 h-8 object-contain flex-shrink-0"
            />
        );
    }
    const fallback = JENIS_FALLBACK_ICON[jenis];
    if (fallback) {
        return (
            <div className="w-12 h-8 flex items-center justify-center flex-shrink-0">
                <fallback.Icon className={`w-6 h-6 ${fallback.cls}`} />
            </div>
        );
    }
    return (
        <span className="w-12 h-8 flex items-center justify-center bg-gray-200 rounded text-xs font-bold text-gray-600 flex-shrink-0">
            {label.slice(0, 3).toUpperCase()}
        </span>
    );
}

function rupiah(n: number): string {
    return 'Rp ' + n.toLocaleString('id-ID');
}

function formatTanggal(s: string): string {
    return new Date(s).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
}

function isOverdue(jatuh_tempo: string): boolean {
    return new Date(jatuh_tempo) < new Date();
}

// ── Copy button ───────────────────────────────────────────────────

function CopyButton({ text }: { text: string }) {
    const [copied, setCopied] = useState(false);

    async function copy() {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    }

    return (
        <button
            onClick={copy}
            className="text-xs px-2 py-0.5 rounded-full bg-orange-100 text-orange-600 hover:bg-orange-200 transition-colors font-medium"
        >
            {copied ? '✓ Disalin' : 'Salin'}
        </button>
    );
}

// ── Main Component ────────────────────────────────────────────────

export default function InfoPembayaran({ invoice, channels, instansiNama, uploadRoute }: Props) {
    const fileRef     = useRef<HTMLInputElement>(null);
    const [uploading, setUploading] = useState(false);
    const [fileName, setFileName]   = useState<string | null>(null);

    const transferChannels = channels.filter(c => c.jenis !== 'whatsapp');
    const waChannel        = channels.find(c => c.jenis === 'whatsapp');
    const sudahJatuhTempo  = isOverdue(invoice.jatuh_tempo);

    // WhatsApp pesan template
    const waMsg = encodeURIComponent(
        `Halo Admin SmartTrash,\n\nSaya ingin mengkonfirmasi pembayaran:\nNomor Invoice: ${invoice.nomor_invoice}\nNama Instansi: ${instansiNama}\nTotal Tagihan: ${rupiah(invoice.total)}\n\nMohon dikonfirmasi. Terima kasih.`
    );
    const waUrl = waChannel ? `https://wa.me/${waChannel.nomor}?text=${waMsg}` : null;

    function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        setFileName(file?.name ?? null);
    }

    function handleUpload(e: React.FormEvent) {
        e.preventDefault();
        const file = fileRef.current?.files?.[0];
        if (!file) return;

        const form = new FormData();
        form.append('bukti', file);

        setUploading(true);
        router.post(uploadRoute, form as any, {
            forceFormData: true,
            onFinish: () => setUploading(false),
        });
    }

    return (
        <div className="space-y-4">
            {/* Ringkasan invoice */}
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                <div className="px-4 pt-4 pb-2 border-b border-gray-100 flex items-start justify-between gap-2">
                    <div>
                        <p className="text-xs text-gray-400 font-mono">{invoice.nomor_invoice}</p>
                        <p className="font-semibold text-gray-800 mt-0.5">Invoice Langganan</p>
                        {invoice.catatan && (
                            <p className="text-xs text-gray-500 mt-0.5">{invoice.catatan}</p>
                        )}
                    </div>
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-full whitespace-nowrap ${
                        invoice.status === 'paid'     ? 'bg-green-100 text-green-700' :
                        invoice.status === 'overdue'  ? 'bg-red-100 text-red-700'    :
                        invoice.status === 'cancelled'? 'bg-gray-100 text-gray-500'  :
                        'bg-yellow-100 text-yellow-700'
                    }`}>
                        {invoice.status === 'paid'      ? 'Lunas'      :
                         invoice.status === 'overdue'   ? 'Jatuh Tempo':
                         invoice.status === 'cancelled' ? 'Dibatalkan' : 'Belum Bayar'}
                    </span>
                </div>

                {/* Rincian item */}
                <div className="px-4 py-3 space-y-1.5">
                    {invoice.items.map((item, i) => (
                        <div key={i} className="flex justify-between text-sm">
                            <span className="text-gray-600">{item.nama} <span className="text-gray-400">({item.qty} {item.satuan})</span></span>
                            <span className="text-gray-800 font-medium">{rupiah(item.total)}</span>
                        </div>
                    ))}
                    {invoice.diskon > 0 && (
                        <div className="flex justify-between text-sm text-green-600">
                            <span>Diskon</span>
                            <span>-{rupiah(invoice.diskon)}</span>
                        </div>
                    )}
                </div>

                <div className="mx-4 border-t border-dashed border-gray-200 py-3 flex justify-between items-center">
                    <span className="text-sm font-semibold text-gray-700">Total Tagihan</span>
                    <span className="text-lg font-bold text-orange-600">{rupiah(invoice.total)}</span>
                </div>

                <div className={`px-4 pb-4 text-xs flex items-center gap-1.5 ${sudahJatuhTempo ? 'text-red-500' : 'text-gray-400'}`}>
                    {sudahJatuhTempo
                        ? <AlertCircle className="w-3.5 h-3.5 text-red-500 flex-shrink-0" />
                        : <Calendar className="w-3.5 h-3.5 flex-shrink-0" />
                    }
                    Jatuh tempo: {formatTanggal(invoice.jatuh_tempo)}
                    {sudahJatuhTempo && ' — sudah melewati batas pembayaran'}
                </div>
            </div>

            {invoice.status !== 'paid' && invoice.status !== 'cancelled' && (<>

                {/* Kanal transfer */}
                {transferChannels.length > 0 && (
                    <div className="bg-white rounded-2xl shadow-sm p-4">
                        <p className="text-sm font-semibold text-gray-700 mb-3">Pilihan Transfer</p>
                        <div className="space-y-3">
                            {transferChannels.map(ch => (
                                <div key={ch.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                                    <PaymentLogo jenis={ch.jenis} label={ch.label} />
                                    <div className="flex-1 min-w-0">
                                        <p className="font-mono font-semibold text-gray-800 text-sm">{ch.nomor}</p>
                                        {ch.atas_nama && (
                                            <p className="text-xs text-gray-500">a.n. {ch.atas_nama}</p>
                                        )}
                                    </div>
                                    <CopyButton text={ch.nomor} />
                                </div>
                            ))}
                        </div>

                        <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-700 leading-relaxed flex items-start gap-2">
                            <Info className="w-3.5 h-3.5 text-blue-500 flex-shrink-0 mt-0.5" />
                            <span>Cantumkan <strong>{invoice.nomor_invoice}</strong> pada kolom keterangan/berita transfer.</span>
                        </div>
                    </div>
                )}

                {/* Upload bukti */}
                <div className="bg-white rounded-2xl shadow-sm p-4">
                    <p className="text-sm font-semibold text-gray-700 mb-1">Upload Bukti Transfer</p>
                    <p className="text-xs text-gray-400 mb-3">Format: JPEG, PNG, atau PDF · Maks 5 MB</p>

                    {invoice.bukti_transfer_url && (
                        <div className="mb-3 p-2 bg-green-50 border border-green-200 rounded-xl text-xs text-green-700 flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
                            <span>Bukti sudah diunggah — menunggu konfirmasi admin.</span>
                            <a
                                href={invoice.bukti_transfer_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="underline ml-auto whitespace-nowrap"
                            >
                                Lihat
                            </a>
                        </div>
                    )}

                    <form onSubmit={handleUpload}>
                        <label className="block cursor-pointer">
                            <div className="border-2 border-dashed border-gray-200 hover:border-orange-300 rounded-xl p-4 text-center transition-colors">
                                <Paperclip className="w-6 h-6 mx-auto mb-1 text-gray-400" />
                                <span className="text-sm text-gray-500">
                                    {fileName ?? (invoice.bukti_transfer_url ? 'Ganti bukti transfer' : 'Klik atau seret file ke sini')}
                                </span>
                            </div>
                            <input
                                ref={fileRef}
                                type="file"
                                accept="image/jpeg,image/jpg,image/png,application/pdf"
                                className="hidden"
                                onChange={handleFileChange}
                            />
                        </label>

                        <button
                            type="submit"
                            disabled={!fileName || uploading}
                            className="mt-3 w-full py-2.5 rounded-xl text-sm font-medium bg-orange-500 text-white disabled:opacity-40 disabled:cursor-not-allowed hover:bg-orange-600 transition-colors"
                        >
                            {uploading
                                ? 'Mengunggah…'
                                : <span className="inline-flex items-center gap-1.5"><Upload className="w-4 h-4" /> Kirim Bukti Transfer</span>
                            }
                        </button>
                    </form>
                </div>

                {/* WhatsApp konfirmasi */}
                {waUrl && (
                    <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 w-full p-4 bg-[#25D366] hover:bg-[#1ebe5d] text-white rounded-2xl transition-colors"
                    >
                        <img src="/images/payment/whatsapp.png" alt="WhatsApp" className="w-8 h-8 object-contain flex-shrink-0" />
                        <div className="flex-1">
                            <p className="font-semibold text-sm">Konfirmasi via WhatsApp</p>
                            <p className="text-xs text-white/80">Pesan template sudah disiapkan otomatis</p>
                        </div>
                        <span className="text-lg">→</span>
                    </a>
                )}
            </>)}
        </div>
    );
}

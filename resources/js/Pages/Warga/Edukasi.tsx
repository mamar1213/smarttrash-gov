import { useState } from 'react';
import { router } from '@inertiajs/react';
import {
    Leaf, Recycle, Biohazard, Trash2, Lightbulb, Trophy,
    type LucideIcon,
} from 'lucide-react';
import { PageProps } from '../../types/models';

// ── Types ─────────────────────────────────────────────────────────

interface KategoriSampah {
    id: string;
    label: string;
    warna: 'green' | 'blue' | 'red' | 'gray';
    deskripsi: string;
    contoh: string[];
    cara_buang: string;
    fakta: string;
}

interface Tip {
    tip: string;
}

const KATEGORI_ICON: Record<string, LucideIcon> = {
    organik:   Leaf,
    anorganik: Recycle,
    b3:        Biohazard,
    residu:    Trash2,
};

const KATEGORI_ICON_CLASS: Record<string, string> = {
    organik:   'text-green-400',
    anorganik: 'text-blue-400',
    b3:        'text-red-400',
    residu:    'text-gray-400',
};

interface Props extends PageProps {
    kategori: KategoriSampah[];
    tips: Tip[];
}

// ── Palette ───────────────────────────────────────────────────────

const PALETTE: Record<string, { border: string; badge: string; dot: string; ring: string }> = {
    green: {
        border: 'border-green-400/40 hover:border-green-400/70',
        badge:  'bg-green-600 text-white',
        dot:    'bg-green-400',
        ring:   'ring-green-400/60',
    },
    blue: {
        border: 'border-blue-400/40 hover:border-blue-400/70',
        badge:  'bg-blue-600 text-white',
        dot:    'bg-blue-400',
        ring:   'ring-blue-400/60',
    },
    red: {
        border: 'border-red-400/40 hover:border-red-400/70',
        badge:  'bg-red-600 text-white',
        dot:    'bg-red-400',
        ring:   'ring-red-400/60',
    },
    gray: {
        border: 'border-gray-400/40 hover:border-gray-400/70',
        badge:  'bg-gray-600 text-white',
        dot:    'bg-gray-400',
        ring:   'ring-gray-400/60',
    },
};

// ── Component ─────────────────────────────────────────────────────

export default function Edukasi({ auth, kategori, tips }: Props) {
    const [aktif, setAktif] = useState<string | null>(null);

    const selectedKat = kategori.find(k => k.id === aktif) ?? null;

    return (
        <div
            className="min-h-screen"
            style={{ background: 'linear-gradient(135deg, #064e3b 0%, #065f46 35%, #047857 65%, #0f766e 100%)' }}
        >
            {/* Navbar */}
            <nav className="glass-dark px-4 py-3 flex items-center justify-between sticky top-0 z-10">
                <div className="flex items-center gap-3">
                    <a href="/warga" className="text-white/70 hover:text-white text-sm">← Dashboard</a>
                    <span className="text-white/30">|</span>
                    <span className="font-semibold text-white">Edukasi Sampah</span>
                </div>
                <button
                    onClick={() => router.post('/logout')}
                    className="glass text-xs text-white px-2 py-1 rounded-lg hover:bg-white/20 transition-colors"
                >
                    Keluar
                </button>
            </nav>

            {/* Hero */}
            <div className="text-white px-4 py-10 text-center relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-emerald-900/40 to-transparent pointer-events-none" />
                <div className="relative z-10">
                    <Recycle className="w-12 h-12 mx-auto mb-3 text-white" />
                    <h1 className="text-2xl font-bold mb-2">Panduan Pemilahan Sampah</h1>
                    <p className="text-green-200/80 text-sm max-w-md mx-auto">
                        Pilah sampah dengan benar untuk menjaga Surabaya tetap bersih dan lingkungan tetap sehat.
                    </p>
                    <a
                        href="/warga/kuis"
                        className="inline-block mt-5 glass text-white font-semibold px-5 py-2 rounded-full text-sm hover:bg-white/20 transition-colors"
                    >
                        Uji Pengetahuan → Kuis Berhadiah Poin
                    </a>
                </div>
            </div>

            <div className="max-w-4xl mx-auto px-4 py-8">
                {/* Kategori Cards */}
                <h2 className="text-lg font-bold text-white mb-4">Kategori Sampah</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
                    {kategori.map(k => {
                        const p = PALETTE[k.warna];
                        const isAktif = aktif === k.id;
                        const KIcon = KATEGORI_ICON[k.id] ?? Leaf;
                        return (
                            <button
                                key={k.id}
                                onClick={() => setAktif(isAktif ? null : k.id)}
                                className={`glass rounded-2xl border-2 p-4 text-left transition-all ${p.border} ${isAktif ? `ring-2 ring-offset-2 ring-offset-transparent ${p.ring} shadow-lg` : 'hover:shadow-lg'}`}
                            >
                                <KIcon className={`w-8 h-8 mb-2 ${KATEGORI_ICON_CLASS[k.id] ?? 'text-white/70'}`} />
                                <div className={`inline-block text-xs font-bold px-2 py-0.5 rounded-full mb-2 ${p.badge}`}>
                                    {k.label}
                                </div>
                                <p className="text-xs text-white/70 leading-snug line-clamp-2">{k.deskripsi}</p>
                            </button>
                        );
                    })}
                </div>

                {/* Detail Panel */}
                {selectedKat && (() => {
                    const DetailIcon = KATEGORI_ICON[selectedKat.id] ?? Leaf;
                    return (
                    <div className={`glass-light rounded-2xl border-2 p-6 mb-8 transition-all ${PALETTE[selectedKat.warna].border}`}>
                        <div className="flex items-center gap-3 mb-4">
                            <DetailIcon className={`w-10 h-10 ${KATEGORI_ICON_CLASS[selectedKat.id] ?? 'text-gray-400'}`} />
                            <div>
                                <span className={`inline-block text-sm font-bold px-3 py-1 rounded-full ${PALETTE[selectedKat.warna].badge}`}>
                                    Sampah {selectedKat.label}
                                </span>
                                <p className="text-gray-600 text-sm mt-1">{selectedKat.deskripsi}</p>
                            </div>
                        </div>

                        <div className="grid md:grid-cols-3 gap-4">
                            <div className="bg-white/60 backdrop-blur-sm rounded-xl p-4 border border-white/50">
                                <div className="font-semibold text-gray-700 text-sm mb-3">Contoh Sampah</div>
                                <ul className="space-y-1.5">
                                    {selectedKat.contoh.map(c => (
                                        <li key={c} className="flex items-center gap-2 text-sm text-gray-600">
                                            <span className={`w-2 h-2 rounded-full flex-shrink-0 ${PALETTE[selectedKat.warna].dot}`} />
                                            {c}
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="bg-white/60 backdrop-blur-sm rounded-xl p-4 border border-white/50">
                                <div className="font-semibold text-gray-700 text-sm mb-3">Cara Membuang</div>
                                <p className="text-sm text-gray-600 leading-relaxed">{selectedKat.cara_buang}</p>
                            </div>

                            <div className="bg-white/60 backdrop-blur-sm rounded-xl p-4 border border-white/50 border-l-4 border-l-yellow-400">
                                <div className="font-semibold text-gray-700 text-sm mb-2 flex items-center gap-1.5">
                                        <Lightbulb className="w-4 h-4 text-yellow-500" /> Tahukah Kamu?
                                    </div>
                                <p className="text-sm text-gray-600 leading-relaxed italic">{selectedKat.fakta}</p>
                            </div>
                        </div>

                        <button
                            onClick={() => setAktif(null)}
                            className="mt-4 text-xs text-gray-400 hover:text-gray-600"
                        >
                            Tutup ✕
                        </button>
                    </div>
                    );
                })()}

                {/* Visual Panduan Warna */}
                <div className="glass-light rounded-2xl p-5 mb-8">
                    <h3 className="font-semibold text-gray-700 mb-4 flex items-center gap-2">
                        <Trash2 className="w-4 h-4 text-gray-500" /> Panduan Warna Tempat Sampah
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {[
                            { warna: 'bg-green-500',  label: 'Hijau',  jenis: 'Sampah Organik' },
                            { warna: 'bg-blue-500',   label: 'Biru',   jenis: 'Sampah Anorganik' },
                            { warna: 'bg-red-500',    label: 'Merah',  jenis: 'Sampah B3' },
                            { warna: 'bg-gray-700',   label: 'Hitam',  jenis: 'Sampah Residu' },
                        ].map(item => (
                            <div key={item.label} className="flex flex-col items-center text-center gap-2">
                                <div className={`w-14 h-14 rounded-xl ${item.warna} flex items-center justify-center shadow-lg`}>
                                    <Trash2 className="w-7 h-7 text-white" />
                                </div>
                                <div className="text-xs font-semibold text-gray-700">{item.label}</div>
                                <div className="text-xs text-gray-500">{item.jenis}</div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Tips Harian */}
                <h2 className="text-lg font-bold text-white mb-4">Tips Harian</h2>
                <div className="space-y-3 mb-8">
                    {tips.map((tip, i) => (
                        <div key={i} className="flex items-start gap-3 glass-light rounded-xl p-4">
                            <Lightbulb className="w-6 h-6 text-amber-400 flex-shrink-0 mt-0.5" />
                            <p className="text-sm text-gray-700 leading-relaxed">{tip.tip}</p>
                        </div>
                    ))}
                </div>

                {/* CTA Kuis */}
                <div className="glass rounded-2xl p-6 text-white text-center">
                    <Trophy className="w-10 h-10 mx-auto mb-2 text-amber-400" />
                    <h3 className="text-lg font-bold mb-1">Sudah Paham? Uji Sekarang!</h3>
                    <p className="text-white/70 text-sm mb-4">
                        Ikuti kuis 7 soal dan menangkan hingga <strong className="text-white">90 poin</strong> untuk ditukar hadiah.
                    </p>
                    <a
                        href="/warga/kuis"
                        className="inline-block bg-white text-green-700 font-bold px-6 py-2.5 rounded-full hover:bg-green-50 transition-colors shadow"
                    >
                        Mulai Kuis →
                    </a>
                </div>
            </div>
        </div>
    );
}

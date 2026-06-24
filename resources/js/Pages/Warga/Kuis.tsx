import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import { PageProps } from '../../types/models';

// ── Types ─────────────────────────────────────────────────────────

interface Soal {
    id: number;
    soal: string;
    pilihan: Record<string, string>;
}

interface DetailHasil {
    id: number;
    soal: string;
    benar: boolean;
    jawaban_user: string | null;
    jawaban_benar: string;
    label_benar: string;
    penjelasan: string;
}

interface HasilKuis {
    benar: number;
    total: number;
    persen: number;
    poin: number;
    sempurna: boolean;
    detail: DetailHasil[];
}

interface Props extends PageProps {
    soal: Soal[];
    totalPoin: number;
    kuisSelesai: number;
    hasil: HasilKuis | null;
}

// ── Helpers ───────────────────────────────────────────────────────

function getGrade(persen: number): { label: string; emoji: string; warna: string } {
    if (persen === 100) return { label: 'Sempurna!',    emoji: '🏆', warna: 'text-yellow-400' };
    if (persen >= 80)  return { label: 'Luar Biasa!',  emoji: '🌟', warna: 'text-green-400' };
    if (persen >= 60)  return { label: 'Bagus!',        emoji: '👍', warna: 'text-blue-400' };
    if (persen >= 40)  return { label: 'Lumayan',       emoji: '📚', warna: 'text-orange-400' };
    return               { label: 'Perlu Belajar Lagi', emoji: '💪', warna: 'text-red-400' };
}

// ── Component ─────────────────────────────────────────────────────

export default function Kuis({ auth, soal, totalPoin, kuisSelesai, hasil }: Props) {
    const [phase, setPhase]       = useState<'intro' | 'playing' | 'review'>(hasil ? 'review' : 'intro');
    const [current, setCurrent]   = useState(0);
    const [answers, setAnswers]   = useState<Record<number, string>>({});
    const [submitting, setSubmitting] = useState(false);

    // Inertia tidak re-mount komponen saat redirect ke URL yang sama,
    // jadi useState initial value tidak berubah. useEffect mendeteksi
    // perubahan prop `hasil` dan pindah ke phase review.
    useEffect(() => {
        if (hasil) {
            setPhase('review');
        }
    }, [hasil]);

    const currentSoal = soal[current];
    const totalSoal   = soal.length;
    const progress    = ((current + 1) / totalSoal) * 100;
    const semuaDijawab = Object.keys(answers).length === totalSoal;

    function pilihJawaban(soalId: number, pilihan: string) {
        setAnswers(prev => ({ ...prev, [soalId]: pilihan }));
    }

    function next() {
        if (current < totalSoal - 1) setCurrent(c => c + 1);
    }

    function prev() {
        if (current > 0) setCurrent(c => c - 1);
    }

    function submit() {
        if (!semuaDijawab) return;
        setSubmitting(true);
        router.post('/warga/kuis/submit', { jawaban: answers }, {
            onFinish: () => setSubmitting(false),
        });
    }

    function ulangi() {
        setPhase('intro');
        setCurrent(0);
        setAnswers({});
        router.get('/warga/kuis', {}, { replace: true });
    }

    // ── Intro screen ──────────────────────────────────────────────
    if (phase === 'intro') {
        return (
            <Layout auth={auth} title="Kuis Sampah">
                <div className="max-w-xl mx-auto px-4 py-10">
                    <div className="glass-light rounded-3xl overflow-hidden shadow-2xl">
                        {/* Header */}
                        <div className="bg-gradient-to-br from-purple-600 to-violet-700 p-8 text-white text-center relative overflow-hidden">
                            <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />
                            <div className="text-6xl mb-3 relative z-10">🧠</div>
                            <h1 className="text-2xl font-bold mb-1 relative z-10">Kuis Pemilahan Sampah</h1>
                            <p className="text-purple-200 text-sm relative z-10">Uji pengetahuan dan raih poin!</p>
                        </div>

                        <div className="p-6">
                            {/* Info */}
                            <div className="grid grid-cols-3 gap-3 mb-6">
                                {[
                                    { label: 'Soal', value: `${totalSoal} soal`, emoji: '📝' },
                                    { label: 'Poin Max', value: '90 poin', emoji: '🏆' },
                                    { label: 'Sudah Main', value: `${kuisSelesai}×`, emoji: '🔄' },
                                ].map(item => (
                                    <div key={item.label} className="bg-white/50 backdrop-blur-sm border border-white/60 rounded-xl p-3 text-center">
                                        <div className="text-xl mb-1">{item.emoji}</div>
                                        <div className="font-bold text-gray-800 text-sm">{item.value}</div>
                                        <div className="text-xs text-gray-400">{item.label}</div>
                                    </div>
                                ))}
                            </div>

                            {/* Poin saat ini */}
                            <div className="flex items-center gap-3 bg-green-50/80 border border-green-200/60 rounded-xl p-4 mb-6">
                                <span className="text-2xl">💰</span>
                                <div>
                                    <div className="font-semibold text-green-800">Total Poin Kamu: {totalPoin}</div>
                                    <div className="text-xs text-green-600">Selesaikan kuis untuk tambah poin</div>
                                </div>
                            </div>

                            {/* Aturan */}
                            <div className="space-y-2 mb-6">
                                {[
                                    '10 poin untuk setiap jawaban benar',
                                    '20 poin bonus jika semua soal benar',
                                    'Kuis bisa diulang kapan saja',
                                ].map(r => (
                                    <div key={r} className="flex items-start gap-2 text-sm text-gray-600">
                                        <span className="text-green-500 font-bold mt-0.5">✓</span>
                                        {r}
                                    </div>
                                ))}
                            </div>

                            <button
                                onClick={() => setPhase('playing')}
                                className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 rounded-xl transition-colors text-sm shadow-lg shadow-purple-900/20"
                            >
                                Mulai Kuis →
                            </button>

                            <div className="text-center mt-3">
                                <a href="/warga/edukasi" className="text-xs text-gray-400 hover:text-green-600">
                                    Pelajari materi dulu →
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </Layout>
        );
    }

    // ── Playing screen ────────────────────────────────────────────
    if (phase === 'playing') {
        const pilihanKeys = Object.keys(currentSoal.pilihan);
        const jawabanUser = answers[currentSoal.id];

        return (
            <Layout auth={auth} title="Kuis Sampah">
                <div className="max-w-xl mx-auto px-4 py-6">
                    {/* Progress */}
                    <div className="mb-5">
                        <div className="flex justify-between text-xs text-white/60 mb-1.5">
                            <span>Soal {current + 1} dari {totalSoal}</span>
                            <span>{Object.keys(answers).length} dijawab</span>
                        </div>
                        <div className="w-full bg-white/20 rounded-full h-2">
                            <div
                                className="bg-purple-400 h-2 rounded-full transition-all duration-300"
                                style={{ width: `${progress}%` }}
                            />
                        </div>
                        {/* Dot navigator */}
                        <div className="flex gap-1.5 mt-2 flex-wrap">
                            {soal.map((s, i) => (
                                <button
                                    key={s.id}
                                    onClick={() => setCurrent(i)}
                                    className={`w-6 h-6 rounded-full text-xs font-medium transition-colors ${
                                        i === current
                                            ? 'bg-purple-500 text-white'
                                            : answers[s.id]
                                            ? 'bg-purple-300/60 text-purple-900'
                                            : 'bg-white/20 text-white/60'
                                    }`}
                                >
                                    {i + 1}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Question card */}
                    <div className="glass-light rounded-2xl p-5 mb-4">
                        <div className="text-xs font-semibold text-purple-600 uppercase tracking-wide mb-2">
                            Pertanyaan {current + 1}
                        </div>
                        <h2 className="text-base font-semibold text-gray-800 leading-relaxed mb-5">
                            {currentSoal.soal}
                        </h2>

                        <div className="space-y-2.5">
                            {pilihanKeys.map(key => {
                                const isSelected = jawabanUser === key;
                                return (
                                    <button
                                        key={key}
                                        onClick={() => pilihJawaban(currentSoal.id, key)}
                                        className={`w-full flex items-center gap-3 p-3.5 rounded-xl border-2 text-left transition-all ${
                                            isSelected
                                                ? 'border-purple-500 bg-purple-50/80 text-purple-800'
                                                : 'border-gray-200/80 hover:border-gray-300 hover:bg-white/60 text-gray-700 bg-white/30'
                                        }`}
                                    >
                                        <span className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${
                                            isSelected ? 'bg-purple-600 text-white' : 'bg-gray-100 text-gray-500'
                                        }`}>
                                            {key}
                                        </span>
                                        <span className="text-sm leading-snug">{currentSoal.pilihan[key]}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Navigation */}
                    <div className="flex gap-3">
                        <button
                            onClick={prev}
                            disabled={current === 0}
                            className="flex-1 py-2.5 rounded-xl glass text-sm text-white/80 hover:bg-white/20 disabled:opacity-40 transition-colors"
                        >
                            ← Sebelumnya
                        </button>

                        {current < totalSoal - 1 ? (
                            <button
                                onClick={next}
                                className="flex-1 py-2.5 rounded-xl bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700 transition-colors"
                            >
                                Selanjutnya →
                            </button>
                        ) : (
                            <button
                                onClick={submit}
                                disabled={!semuaDijawab || submitting}
                                className="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 disabled:opacity-50 transition-colors"
                            >
                                {submitting ? 'Mengirim...' : '✓ Kumpulkan'}
                            </button>
                        )}
                    </div>

                    {!semuaDijawab && current === totalSoal - 1 && (
                        <p className="text-center text-xs text-red-400 mt-2">
                            Masih ada {totalSoal - Object.keys(answers).length} soal belum dijawab
                        </p>
                    )}
                </div>
            </Layout>
        );
    }

    // ── Result / Review screen ────────────────────────────────────
    if (phase === 'review' && hasil) {
        const grade = getGrade(hasil.persen);

        return (
            <Layout auth={auth} title="Hasil Kuis">
                <div className="max-w-xl mx-auto px-4 py-6">
                    {/* Score card */}
                    <div className={`glass rounded-2xl p-6 text-white text-center mb-5 ${
                        hasil.sempurna
                            ? 'border-2 border-yellow-400/40'
                            : hasil.persen >= 70
                            ? 'border-2 border-green-400/40'
                            : 'border-2 border-blue-400/40'
                    }`}>
                        <div className="text-5xl mb-2">{grade.emoji}</div>
                        <div className={`text-2xl font-bold mb-1 ${grade.warna}`}>
                            {grade.label}
                        </div>

                        <div className="flex items-center justify-center my-4">
                            <div className="w-28 h-28 rounded-full glass flex flex-col items-center justify-center border-4 border-white/30">
                                <span className="text-3xl font-bold">{hasil.persen}%</span>
                                <span className="text-xs text-white/70">{hasil.benar}/{hasil.total} benar</span>
                            </div>
                        </div>

                        <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-2">
                            <span className="text-xl">🏆</span>
                            <span className="font-bold">+{hasil.poin} poin</span>
                            {hasil.sempurna && <span className="text-xs text-white/70">(termasuk bonus 20)</span>}
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3 mb-5">
                        <button
                            onClick={ulangi}
                            className="flex-1 py-2.5 rounded-xl glass border-2 border-green-400/40 text-green-300 font-semibold text-sm hover:bg-green-400/10 transition-colors"
                        >
                            🔄 Ulangi Kuis
                        </button>
                        <a
                            href="/warga"
                            className="flex-1 py-2.5 rounded-xl bg-green-600 text-white font-semibold text-sm text-center hover:bg-green-700 transition-colors"
                        >
                            ← Dashboard
                        </a>
                    </div>

                    {/* Detail per soal */}
                    <h3 className="font-semibold text-white/80 mb-3 text-sm">Pembahasan Soal</h3>
                    <div className="space-y-3">
                        {hasil.detail.map((d, i) => (
                            <div
                                key={d.id}
                                className={`glass-light rounded-xl border-2 p-4 ${
                                    d.benar
                                        ? 'border-green-300/60'
                                        : 'border-red-300/60'
                                }`}
                            >
                                <div className="flex items-start gap-2 mb-2">
                                    <span className={`text-lg flex-shrink-0 ${d.benar ? 'text-green-600' : 'text-red-500'}`}>
                                        {d.benar ? '✓' : '✗'}
                                    </span>
                                    <p className="text-sm font-medium text-gray-800 leading-snug">
                                        {i + 1}. {d.soal}
                                    </p>
                                </div>

                                {!d.benar && d.jawaban_user && (
                                    <p className="text-xs text-red-600 mb-1">
                                        Jawaban kamu: <strong>{d.jawaban_user}</strong>
                                    </p>
                                )}
                                <p className={`text-xs font-medium mb-2 ${d.benar ? 'text-green-700' : 'text-red-700'}`}>
                                    Jawaban benar: <strong>{d.jawaban_benar}. {d.label_benar}</strong>
                                </p>
                                <p className="text-xs text-gray-600 leading-relaxed italic border-t border-gray-200/60 pt-2">
                                    💡 {d.penjelasan}
                                </p>
                            </div>
                        ))}
                    </div>

                    {/* Total poin */}
                    <div className="mt-5 glass-light rounded-xl p-4 flex items-center gap-3">
                        <span className="text-2xl">💰</span>
                        <div>
                            <div className="font-semibold text-gray-800">
                                Total Poin Kamu: {totalPoin + hasil.poin}
                            </div>
                            <div className="text-xs text-gray-400">
                                Kuis ke-{kuisSelesai + 1} selesai
                            </div>
                        </div>
                    </div>
                </div>
            </Layout>
        );
    }

    return null;
}

// ── Layout wrapper ────────────────────────────────────────────────

function Layout({ auth, title, children }: { auth: PageProps['auth']; title: string; children: React.ReactNode }) {
    return (
        <div
            className="min-h-screen"
            style={{ background: 'linear-gradient(135deg, #2e1065 0%, #4c1d95 40%, #5b21b6 70%, #4338ca 100%)' }}
        >
            <nav className="glass-dark px-4 py-3 flex items-center justify-between sticky top-0 z-10">
                <div className="flex items-center gap-3">
                    <a href="/warga" className="text-white/70 hover:text-white text-sm">← Dashboard</a>
                    <span className="text-white/30">|</span>
                    <span className="font-semibold text-white">{title}</span>
                </div>
                <span className="text-sm text-white/60 hidden sm:block">{auth.user.name}</span>
            </nav>
            {children}
        </div>
    );
}

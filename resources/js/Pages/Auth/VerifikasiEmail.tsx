import { useState } from 'react';
import { router, usePage } from '@inertiajs/react';

interface Props {
    email: string;
    errors?: Record<string, string>;
}

export default function VerifikasiEmail({ email: initialEmail }: Props) {
    const { errors } = usePage<{ errors: Record<string, string> }>().props;
    const [email, setEmail] = useState(initialEmail);
    const [sending, setSending] = useState(false);
    const [sent, setSent] = useState(false);

    function kirimUlang(e: React.FormEvent) {
        e.preventDefault();
        setSending(true);
        router.post('/verifikasi-email/kirim-ulang', { email }, {
            onSuccess: () => { setSent(true); setSending(false); },
            onError:   () => setSending(false),
        });
    }

    return (
        <div
            className="min-h-screen flex items-center justify-center px-4"
            style={{ background: 'linear-gradient(135deg, #064e3b 0%, #065f46 40%, #047857 70%, #0f766e 100%)' }}
        >
            {/* Blobs dekoratif */}
            <div className="absolute top-0 left-0 w-72 h-72 bg-green-400/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-teal-300/10 rounded-full blur-3xl translate-x-1/3 translate-y-1/3 pointer-events-none" />

            <div className="relative w-full max-w-md">
                <div className="glass-light rounded-3xl p-8 shadow-2xl">
                    {/* Icon */}
                    <div className="flex justify-center mb-6">
                        <div
                            className="w-20 h-20 rounded-2xl flex items-center justify-center text-4xl shadow-lg"
                            style={{ background: 'linear-gradient(135deg, #059669, #0d9488)' }}
                        >
                            📧
                        </div>
                    </div>

                    <h1 className="text-2xl font-bold text-gray-800 text-center mb-2">
                        Cek Email Anda
                    </h1>
                    <p className="text-gray-500 text-sm text-center mb-6">
                        Kami telah mengirim link verifikasi ke{' '}
                        <strong className="text-gray-700">{initialEmail || 'email Anda'}</strong>.
                        Buka email tersebut dan klik link untuk mengaktifkan akun.
                    </p>

                    {/* Langkah-langkah */}
                    <div className="bg-white/50 border border-white/60 rounded-2xl p-4 mb-6 space-y-3">
                        {[
                            { n: '1', text: 'Buka inbox email Anda' },
                            { n: '2', text: 'Cari email dari SmartTrash Gov' },
                            { n: '3', text: 'Klik tombol "Verifikasi Email Saya"' },
                            { n: '4', text: 'Login dan mulai gunakan aplikasi' },
                        ].map(({ n, text }) => (
                            <div key={n} className="flex items-center gap-3">
                                <span className="w-6 h-6 rounded-full bg-green-600 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                                    {n}
                                </span>
                                <span className="text-sm text-gray-600">{text}</span>
                            </div>
                        ))}
                    </div>

                    {/* Info spam */}
                    <div className="bg-amber-50/70 border border-amber-200/60 rounded-xl p-3 mb-6 flex gap-2">
                        <span className="text-amber-500 flex-shrink-0">⚠️</span>
                        <p className="text-xs text-amber-700">
                            Tidak menemukan email? Cek folder <strong>Spam / Junk</strong> Anda.
                            Link berlaku <strong>24 jam</strong>.
                        </p>
                    </div>

                    {/* Error dari flash */}
                    {errors?.email && (
                        <div className="bg-red-50/80 border border-red-200/60 text-red-700 text-sm rounded-xl p-3 mb-4">
                            {errors.email}
                        </div>
                    )}
                    {errors?.expired && (
                        <div className="bg-red-50/80 border border-red-200/60 text-red-700 text-sm rounded-xl p-3 mb-4">
                            {errors.expired}
                        </div>
                    )}

                    {/* Kirim ulang */}
                    {sent ? (
                        <div className="bg-green-50/80 border border-green-200/60 text-green-700 text-sm rounded-xl p-3 mb-4 text-center font-medium">
                            ✅ Email verifikasi telah dikirim ulang!
                        </div>
                    ) : (
                        <form onSubmit={kirimUlang}>
                            <p className="text-xs text-gray-500 text-center mb-3">
                                Email salah atau tidak terkirim?
                            </p>
                            <div className="flex gap-2">
                                <input
                                    type="email"
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    placeholder="Email Anda"
                                    required
                                    className="glass-input flex-1 rounded-xl px-3 py-2.5 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500"
                                />
                                <button
                                    type="submit"
                                    disabled={sending}
                                    className="px-4 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-semibold disabled:opacity-50 transition-colors whitespace-nowrap"
                                >
                                    {sending ? '...' : 'Kirim Ulang'}
                                </button>
                            </div>
                        </form>
                    )}

                    <div className="mt-6 text-center">
                        <a
                            href="/login"
                            className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
                        >
                            ← Kembali ke halaman login
                        </a>
                    </div>
                </div>

                <p className="text-center text-white/40 text-xs mt-6">
                    SmartTrash Gov · Surabaya Smart Waste Management
                </p>
            </div>
        </div>
    );
}

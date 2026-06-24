import { FormEvent, useState } from 'react';
import { router } from '@inertiajs/react';

interface LoginProps {
    errors?: { email?: string; password?: string };
    success?: string;
}

export default function Login({ errors = {}, success }: LoginProps) {
    const [form, setForm]     = useState({ email: '', password: '', remember: false });
    const [loading, setLoading] = useState(false);

    function submit(e: FormEvent) {
        e.preventDefault();
        setLoading(true);
        router.post('/login', form, { onFinish: () => setLoading(false) });
    }

    function fillDemo(role: 'warga' | 'petugas' | 'admin') {
        const emails = {
            warga:   'warga@smarttrash.sby.go.id',
            petugas: 'petugas@smarttrash.sby.go.id',
            admin:   'admin@smarttrash.sby.go.id',
        };
        setForm({ email: emails[role], password: 'password', remember: false });
    }

    return (
        <div className="min-h-screen flex">
            {/* ── Left panel: Hero Image ── */}
            <div
                className="hidden lg:flex flex-1 relative overflow-hidden"
                style={{
                    backgroundImage: 'url(/images/hero-login.jpg)',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                }}
            >
                <div className="absolute inset-0 bg-gradient-to-br from-green-900/85 via-emerald-800/75 to-green-900/70" />

                <div className="relative z-10 flex flex-col justify-between p-12 text-white w-full">
                    {/* Brand */}
                    <div className="flex items-center gap-3">
                        <div className="glass w-10 h-10 rounded-xl flex items-center justify-center text-lg font-bold">
                            🗑️
                        </div>
                        <div>
                            <div className="font-bold text-lg leading-none">SmartTrash Gov</div>
                            <div className="text-green-200 text-xs">DLH Kota Surabaya</div>
                        </div>
                    </div>

                    {/* Hero text */}
                    <div>
                        <h1 className="text-5xl font-bold leading-tight mb-4">
                            Kelola Sampah<br />
                            <span className="text-green-300">Lebih Cerdas</span>
                        </h1>
                        <p className="text-green-100 text-lg leading-relaxed max-w-md">
                            Mewujudkan Surabaya bersih dan asri bersama komunitas warga dan Dinas Lingkungan Hidup.
                        </p>

                        {/* Stats */}
                        <div className="flex gap-6 mt-8">
                            {[
                                { value: '10+', label: 'TPS Aktif' },
                                { value: '3',   label: 'Role Pengguna' },
                                { value: '24/7', label: 'Pemantauan' },
                            ].map(s => (
                                <div key={s.label} className="glass rounded-xl px-4 py-3 text-center">
                                    <div className="text-2xl font-bold text-white">{s.value}</div>
                                    <div className="text-green-300 text-sm">{s.label}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Bottom badge */}
                    <div className="flex items-center gap-2 text-green-200 text-sm">
                        <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                        Sistem aktif & memantau real-time
                    </div>
                </div>
            </div>

            {/* ── Right panel: Form ── */}
            <div
                className="w-full lg:w-[420px] flex flex-col justify-center px-8 py-12 relative"
                style={{
                    background: 'linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 50%, #f0fdfa 100%)',
                }}
            >
                {/* Subtle decorative blobs */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-green-200/30 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4 pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-emerald-200/25 rounded-full blur-3xl translate-y-1/3 pointer-events-none" />

                {/* Mobile logo */}
                <div className="lg:hidden flex items-center gap-2 mb-8 relative z-10">
                    <div className="w-9 h-9 bg-green-600 rounded-xl flex items-center justify-center text-white font-bold text-sm">
                        ST
                    </div>
                    <div>
                        <div className="font-bold text-gray-800 leading-none">SmartTrash Gov</div>
                        <div className="text-gray-400 text-xs">DLH Kota Surabaya</div>
                    </div>
                </div>

                <div className="max-w-sm w-full mx-auto relative z-10">
                    {/* Success flash (setelah verifikasi email) */}
                    {success && (
                        <div className="mb-4 bg-green-50/90 border border-green-300/60 text-green-700 text-sm rounded-2xl px-4 py-3 text-center font-medium">
                            ✅ {success}
                        </div>
                    )}

                    {/* Form card */}
                    <div className="glass-light rounded-3xl p-8">
                        <h2 className="text-2xl font-bold text-gray-800 mb-1">Selamat datang</h2>
                        <p className="text-gray-500 text-sm mb-8">Masuk ke akun SmartTrash Anda</p>

                        <form onSubmit={submit} className="space-y-5">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
                                <input
                                    type="email"
                                    value={form.email}
                                    onChange={e => setForm({ ...form, email: e.target.value })}
                                    className="glass-input w-full rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                                    placeholder="nama@email.com"
                                    required
                                    autoFocus
                                />
                                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
                                <input
                                    type="password"
                                    value={form.password}
                                    onChange={e => setForm({ ...form, password: e.target.value })}
                                    className="glass-input w-full rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                                    placeholder="••••••••"
                                    required
                                />
                                {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
                            </div>

                            <div className="flex items-center">
                                <input
                                    id="remember"
                                    type="checkbox"
                                    checked={form.remember}
                                    onChange={e => setForm({ ...form, remember: e.target.checked })}
                                    className="w-4 h-4 text-green-600 rounded"
                                />
                                <label htmlFor="remember" className="ml-2 text-sm text-gray-600">Ingat saya</label>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition-colors shadow-lg shadow-green-600/25"
                            >
                                {loading ? 'Memproses...' : 'Masuk →'}
                            </button>
                        </form>

                        <p className="text-center text-sm text-gray-500 mt-5">
                            Belum punya akun?{' '}
                            <a href="/register" className="text-green-600 font-medium hover:underline">Daftar di sini</a>
                        </p>
                    </div>

                    {/* Demo accounts */}
                    <div className="mt-4 glass-light rounded-2xl p-4">
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Akun Demo</p>
                        <div className="flex gap-2">
                            {(['warga', 'petugas', 'admin'] as const).map(role => (
                                <button
                                    key={role}
                                    onClick={() => fillDemo(role)}
                                    className="flex-1 text-xs py-2 rounded-lg border border-white/50 bg-white/40 text-gray-600 hover:border-green-400 hover:text-green-700 hover:bg-green-50/60 transition-all capitalize font-medium"
                                >
                                    {role}
                                </button>
                            ))}
                        </div>
                        <p className="text-[11px] text-gray-400 text-center mt-2">Klik lalu Masuk — password: <strong>password</strong></p>
                    </div>
                </div>
            </div>
        </div>
    );
}

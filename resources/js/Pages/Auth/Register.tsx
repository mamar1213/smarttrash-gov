import { FormEvent, useState } from 'react';
import { router } from '@inertiajs/react';

interface RegisterProps {
    errors?: Record<string, string>;
}

export default function Register({ errors = {} }: RegisterProps) {
    const [form, setForm] = useState({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        kelurahan: '',
        kecamatan: '',
        phone: '',
    });
    const [loading, setLoading] = useState(false);

    function submit(e: FormEvent) {
        e.preventDefault();
        setLoading(true);
        router.post('/register', form, {
            onFinish: () => setLoading(false),
        });
    }

    function field(
        label: string,
        key: keyof typeof form,
        type = 'text',
        placeholder = ''
    ) {
        return (
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                <input
                    type={type}
                    value={form[key]}
                    onChange={e => setForm({ ...form, [key]: e.target.value })}
                    className="glass-input w-full rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                    placeholder={placeholder}
                />
                {errors[key] && <p className="text-red-500 text-xs mt-1">{errors[key]}</p>}
            </div>
        );
    }

    return (
        <div
            className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
            style={{
                background: 'linear-gradient(135deg, #064e3b 0%, #065f46 40%, #047857 70%, #0f766e 100%)',
            }}
        >
            {/* Decorative blobs */}
            <div className="absolute top-0 left-0 w-96 h-96 bg-green-400/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
            <div className="absolute bottom-0 right-0 w-80 h-80 bg-teal-300/10 rounded-full blur-3xl translate-x-1/3 translate-y-1/3 pointer-events-none" />
            <div className="absolute top-1/2 right-10 w-48 h-48 bg-emerald-300/8 rounded-full blur-2xl pointer-events-none" />

            <div className="glass-light rounded-3xl w-full max-w-md p-8 relative z-10">
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-green-600 rounded-2xl mb-4 shadow-lg shadow-green-900/30">
                        <span className="text-white text-2xl font-bold">ST</span>
                    </div>
                    <h1 className="text-2xl font-bold text-gray-800">Daftar Akun</h1>
                    <p className="text-gray-500 text-sm mt-1">Portal Warga SmartTrash Surabaya</p>
                </div>

                <form onSubmit={submit} className="space-y-4">
                    {field('Nama Lengkap', 'name', 'text', 'Nama Anda')}
                    {field('Email', 'email', 'email', 'nama@email.com')}
                    {field('Password', 'password', 'password', '••••••••')}
                    {field('Konfirmasi Password', 'password_confirmation', 'password', '••••••••')}

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Kelurahan
                            </label>
                            <input
                                type="text"
                                value={form.kelurahan}
                                onChange={e => setForm({ ...form, kelurahan: e.target.value })}
                                className="glass-input w-full rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                placeholder="Bratang Binangun"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Kecamatan
                            </label>
                            <input
                                type="text"
                                value={form.kecamatan}
                                onChange={e => setForm({ ...form, kecamatan: e.target.value })}
                                className="glass-input w-full rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                placeholder="Gubeng"
                            />
                        </div>
                    </div>

                    {field('No. HP', 'phone', 'tel', '08xxxxxxxxxx')}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg transition-colors mt-2 shadow-lg shadow-green-900/20"
                    >
                        {loading ? 'Mendaftar...' : 'Daftar'}
                    </button>
                </form>

                <p className="text-center text-sm text-gray-500 mt-6">
                    Sudah punya akun?{' '}
                    <a href="/login" className="text-green-600 font-medium hover:underline">
                        Masuk di sini
                    </a>
                </p>
            </div>
        </div>
    );
}

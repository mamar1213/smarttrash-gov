import { Link } from '@inertiajs/react';
import { PageProps } from '../../types/models';

interface TopWarga {
    id: number; name: string; kelurahan: string | null; kecamatan: string | null;
    total_poin: number; laporan_dibuat: number; laporan_verified: number;
    kuis_selesai: number; badges: { id: string; diraih_at: string }[]; rank: number;
}
interface PerKecamatan {
    kecamatan: string; total_warga: number; total_poin: number;
    rata_poin: number; total_laporan: number;
}
interface MyStats {
    total_poin: number; laporan_dibuat: number; laporan_verified: number;
    kuis_selesai: number; badges: { id: string; diraih_at: string }[];
}

interface Props extends PageProps {
    topWarga: TopWarga[];
    perKecamatan: PerKecamatan[];
    myRank: number | null;
    myStats: MyStats | null;
}

const BADGE_ICONS: Record<string, string> = {
    pelapor_perdana: '📢', pelapor_aktif: '🔥', pahlawan_lingkungan: '🌿',
    pejuang_bersih: '⚡', pejuang_kuis: '🧠', master_kuis: '🎓',
    bintang_100: '🥉', bintang_300: '🥈', bintang_600: '🥇', legenda_bersih: '👑',
};

function RANK_MEDAL(rank: number) {
    if (rank === 1) return <span className="text-2xl">🥇</span>;
    if (rank === 2) return <span className="text-2xl">🥈</span>;
    if (rank === 3) return <span className="text-2xl">🥉</span>;
    return <span className="glass w-8 h-8 rounded-full text-white/70 flex items-center justify-center text-sm font-bold">{rank}</span>;
}

export default function Leaderboard({ auth, topWarga, perKecamatan, myRank, myStats }: Props) {
    const isMe = (w: TopWarga) => w.id === auth.user.id;

    return (
        <div
            className="min-h-screen"
            style={{ background: 'linear-gradient(135deg, #064e3b 0%, #065f46 40%, #047857 70%, #0f766e 100%)' }}
        >
            {/* Hero */}
            <div className="relative pb-12">
                <div
                    className="absolute inset-0 opacity-5"
                    style={{ backgroundImage: 'url(/images/hero-dashboard.jpg)', backgroundSize: 'cover', backgroundPosition: 'center' }}
                />
                <nav className="relative z-10 flex items-center justify-between px-4 py-3 glass-dark">
                    <div className="flex items-center gap-3">
                        <Link href="/warga" className="text-emerald-300 hover:text-white text-sm transition-colors">← Dashboard</Link>
                        <span className="text-emerald-700">|</span>
                        <span className="font-bold text-white">🏆 Papan Peringkat</span>
                    </div>
                    <span className="text-emerald-300 text-sm hidden sm:block">{auth.user.name}</span>
                </nav>

                <div className="relative z-10 text-center pt-8 pb-4 px-4">
                    <div className="text-5xl mb-3">🏆</div>
                    <h1 className="text-2xl font-bold text-white mb-1">Papan Peringkat SmartTrash</h1>
                    <p className="text-emerald-300 text-sm">Kompetisi kebersihan warga Surabaya</p>

                    {myRank && myStats && (
                        <div className="mt-6 inline-flex items-center gap-4 glass rounded-2xl px-6 py-4">
                            <div className="text-center">
                                <div className="text-3xl font-black text-yellow-300">#{myRank}</div>
                                <div className="text-xs text-emerald-300 mt-0.5">Peringkat Anda</div>
                            </div>
                            <div className="w-px h-10 bg-white/20" />
                            <div className="text-center">
                                <div className="text-2xl font-bold text-white">{myStats.total_poin.toLocaleString()}</div>
                                <div className="text-xs text-emerald-300 mt-0.5">Total Poin</div>
                            </div>
                            <div className="w-px h-10 bg-white/20" />
                            <div className="text-center">
                                <div className="text-xl font-bold text-white">{myStats.badges.length}</div>
                                <div className="text-xs text-emerald-300 mt-0.5">Badge</div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <div className="max-w-5xl mx-auto px-4 -mt-6 pb-12 space-y-6">
                {/* Top 3 Podium */}
                {topWarga.length >= 3 && (
                    <div className="glass-light rounded-2xl p-6">
                        <div className="flex items-end justify-center gap-4 mb-2">
                            {/* 2nd */}
                            <div className="text-center flex-1 max-w-32">
                                <div className="text-3xl mb-1">🥈</div>
                                <div
                                    className="rounded-xl pt-6 pb-3 px-2"
                                    style={{ background: 'linear-gradient(180deg, rgba(229,231,235,0.8) 0%, rgba(243,244,246,0.6) 100%)' }}
                                >
                                    <div className="font-bold text-gray-800 text-sm truncate">{topWarga[1].name}</div>
                                    <div className="text-xs text-gray-500 mt-0.5 truncate">{topWarga[1].kelurahan}</div>
                                    <div className="text-lg font-black text-gray-700 mt-1">{topWarga[1].total_poin.toLocaleString()}</div>
                                    <div className="text-xs text-gray-400">poin</div>
                                </div>
                            </div>
                            {/* 1st */}
                            <div className="text-center flex-1 max-w-40">
                                <div className="text-4xl mb-1">🥇</div>
                                <div
                                    className="rounded-xl pt-8 pb-4 px-3"
                                    style={{ background: 'linear-gradient(180deg, rgba(254,240,138,0.9) 0%, rgba(253,224,71,0.7) 100%)' }}
                                >
                                    <div className="font-bold text-yellow-900 text-sm truncate">{topWarga[0].name}</div>
                                    <div className="text-xs text-yellow-700 mt-0.5 truncate">{topWarga[0].kelurahan}</div>
                                    <div className="text-2xl font-black text-yellow-800 mt-1">{topWarga[0].total_poin.toLocaleString()}</div>
                                    <div className="text-xs text-yellow-700">poin</div>
                                </div>
                            </div>
                            {/* 3rd */}
                            <div className="text-center flex-1 max-w-32">
                                <div className="text-3xl mb-1">🥉</div>
                                <div
                                    className="rounded-xl pt-4 pb-3 px-2"
                                    style={{ background: 'linear-gradient(180deg, rgba(254,215,170,0.8) 0%, rgba(253,186,116,0.6) 100%)' }}
                                >
                                    <div className="font-bold text-orange-900 text-sm truncate">{topWarga[2].name}</div>
                                    <div className="text-xs text-orange-700 mt-0.5 truncate">{topWarga[2].kelurahan}</div>
                                    <div className="text-lg font-black text-orange-800 mt-1">{topWarga[2].total_poin.toLocaleString()}</div>
                                    <div className="text-xs text-orange-700">poin</div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Full Ranking Table */}
                <div className="glass-light rounded-2xl overflow-hidden">
                    <div className="px-5 py-4 border-b border-white/30 flex items-center justify-between">
                        <h2 className="font-bold text-gray-800">Top 20 Warga Teraktif</h2>
                        <span className="text-xs text-gray-400">{topWarga.length} peserta</span>
                    </div>
                    <div className="divide-y divide-white/20">
                        {topWarga.map((w) => (
                            <div
                                key={w.id}
                                className={`flex items-center gap-3 px-5 py-3.5 transition-colors ${
                                    isMe(w) ? 'bg-emerald-50/60 border-l-4 border-emerald-500' : 'hover:bg-white/30'
                                }`}
                            >
                                <div className="flex-shrink-0 w-9 flex items-center justify-center">
                                    {RANK_MEDAL(w.rank)}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2">
                                        <span className={`font-semibold text-sm truncate ${isMe(w) ? 'text-emerald-700' : 'text-gray-800'}`}>
                                            {w.name}
                                            {isMe(w) && <span className="ml-1 text-xs text-emerald-500">(Anda)</span>}
                                        </span>
                                        {w.badges.slice(0, 3).map(b => (
                                            <span key={b.id} className="text-base leading-none" title={b.id}>
                                                {BADGE_ICONS[b.id] ?? '🎖️'}
                                            </span>
                                        ))}
                                        {w.badges.length > 3 && (
                                            <span className="text-xs text-gray-400">+{w.badges.length - 3}</span>
                                        )}
                                    </div>
                                    <div className="text-xs text-gray-400 mt-0.5 truncate">
                                        {[w.kelurahan, w.kecamatan].filter(Boolean).join(', ')}
                                    </div>
                                </div>
                                <div className="text-right flex-shrink-0">
                                    <div className={`font-bold text-sm ${isMe(w) ? 'text-emerald-600' : 'text-gray-800'}`}>
                                        {w.total_poin.toLocaleString()} poin
                                    </div>
                                    <div className="text-xs text-gray-400 mt-0.5">
                                        {w.laporan_dibuat} laporan · {w.kuis_selesai} kuis
                                    </div>
                                </div>
                            </div>
                        ))}
                        {topWarga.length === 0 && (
                            <div className="text-center py-12 text-gray-400 text-sm">
                                Belum ada data. Jadilah yang pertama!
                            </div>
                        )}
                    </div>
                </div>

                {/* Per Kecamatan */}
                {perKecamatan.length > 0 && (
                    <div className="glass-light rounded-2xl overflow-hidden">
                        <div className="px-5 py-4 border-b border-white/30">
                            <h2 className="font-bold text-gray-800">Peringkat Per Kecamatan</h2>
                            <p className="text-xs text-gray-400 mt-0.5">Total poin seluruh warga per kecamatan</p>
                        </div>
                        <div className="p-4 space-y-3">
                            {perKecamatan.map((k, i) => {
                                const maxPoin = perKecamatan[0].total_poin;
                                const pct = maxPoin > 0 ? Math.round((k.total_poin / maxPoin) * 100) : 0;
                                return (
                                    <div key={k.kecamatan} className="flex items-center gap-3">
                                        <div className="w-6 text-center text-sm font-bold text-gray-400">
                                            {i + 1}
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center justify-between mb-1">
                                                <span className="text-sm font-medium text-gray-700">{k.kecamatan}</span>
                                                <div className="text-right">
                                                    <span className="text-sm font-bold text-emerald-600">{k.total_poin.toLocaleString()}</span>
                                                    <span className="text-xs text-gray-400 ml-1">poin</span>
                                                </div>
                                            </div>
                                            <div className="w-full bg-gray-100/70 rounded-full h-1.5">
                                                <div
                                                    className="h-1.5 rounded-full bg-emerald-500 transition-all"
                                                    style={{ width: `${pct}%` }}
                                                />
                                            </div>
                                            <div className="flex gap-3 mt-1 text-xs text-gray-400">
                                                <span>{k.total_warga} warga</span>
                                                <span>rata-rata {k.rata_poin} poin</span>
                                                <span>{k.total_laporan} laporan</span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* My Badges */}
                {myStats && myStats.badges.length > 0 && (
                    <div className="glass-light rounded-2xl p-5">
                        <h2 className="font-bold text-gray-800 mb-4">Badge Anda</h2>
                        <div className="flex flex-wrap gap-3">
                            {myStats.badges.map(b => (
                                <div key={b.id} className="flex items-center gap-2 bg-emerald-50/80 border border-emerald-200/60 rounded-xl px-3 py-2">
                                    <span className="text-xl">{BADGE_ICONS[b.id] ?? '🎖️'}</span>
                                    <div>
                                        <div className="text-xs font-semibold text-emerald-800 capitalize">
                                            {b.id.replace(/_/g, ' ')}
                                        </div>
                                        <div className="text-xs text-emerald-500">
                                            {new Date(b.diraih_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <div className="text-center">
                    <Link
                        href="/warga"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-900/30"
                    >
                        ← Kembali ke Dashboard
                    </Link>
                </div>
            </div>
        </div>
    );
}

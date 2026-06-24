<?php

namespace App\Http\Controllers\Warga;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class LeaderboardController extends Controller
{
    public function index(): Response
    {
        $user = auth()->user();

        // Top 20 warga berdasarkan total poin
        $topWarga = DB::select("
            SELECT
                u.id, u.name, u.kelurahan, u.kecamatan,
                us.total_poin, us.laporan_dibuat, us.laporan_verified,
                us.kuis_selesai, us.badges,
                RANK() OVER (ORDER BY us.total_poin DESC) AS rank
            FROM users u
            JOIN user_stats us ON us.user_id = u.id
            WHERE u.role = 'warga' AND u.is_active = true
            ORDER BY us.total_poin DESC
            LIMIT 20
        ");

        // Leaderboard per kecamatan (rata-rata poin)
        $perKecamatan = DB::select("
            SELECT
                u.kecamatan,
                COUNT(u.id) AS total_warga,
                SUM(us.total_poin) AS total_poin,
                ROUND(AVG(us.total_poin), 0) AS rata_poin,
                SUM(us.laporan_dibuat) AS total_laporan
            FROM users u
            JOIN user_stats us ON us.user_id = u.id
            WHERE u.role = 'warga' AND u.is_active = true AND u.kecamatan IS NOT NULL
            GROUP BY u.kecamatan
            ORDER BY total_poin DESC
            LIMIT 10
        ");

        // Rank user sendiri
        $myRank = DB::selectOne("
            SELECT rank FROM (
                SELECT user_id, RANK() OVER (ORDER BY total_poin DESC) AS rank
                FROM user_stats
                WHERE user_id IN (SELECT id FROM users WHERE role = 'warga' AND is_active = true)
            ) r WHERE user_id = ?
        ", [$user->id]);

        $myStats = $user->stats;

        return Inertia::render('Warga/Leaderboard', [
            'topWarga'     => array_map(fn ($r) => [
                'id'              => $r->id,
                'name'            => $r->name,
                'kelurahan'       => $r->kelurahan,
                'kecamatan'       => $r->kecamatan,
                'total_poin'      => (int) $r->total_poin,
                'laporan_dibuat'  => (int) $r->laporan_dibuat,
                'laporan_verified'=> (int) $r->laporan_verified,
                'kuis_selesai'    => (int) $r->kuis_selesai,
                'badges'          => json_decode($r->badges ?? '[]', true),
                'rank'            => (int) $r->rank,
            ], $topWarga),
            'perKecamatan' => array_map(fn ($r) => [
                'kecamatan'    => $r->kecamatan,
                'total_warga'  => (int) $r->total_warga,
                'total_poin'   => (int) $r->total_poin,
                'rata_poin'    => (int) $r->rata_poin,
                'total_laporan'=> (int) $r->total_laporan,
            ], $perKecamatan),
            'myRank'       => $myRank ? (int) $myRank->rank : null,
            'myStats'      => $myStats ? [
                'total_poin'      => $myStats->total_poin,
                'laporan_dibuat'  => $myStats->laporan_dibuat,
                'laporan_verified'=> $myStats->laporan_verified,
                'kuis_selesai'    => $myStats->kuis_selesai,
                'badges'          => json_decode(DB::selectOne('SELECT badges FROM user_stats WHERE user_id = ?', [$user->id])->badges ?? '[]', true),
            ] : null,
        ]);
    }
}

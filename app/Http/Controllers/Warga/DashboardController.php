<?php

namespace App\Http\Controllers\Warga;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $user  = $request->user();
        $stats = $user->stats;

        $badgesRaw = $stats
            ? \Illuminate\Support\Facades\DB::selectOne('SELECT badges FROM user_stats WHERE user_id = ?', [$user->id])
            : null;

        return Inertia::render('Warga/Dashboard', [
            'stats' => [
                'total_poin'       => $stats?->total_poin ?? 0,
                'laporan_dibuat'   => $stats?->laporan_dibuat ?? 0,
                'laporan_verified' => $stats?->laporan_verified ?? 0,
                'kuis_selesai'     => $stats?->kuis_selesai ?? 0,
                'kuis_sempurna'    => $stats?->kuis_sempurna ?? 0,
                'rank_kelurahan'   => $stats?->rank_kelurahan,
                'badges'           => json_decode($badgesRaw?->badges ?? '[]', true),
            ],
            'unreadNotif' => $user->unreadNotifications()->count(),
        ]);
    }
}

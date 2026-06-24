<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\TpsStation;
use App\Models\User;
use App\Models\WasteReport;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Dashboard', [
            'stats'              => $this->getStats(),
            'chartTpsStatus'     => $this->getChartTpsStatus(),
            'chartLaporanKat'    => $this->getChartLaporanKategori(),
            'chartLaporanHarian' => $this->getChartLaporanHarian(),
            'leaderboard'        => $this->getLeaderboard(),
            'recentLaporan'      => $this->getRecentLaporan(),
        ]);
    }

    // ── Data methods ──────────────────────────────────────────────

    private function getStats(): array
    {
        return [
            'total_tps'        => TpsStation::aktif()->count(),
            'tps_penuh'        => TpsStation::butuhAngkut()->count(),
            'laporan_hari_ini' => WasteReport::hariIni()->count(),
            'laporan_pending'  => WasteReport::pending()->count(),
            'total_warga'      => User::role('warga')->active()->count(),
            'total_petugas'    => User::role('petugas')->active()->count(),
        ];
    }

    private function getChartTpsStatus(): array
    {
        $rows = DB::select("
            SELECT status, COUNT(*) AS jumlah
            FROM tps_stations WHERE is_active = true
            GROUP BY status ORDER BY jumlah DESC
        ");

        $total  = array_sum(array_column($rows, 'jumlah'));
        $colors = ['kosong' => '#16a34a', 'normal' => '#2563eb', 'penuh' => '#ea580c', 'overflow' => '#dc2626', 'nonaktif' => '#9ca3af'];

        return array_map(fn ($r) => [
            'status' => $r->status,
            'jumlah' => (int) $r->jumlah,
            'persen' => $total > 0 ? round(($r->jumlah / $total) * 100, 1) : 0,
            'warna'  => $colors[$r->status] ?? '#6b7280',
        ], $rows);
    }

    private function getChartLaporanKategori(): array
    {
        $rows = DB::select("
            SELECT kategori, COUNT(*) AS jumlah
            FROM waste_reports
            WHERE created_at >= NOW() - INTERVAL '30 days'
            GROUP BY kategori ORDER BY jumlah DESC
        ");

        $max = $rows ? max(array_column($rows, 'jumlah')) : 1;

        $labels = [
            'sampah_liar'   => 'Sampah Liar',
            'tps_penuh'     => 'TPS Penuh',
            'b3_terbuang'   => 'Limbah B3',
            'got_tersumbat' => 'Got Tersumbat',
            'bangkai'       => 'Bangkai',
            'lainnya'       => 'Lainnya',
        ];

        return array_map(fn ($r) => [
            'kategori' => $labels[$r->kategori] ?? $r->kategori,
            'jumlah'   => (int) $r->jumlah,
            'persen'   => $max > 0 ? round(($r->jumlah / $max) * 100) : 0,
        ], $rows);
    }

    private function getChartLaporanHarian(): array
    {
        $rows = DB::select("
            SELECT DATE(created_at) AS tanggal, COUNT(*) AS jumlah
            FROM waste_reports
            WHERE created_at >= NOW() - INTERVAL '7 days'
            GROUP BY DATE(created_at) ORDER BY tanggal
        ");

        return array_map(fn ($r) => [
            'tanggal' => $r->tanggal,
            'label'   => date('D d/m', strtotime($r->tanggal)),
            'jumlah'  => (int) $r->jumlah,
        ], $rows);
    }

    private function getLeaderboard(): array
    {
        $rows = DB::select("
            SELECT
                u.id, u.name, u.kelurahan, u.kecamatan,
                COUNT(cr.id) AS total_rute,
                COUNT(CASE WHEN cr.status = 'completed' THEN 1 END) AS rute_selesai,
                COALESCE((
                    SELECT SUM(cnt) FROM (
                        SELECT COUNT(*) AS cnt
                        FROM collection_routes cr2
                        CROSS JOIN LATERAL jsonb_array_elements(cr2.tps_sequence) AS s
                        WHERE cr2.petugas_id = u.id AND s->>'status' = 'selesai'
                    ) sub
                ), 0) AS tps_collected
            FROM users u
            LEFT JOIN collection_routes cr ON cr.petugas_id = u.id
            WHERE u.role = 'petugas' AND u.is_active = true
            GROUP BY u.id, u.name, u.kelurahan, u.kecamatan
            ORDER BY rute_selesai DESC, tps_collected DESC
        ");

        return array_map(fn ($r) => [
            'id'            => $r->id,
            'name'          => $r->name,
            'kelurahan'     => $r->kelurahan,
            'kecamatan'     => $r->kecamatan,
            'total_rute'    => (int) $r->total_rute,
            'rute_selesai'  => (int) $r->rute_selesai,
            'tps_collected' => (int) $r->tps_collected,
        ], $rows);
    }

    private function getRecentLaporan(): array
    {
        $rows = DB::select("
            SELECT wr.id, wr.kategori, wr.status, wr.priority, wr.created_at,
                   u.name AS reporter_name, u.kecamatan,
                   ts.name AS tps_name
            FROM waste_reports wr
            JOIN users u ON u.id = wr.reporter_id
            LEFT JOIN tps_stations ts ON ts.id = wr.tps_id
            ORDER BY wr.created_at DESC LIMIT 8
        ");

        $labels = [
            'sampah_liar' => 'Sampah Liar', 'tps_penuh' => 'TPS Penuh',
            'b3_terbuang' => 'Limbah B3', 'got_tersumbat' => 'Got Tersumbat',
            'bangkai' => 'Bangkai', 'lainnya' => 'Lainnya',
        ];

        return array_map(fn ($r) => [
            'id'            => $r->id,
            'kategori'      => $labels[$r->kategori] ?? $r->kategori,
            'status'        => $r->status,
            'priority'      => (int) $r->priority,
            'created_at'    => $r->created_at,
            'reporter_name' => $r->reporter_name,
            'kecamatan'     => $r->kecamatan,
            'tps_name'      => $r->tps_name,
        ], $rows);
    }
}

<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class AnalyticsController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Analytics', [
            'summary'           => $this->getSummary(),
            'laporan30Hari'     => $this->getLaporan30Hari(),
            'laporanByStatus'   => $this->getLaporanByStatus(),
            'laporanByKategori' => $this->getLaporanByKategori(),
            'tpsByVolume'       => $this->getTpsByVolume(),
            'petugasPerforma'   => $this->getPetugasPerforma(),
        ]);
    }

    private function getSummary(): array
    {
        $row = DB::selectOne("
            SELECT
                COUNT(*) AS total_laporan,
                COUNT(CASE WHEN status = 'resolved' THEN 1 END) AS selesai,
                COUNT(CASE WHEN status IN ('submitted','verified','in_progress') THEN 1 END) AS aktif,
                COUNT(CASE WHEN created_at >= NOW() - INTERVAL '7 days' THEN 1 END) AS minggu_ini,
                ROUND(
                    AVG(EXTRACT(EPOCH FROM (resolved_at - created_at)) / 3600)
                    FILTER (WHERE status = 'resolved' AND resolved_at IS NOT NULL), 1
                ) AS avg_jam_selesai
            FROM waste_reports
        ");

        $tpsRow = DB::selectOne("
            SELECT
                COUNT(*) AS total,
                COUNT(CASE WHEN status IN ('penuh','overflow') THEN 1 END) AS butuh_angkut,
                COUNT(CASE WHEN status = 'overflow' THEN 1 END) AS overflow
            FROM tps_stations WHERE is_active = true
        ");

        return [
            'total_laporan'   => (int)   ($row->total_laporan ?? 0),
            'selesai'         => (int)   ($row->selesai ?? 0),
            'aktif'           => (int)   ($row->aktif ?? 0),
            'minggu_ini'      => (int)   ($row->minggu_ini ?? 0),
            'avg_jam_selesai' => (float) ($row->avg_jam_selesai ?? 0),
            'tps_total'       => (int)   ($tpsRow->total ?? 0),
            'tps_butuh_angkut'=> (int)   ($tpsRow->butuh_angkut ?? 0),
            'tps_overflow'    => (int)   ($tpsRow->overflow ?? 0),
            'selesai_rate'    => $row->total_laporan > 0
                ? round(($row->selesai / $row->total_laporan) * 100, 1)
                : 0,
        ];
    }

    private function getLaporan30Hari(): array
    {
        // Generate 30-day series so days with 0 are included
        $rows = DB::select("
            SELECT
                to_char(d::date, 'YYYY-MM-DD') AS tanggal,
                to_char(d::date, 'DD/MM') AS label,
                COUNT(wr.id) AS jumlah
            FROM generate_series(
                NOW()::date - 29,
                NOW()::date,
                '1 day'::interval
            ) d
            LEFT JOIN waste_reports wr ON DATE(wr.created_at) = d::date
            GROUP BY d ORDER BY d
        ");

        return array_map(fn ($r) => [
            'tanggal' => $r->tanggal,
            'label'   => $r->label,
            'jumlah'  => (int) $r->jumlah,
        ], $rows);
    }

    private function getLaporanByStatus(): array
    {
        $rows = DB::select("
            SELECT status, COUNT(*) AS jumlah FROM waste_reports GROUP BY status ORDER BY jumlah DESC
        ");

        $total  = array_sum(array_column($rows, 'jumlah'));
        $colors = [
            'submitted'   => '#3b82f6', 'verified' => '#8b5cf6',
            'in_progress' => '#f97316', 'resolved' => '#16a34a', 'rejected' => '#ef4444',
        ];
        $labels = [
            'submitted' => 'Terkirim', 'verified' => 'Diverifikasi',
            'in_progress' => 'Diproses', 'resolved' => 'Selesai', 'rejected' => 'Ditolak',
        ];

        return array_map(fn ($r) => [
            'status' => $r->status,
            'label'  => $labels[$r->status] ?? $r->status,
            'jumlah' => (int) $r->jumlah,
            'persen' => $total > 0 ? round(($r->jumlah / $total) * 100, 1) : 0,
            'warna'  => $colors[$r->status] ?? '#6b7280',
        ], $rows);
    }

    private function getLaporanByKategori(): array
    {
        $rows = DB::select("
            SELECT kategori, COUNT(*) AS jumlah,
                   COUNT(CASE WHEN status = 'resolved' THEN 1 END) AS selesai
            FROM waste_reports
            GROUP BY kategori ORDER BY jumlah DESC
        ");

        $max = $rows ? max(array_column($rows, 'jumlah')) : 1;
        $labels = [
            'sampah_liar'   => 'Sampah Liar', 'tps_penuh'     => 'TPS Penuh',
            'b3_terbuang'   => 'Limbah B3',   'got_tersumbat' => 'Got Tersumbat',
            'bangkai'       => 'Bangkai',      'lainnya'       => 'Lainnya',
        ];

        return array_map(fn ($r) => [
            'kategori'      => $labels[$r->kategori] ?? $r->kategori,
            'jumlah'        => (int) $r->jumlah,
            'selesai'       => (int) $r->selesai,
            'persen'        => $max > 0 ? round(($r->jumlah / $max) * 100) : 0,
            'selesai_rate'  => $r->jumlah > 0 ? round(($r->selesai / $r->jumlah) * 100) : 0,
        ], $rows);
    }

    private function getTpsByVolume(): array
    {
        $rows = DB::select("
            SELECT id, name, kecamatan, status, kapasitas_m3, volume_saat_ini,
                   CASE WHEN kapasitas_m3 > 0
                        THEN ROUND((volume_saat_ini / kapasitas_m3) * 100)
                        ELSE 0 END AS persen_volume
            FROM tps_stations
            WHERE is_active = true AND kapasitas_m3 > 0
            ORDER BY persen_volume DESC
            LIMIT 10
        ");

        return array_map(fn ($r) => [
            'id'             => $r->id,
            'name'           => $r->name,
            'kecamatan'      => $r->kecamatan,
            'status'         => $r->status,
            'kapasitas_m3'   => (float) $r->kapasitas_m3,
            'volume_saat_ini'=> (float) $r->volume_saat_ini,
            'persen_volume'  => (int)   $r->persen_volume,
        ], $rows);
    }

    private function getPetugasPerforma(): array
    {
        $rows = DB::select("
            SELECT
                u.id, u.name, u.kecamatan,
                COUNT(DISTINCT cr.id) AS total_rute,
                COUNT(DISTINCT CASE WHEN cr.status = 'completed' THEN cr.id END) AS rute_selesai,
                COALESCE((
                    SELECT SUM(cnt) FROM (
                        SELECT COUNT(*) AS cnt
                        FROM collection_routes cr2
                        CROSS JOIN LATERAL jsonb_array_elements(cr2.tps_sequence) s
                        WHERE cr2.petugas_id = u.id AND s->>'status' = 'selesai'
                    ) sub
                ), 0) AS tps_collected,
                COALESCE((
                    SELECT SUM(cnt) FROM (
                        SELECT COUNT(*) AS cnt
                        FROM collection_routes cr3
                        CROSS JOIN LATERAL jsonb_array_elements(cr3.tps_sequence) s
                        WHERE cr3.petugas_id = u.id AND s->>'status' = 'kendala'
                    ) sub2
                ), 0) AS tps_kendala
            FROM users u
            LEFT JOIN collection_routes cr ON cr.petugas_id = u.id
            WHERE u.role = 'petugas' AND u.is_active = true
            GROUP BY u.id, u.name, u.kecamatan
            ORDER BY rute_selesai DESC, tps_collected DESC
        ");

        return array_map(fn ($r) => [
            'id'            => $r->id,
            'name'          => $r->name,
            'kecamatan'     => $r->kecamatan,
            'total_rute'    => (int) $r->total_rute,
            'rute_selesai'  => (int) $r->rute_selesai,
            'tps_collected' => (int) $r->tps_collected,
            'tps_kendala'   => (int) $r->tps_kendala,
            'completion_rate' => $r->total_rute > 0
                ? round(($r->rute_selesai / $r->total_rute) * 100)
                : 0,
        ], $rows);
    }
}

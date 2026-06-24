<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ExportController extends Controller
{
    public function laporanCsv(Request $request): StreamedResponse
    {
        $status   = $request->get('status', 'all');
        $kategori = $request->get('kategori', 'all');
        $from     = $request->get('from');
        $to       = $request->get('to');

        $where = ['1=1'];
        $binds = [];

        if ($status !== 'all')   { $where[] = 'wr.status = ?';   $binds[] = $status; }
        if ($kategori !== 'all') { $where[] = 'wr.kategori = ?'; $binds[] = $kategori; }
        if ($from)               { $where[] = 'wr.created_at >= ?'; $binds[] = $from . ' 00:00:00'; }
        if ($to)                 { $where[] = 'wr.created_at <= ?'; $binds[] = $to . ' 23:59:59'; }

        $rows = DB::select("
            SELECT
                wr.id, wr.kategori, wr.status, wr.priority, wr.deskripsi,
                wr.address_detail, wr.poin_diberikan,
                wr.created_at, wr.verified_at, wr.resolved_at,
                u.name AS reporter_name, u.email AS reporter_email,
                u.kelurahan, u.kecamatan,
                ts.name AS tps_name,
                ST_Y(wr.location) AS lat, ST_X(wr.location) AS lng
            FROM waste_reports wr
            JOIN users u ON u.id = wr.reporter_id
            LEFT JOIN tps_stations ts ON ts.id = wr.tps_id
            WHERE " . implode(' AND ', $where) . "
            ORDER BY wr.created_at DESC
            LIMIT 5000
        ", $binds);

        $kat_labels = [
            'sampah_liar' => 'Sampah Liar', 'tps_penuh' => 'TPS Penuh',
            'b3_terbuang' => 'Limbah B3',   'got_tersumbat' => 'Got Tersumbat',
            'bangkai' => 'Bangkai',         'lainnya' => 'Lainnya',
        ];
        $status_labels = [
            'submitted' => 'Terkirim', 'verified' => 'Diverifikasi',
            'in_progress' => 'Diproses', 'resolved' => 'Selesai', 'rejected' => 'Ditolak',
        ];

        $filename = 'laporan-smarttrash-' . date('Ymd-His') . '.csv';

        return response()->streamDownload(function () use ($rows, $kat_labels, $status_labels) {
            $out = fopen('php://output', 'w');
            // BOM for Excel UTF-8 compatibility
            fputs($out, "\xEF\xBB\xBF");
            fputcsv($out, [
                'ID', 'Kategori', 'Status', 'Prioritas', 'Deskripsi',
                'Alamat Detail', 'Pelapor', 'Email', 'Kelurahan', 'Kecamatan',
                'TPS Terdekat', 'Latitude', 'Longitude',
                'Poin Diberikan', 'Tanggal Lapor', 'Tanggal Verifikasi', 'Tanggal Selesai',
            ]);
            foreach ($rows as $r) {
                fputcsv($out, [
                    $r->id,
                    $kat_labels[$r->kategori] ?? $r->kategori,
                    $status_labels[$r->status] ?? $r->status,
                    $r->priority,
                    $r->deskripsi,
                    $r->address_detail,
                    $r->reporter_name,
                    $r->reporter_email,
                    $r->kelurahan,
                    $r->kecamatan,
                    $r->tps_name,
                    $r->lat,
                    $r->lng,
                    $r->poin_diberikan,
                    $r->created_at,
                    $r->verified_at,
                    $r->resolved_at,
                ]);
            }
            fclose($out);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    public function tpsCsv(): StreamedResponse
    {
        $rows = DB::select("
            SELECT
                ts.id, ts.code, ts.name, ts.address, ts.kelurahan, ts.kecamatan,
                ts.status, ts.kapasitas_m3, ts.volume_saat_ini,
                CASE WHEN ts.kapasitas_m3 > 0
                     THEN ROUND((ts.volume_saat_ini / ts.kapasitas_m3) * 100, 1)
                     ELSE 0 END AS persen_volume,
                ts.is_active, ts.jadwal_angkut::text AS jadwal,
                u.name AS diupdate_oleh, ts.updated_at,
                ST_Y(ts.location) AS lat, ST_X(ts.location) AS lng
            FROM tps_stations ts
            LEFT JOIN users u ON u.id = ts.last_updated_by
            ORDER BY ts.kecamatan, ts.name
        ");

        $filename = 'tps-status-smarttrash-' . date('Ymd-His') . '.csv';

        return response()->streamDownload(function () use ($rows) {
            $out = fopen('php://output', 'w');
            fputs($out, "\xEF\xBB\xBF");
            fputcsv($out, [
                'ID', 'Kode', 'Nama TPS', 'Alamat', 'Kelurahan', 'Kecamatan',
                'Status', 'Kapasitas (m³)', 'Volume Saat Ini (m³)', 'Persen Volume (%)',
                'Aktif', 'Jadwal Angkut', 'Latitude', 'Longitude',
                'Diupdate Oleh', 'Terakhir Update',
            ]);
            foreach ($rows as $r) {
                fputcsv($out, [
                    $r->id, $r->code, $r->name, $r->address,
                    $r->kelurahan, $r->kecamatan, $r->status,
                    $r->kapasitas_m3, $r->volume_saat_ini, $r->persen_volume,
                    $r->is_active ? 'Ya' : 'Tidak',
                    $r->jadwal, $r->lat, $r->lng,
                    $r->diupdate_oleh, $r->updated_at,
                ]);
            }
            fclose($out);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    public function analyticsCsv(Request $request): StreamedResponse
    {
        $from = $request->get('from', now()->subDays(30)->format('Y-m-d'));
        $to   = $request->get('to',   now()->format('Y-m-d'));

        $rows = DB::select("
            SELECT
                DATE(wr.created_at) AS tanggal,
                wr.kategori, wr.status,
                u.kecamatan,
                COUNT(*) AS jumlah
            FROM waste_reports wr
            JOIN users u ON u.id = wr.reporter_id
            WHERE DATE(wr.created_at) BETWEEN ? AND ?
            GROUP BY DATE(wr.created_at), wr.kategori, wr.status, u.kecamatan
            ORDER BY tanggal, kecamatan, kategori
        ", [$from, $to]);

        $filename = 'analytics-smarttrash-' . $from . '_' . $to . '.csv';

        return response()->streamDownload(function () use ($rows) {
            $out = fopen('php://output', 'w');
            fputs($out, "\xEF\xBB\xBF");
            fputcsv($out, ['Tanggal', 'Kategori', 'Status', 'Kecamatan', 'Jumlah']);
            foreach ($rows as $r) {
                fputcsv($out, [$r->tanggal, $r->kategori, $r->status, $r->kecamatan, $r->jumlah]);
            }
            fclose($out);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }
}

<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\WasteReport;
use App\Notifications\LaporanSelesai;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class LaporanController extends Controller
{
    public function index(Request $request): Response
    {
        $status   = $request->get('status', 'all');
        $kategori = $request->get('kategori', 'all');

        $where = ['1=1'];
        $binds = [];

        if ($status !== 'all') {
            $where[] = 'wr.status = ?';
            $binds[] = $status;
        }
        if ($kategori !== 'all') {
            $where[] = 'wr.kategori = ?';
            $binds[] = $kategori;
        }

        $whereStr = implode(' AND ', $where);

        $rows = DB::select("
            SELECT wr.id, wr.kategori, wr.deskripsi, wr.address_detail,
                   wr.status, wr.priority, wr.poin_diberikan, wr.created_at,
                   wr.verified_at, wr.resolved_at,
                   ST_Y(wr.location) AS lat, ST_X(wr.location) AS lng,
                   u.name AS reporter_name, u.kecamatan AS reporter_kecamatan,
                   ts.name AS tps_name,
                   v.name AS verified_by_name
            FROM waste_reports wr
            JOIN users u ON u.id = wr.reporter_id
            LEFT JOIN tps_stations ts ON ts.id = wr.tps_id
            LEFT JOIN users v ON v.id = wr.verified_by
            WHERE {$whereStr}
            ORDER BY wr.priority DESC, wr.created_at DESC
            LIMIT 50
        ", $binds);

        $kat_labels = [
            'sampah_liar' => 'Sampah Liar', 'tps_penuh' => 'TPS Penuh',
            'b3_terbuang' => 'Limbah B3', 'got_tersumbat' => 'Got Tersumbat',
            'bangkai' => 'Bangkai', 'lainnya' => 'Lainnya',
        ];

        $laporan = array_map(fn ($r) => [
            'id'                  => $r->id,
            'kategori'            => $r->kategori,
            'kategori_label'      => $kat_labels[$r->kategori] ?? $r->kategori,
            'deskripsi'           => $r->deskripsi,
            'address_detail'      => $r->address_detail,
            'status'              => $r->status,
            'priority'            => (int) $r->priority,
            'poin_diberikan'      => $r->poin_diberikan,
            'created_at'          => $r->created_at,
            'verified_at'         => $r->verified_at,
            'resolved_at'         => $r->resolved_at,
            'lat'                 => $r->lat !== null ? (float) $r->lat : null,
            'lng'                 => $r->lng !== null ? (float) $r->lng : null,
            'reporter_name'       => $r->reporter_name,
            'reporter_kecamatan'  => $r->reporter_kecamatan,
            'tps_name'            => $r->tps_name,
            'verified_by_name'    => $r->verified_by_name,
        ], $rows);

        return Inertia::render('Admin/Laporan', [
            'laporan'        => $laporan,
            'filterStatus'   => $status,
            'filterKategori' => $kategori,
        ]);
    }

    public function verify(int $id): RedirectResponse
    {
        $report = WasteReport::findOrFail($id);
        $report->verify(auth()->user());
        return back()->with('success', 'Laporan berhasil diverifikasi.');
    }

    public function resolve(Request $request, int $id): RedirectResponse
    {
        $data   = $request->validate(['poin' => ['nullable', 'integer', 'min:0', 'max:100']]);
        $report = WasteReport::findOrFail($id);
        $report->resolve(auth()->user(), $data['poin'] ?? 20);

        // Beri poin ke pelapor
        $poin  = $data['poin'] ?? 20;
        $stats = $report->reporter?->stats;
        if ($stats) {
            $stats->tambahPoin($poin, 'laporan_resolved', $id, 'Laporan diselesaikan oleh admin');
            $stats->incrementVerified();
        }

        // Notifikasi ke pelapor
        $report->refresh();
        if ($report->reporter) {
            $report->reporter->notify(new LaporanSelesai($report));
        }

        return back()->with('success', 'Laporan ditandai selesai dan poin diberikan.');
    }

    public function reject(Request $request, int $id): RedirectResponse
    {
        $data   = $request->validate(['alasan' => ['nullable', 'string', 'max:255']]);
        $report = WasteReport::findOrFail($id);
        $report->reject(auth()->user(), $data['alasan'] ?? '');
        return back()->with('success', 'Laporan ditolak.');
    }
}

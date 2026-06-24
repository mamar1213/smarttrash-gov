<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class PetaController extends Controller
{
    public function index(): Response
    {
        $tpsPoints = DB::select("
            SELECT
                ts.id, ts.name, ts.code, ts.address, ts.kelurahan, ts.kecamatan,
                ts.status, ts.kapasitas_m3, ts.volume_saat_ini, ts.is_active,
                ts.jadwal_angkut,
                ST_Y(ts.location) AS lat, ST_X(ts.location) AS lng
            FROM tps_stations ts
            ORDER BY ts.name
        ");

        $laporanPoints = DB::select("
            SELECT
                wr.id, wr.kategori, wr.status, wr.priority, wr.created_at,
                ST_Y(wr.location) AS lat, ST_X(wr.location) AS lng,
                u.name AS reporter_name
            FROM waste_reports wr
            JOIN users u ON u.id = wr.reporter_id
            WHERE wr.location IS NOT NULL
              AND wr.created_at >= NOW() - INTERVAL '30 days'
            ORDER BY wr.created_at DESC
            LIMIT 200
        ");

        $kat_labels = [
            'sampah_liar' => 'Sampah Liar', 'tps_penuh' => 'TPS Penuh',
            'b3_terbuang' => 'Limbah B3', 'got_tersumbat' => 'Got Tersumbat',
            'bangkai' => 'Bangkai', 'lainnya' => 'Lainnya',
        ];

        return Inertia::render('Admin/PetaTps', [
            'tpsPoints' => array_map(fn ($t) => [
                'id'              => $t->id,
                'name'            => $t->name,
                'code'            => $t->code,
                'address'         => $t->address,
                'kelurahan'       => $t->kelurahan,
                'kecamatan'       => $t->kecamatan,
                'status'          => $t->status,
                'kapasitas_m3'    => $t->kapasitas_m3 !== null ? (float) $t->kapasitas_m3 : null,
                'volume_saat_ini' => $t->volume_saat_ini !== null ? (float) $t->volume_saat_ini : null,
                'is_active'       => (bool) $t->is_active,
                'jadwal_angkut'   => json_decode($t->jadwal_angkut ?? '[]', true),
                'lat'             => $t->lat !== null ? (float) $t->lat : null,
                'lng'             => $t->lng !== null ? (float) $t->lng : null,
            ], $tpsPoints),

            'laporanPoints' => array_map(fn ($r) => [
                'id'            => $r->id,
                'kategori'      => $kat_labels[$r->kategori] ?? $r->kategori,
                'status'        => $r->status,
                'priority'      => (int) $r->priority,
                'created_at'    => $r->created_at,
                'lat'           => (float) $r->lat,
                'lng'           => (float) $r->lng,
                'reporter_name' => $r->reporter_name,
            ], $laporanPoints),
        ]);
    }
}

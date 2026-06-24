<?php

namespace App\Http\Controllers\Admin;

use App\Events\TpsStatusUpdated;
use App\Http\Controllers\Controller;
use App\Http\Controllers\Warga\PetaController;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class TpsController extends Controller
{
    private const VALID_STATUS = ['kosong', 'normal', 'penuh', 'overflow', 'nonaktif'];

    public function index(): Response
    {
        $rows = DB::select("
            SELECT
                ts.id, ts.name, ts.code, ts.address, ts.kelurahan, ts.kecamatan,
                ts.status, ts.kapasitas_m3, ts.volume_saat_ini, ts.is_active,
                ts.jadwal_angkut::text AS jadwal_json,
                ST_Y(ts.location) AS lat, ST_X(ts.location) AS lng,
                u.name AS updated_by_name
            FROM tps_stations ts
            LEFT JOIN users u ON u.id = ts.last_updated_by
            ORDER BY ts.kecamatan, ts.name
        ");

        $tps = array_map(fn ($r) => [
            'id'              => $r->id,
            'name'            => $r->name,
            'code'            => $r->code,
            'address'         => $r->address,
            'kelurahan'       => $r->kelurahan,
            'kecamatan'       => $r->kecamatan,
            'status'          => $r->status,
            'kapasitas_m3'    => $r->kapasitas_m3 !== null ? (float) $r->kapasitas_m3 : null,
            'volume_saat_ini' => $r->volume_saat_ini !== null ? (float) $r->volume_saat_ini : null,
            'is_active'       => (bool) $r->is_active,
            'jadwal_angkut'   => $r->jadwal_json ? json_decode($r->jadwal_json) : [],
            'lat'             => $r->lat !== null ? (float) $r->lat : null,
            'lng'             => $r->lng !== null ? (float) $r->lng : null,
            'updated_by_name' => $r->updated_by_name,
        ], $rows);

        $ringkasan = [];
        foreach (self::VALID_STATUS as $s) {
            $ringkasan[$s] = count(array_filter($tps, fn ($t) => $t['status'] === $s));
        }

        return Inertia::render('Admin/TpsManagement', [
            'tpsStations' => $tps,
            'ringkasan'   => $ringkasan,
        ]);
    }

    public function updateStatus(Request $request, int $id): RedirectResponse
    {
        $data = $request->validate([
            'status'          => ['required', 'in:' . implode(',', self::VALID_STATUS)],
            'volume_saat_ini' => ['nullable', 'numeric', 'min:0'],
        ]);

        DB::statement(
            'UPDATE tps_stations SET status = ?, volume_saat_ini = COALESCE(?, volume_saat_ini),
             last_updated_by = ?, updated_at = NOW() WHERE id = ?',
            [$data['status'], $data['volume_saat_ini'] ?? null, auth()->id(), $id]
        );

        $tps = DB::selectOne('SELECT name, kapasitas_m3, volume_saat_ini FROM tps_stations WHERE id = ?', [$id]);
        broadcast(new TpsStatusUpdated(
            id: $id,
            name: $tps->name,
            status: $data['status'],
            volume_saat_ini: $tps->volume_saat_ini !== null ? (float) $tps->volume_saat_ini : null,
            kapasitas_m3: $tps->kapasitas_m3 !== null ? (float) $tps->kapasitas_m3 : null,
        ))->toOthers();

        PetaController::clearCache();

        return back()->with('success', 'Status TPS berhasil diperbarui.');
    }
}

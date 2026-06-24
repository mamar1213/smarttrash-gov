<?php

namespace App\Http\Controllers\Warga;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class JadwalController extends Controller
{
    public function index(): Response
    {
        $user = auth()->user();

        // TPS di kecamatan user dengan jadwal angkut
        $tpsKelurahan = DB::select("
            SELECT id, code, name, address, kelurahan, kecamatan,
                   status, kapasitas_m3, volume_saat_ini,
                   jadwal_angkut::text AS jadwal_angkut,
                   CASE WHEN kapasitas_m3 > 0
                        THEN ROUND((volume_saat_ini / kapasitas_m3) * 100, 1)
                        ELSE 0 END AS persen_volume,
                   ST_Y(location) AS lat, ST_X(location) AS lng
            FROM tps_stations
            WHERE kecamatan = ? AND is_active = true AND jadwal_angkut IS NOT NULL
            ORDER BY kelurahan, name
        ", [$user->kecamatan]);

        // Semua jadwal unik (untuk tampil di kalender mingguan)
        $semuaJadwal = [];
        foreach ($tpsKelurahan as $tps) {
            $jadwal = json_decode($tps->jadwal_angkut ?? '[]', true);
            foreach ($jadwal as $hari) {
                $hari = ucfirst(strtolower($hari));
                if (!isset($semuaJadwal[$hari])) $semuaJadwal[$hari] = [];
                $semuaJadwal[$hari][] = $tps->name;
            }
        }

        // Kecamatan lain (untuk dropdown ganti area)
        $kecamatanList = DB::select("
            SELECT DISTINCT kecamatan FROM tps_stations
            WHERE is_active = true AND kecamatan IS NOT NULL
            ORDER BY kecamatan
        ");

        return Inertia::render('Warga/Jadwal', [
            'tpsKelurahan' => array_map(fn ($t) => [
                'id'             => $t->id,
                'code'           => $t->code,
                'name'           => $t->name,
                'address'        => $t->address,
                'kelurahan'      => $t->kelurahan,
                'kecamatan'      => $t->kecamatan,
                'status'         => $t->status,
                'kapasitas_m3'   => $t->kapasitas_m3,
                'volume_saat_ini'=> $t->volume_saat_ini,
                'persen_volume'  => (float) $t->persen_volume,
                'jadwal_angkut'  => array_map(fn($h) => ucfirst(strtolower($h)), json_decode($t->jadwal_angkut ?? '[]', true)),
                'lat'            => $t->lat !== null ? (float) $t->lat : null,
                'lng'            => $t->lng !== null ? (float) $t->lng : null,
            ], $tpsKelurahan),
            'jadwalMinggu'  => $semuaJadwal,
            'kecamatanList' => array_column($kecamatanList, 'kecamatan'),
            'myKecamatan'   => $user->kecamatan,
        ]);
    }

    public function byKecamatan(string $kecamatan): Response
    {
        $user = auth()->user();

        $tps = DB::select("
            SELECT id, code, name, address, kelurahan, kecamatan,
                   status, kapasitas_m3, volume_saat_ini,
                   jadwal_angkut::text AS jadwal_angkut,
                   CASE WHEN kapasitas_m3 > 0
                        THEN ROUND((volume_saat_ini / kapasitas_m3) * 100, 1)
                        ELSE 0 END AS persen_volume,
                   ST_Y(location) AS lat, ST_X(location) AS lng
            FROM tps_stations
            WHERE kecamatan = ? AND is_active = true AND jadwal_angkut IS NOT NULL
            ORDER BY kelurahan, name
        ", [$kecamatan]);

        $semuaJadwal = [];
        foreach ($tps as $t) {
            $jadwal = json_decode($t->jadwal_angkut ?? '[]', true);
            foreach ($jadwal as $hari) {
                $hari = ucfirst(strtolower($hari));
                if (!isset($semuaJadwal[$hari])) $semuaJadwal[$hari] = [];
                $semuaJadwal[$hari][] = $t->name;
            }
        }

        $kecamatanList = DB::select("
            SELECT DISTINCT kecamatan FROM tps_stations
            WHERE is_active = true AND kecamatan IS NOT NULL
            ORDER BY kecamatan
        ");

        return Inertia::render('Warga/Jadwal', [
            'tpsKelurahan' => array_map(fn ($t) => [
                'id'             => $t->id,
                'code'           => $t->code,
                'name'           => $t->name,
                'address'        => $t->address,
                'kelurahan'      => $t->kelurahan,
                'kecamatan'      => $t->kecamatan,
                'status'         => $t->status,
                'kapasitas_m3'   => $t->kapasitas_m3,
                'volume_saat_ini'=> $t->volume_saat_ini,
                'persen_volume'  => (float) $t->persen_volume,
                'jadwal_angkut'  => array_map(fn($h) => ucfirst(strtolower($h)), json_decode($t->jadwal_angkut ?? '[]', true)),
                'lat'            => $t->lat !== null ? (float) $t->lat : null,
                'lng'            => $t->lng !== null ? (float) $t->lng : null,
            ], $tps),
            'jadwalMinggu'  => $semuaJadwal,
            'kecamatanList' => array_column($kecamatanList, 'kecamatan'),
            'myKecamatan'   => $kecamatan,
        ]);
    }
}

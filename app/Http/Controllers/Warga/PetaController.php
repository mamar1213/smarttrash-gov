<?php

namespace App\Http\Controllers\Warga;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class PetaController extends Controller
{
    public function index(): Response
    {
        $rows = DB::select("
            SELECT
                id, name, code, address, kelurahan, kecamatan,
                status, kapasitas_m3, volume_saat_ini,
                jadwal_angkut::text AS jadwal_json,
                ST_Y(location) AS lat,
                ST_X(location) AS lng
            FROM tps_stations
            WHERE is_active = true AND location IS NOT NULL
            ORDER BY kecamatan, name
        ");

        $tpsStations = array_map(fn ($r) => [
            'id'              => $r->id,
            'name'            => $r->name,
            'code'            => $r->code,
            'address'         => $r->address,
            'kelurahan'       => $r->kelurahan,
            'kecamatan'       => $r->kecamatan,
            'status'          => $r->status,
            'kapasitas_m3'    => $r->kapasitas_m3 !== null ? (float) $r->kapasitas_m3 : null,
            'volume_saat_ini' => $r->volume_saat_ini !== null ? (float) $r->volume_saat_ini : null,
            'jadwal_angkut'   => $r->jadwal_json ? json_decode($r->jadwal_json) : [],
            'lat'             => (float) $r->lat,
            'lng'             => (float) $r->lng,
        ], $rows);

        $ringkasan = [
            'total'    => count($tpsStations),
            'kosong'   => count(array_filter($tpsStations, fn ($t) => $t['status'] === 'kosong')),
            'normal'   => count(array_filter($tpsStations, fn ($t) => $t['status'] === 'normal')),
            'penuh'    => count(array_filter($tpsStations, fn ($t) => $t['status'] === 'penuh')),
            'overflow' => count(array_filter($tpsStations, fn ($t) => $t['status'] === 'overflow')),
        ];

        return Inertia::render('Warga/PetaTps', [
            'tpsStations' => $tpsStations,
            'ringkasan'   => $ringkasan,
        ]);
    }

    /** Cari TPS terdekat dari koordinat user — dipanggil via Inertia visit */
    public function terdekat(Request $request): Response
    {
        $request->validate([
            'lat' => ['required', 'numeric'],
            'lng' => ['required', 'numeric'],
        ]);

        $lat = (float) $request->lat;
        $lng = (float) $request->lng;

        $rows = DB::select("
            SELECT
                id, name, code, address, kelurahan, kecamatan,
                status, kapasitas_m3, volume_saat_ini,
                jadwal_angkut::text AS jadwal_json,
                ST_Y(location) AS lat,
                ST_X(location) AS lng,
                ROUND(ST_Distance(location::geography, ST_MakePoint(?, ?)::geography)::numeric, 0) AS jarak_meter
            FROM tps_stations
            WHERE is_active = true
              AND location IS NOT NULL
              AND ST_DWithin(location::geography, ST_MakePoint(?, ?)::geography, 5000)
            ORDER BY jarak_meter
            LIMIT 5
        ", [$lng, $lat, $lng, $lat]);

        $terdekat = array_map(fn ($r) => [
            'id'              => $r->id,
            'name'            => $r->name,
            'code'            => $r->code,
            'address'         => $r->address,
            'kelurahan'       => $r->kelurahan,
            'kecamatan'       => $r->kecamatan,
            'status'          => $r->status,
            'kapasitas_m3'    => $r->kapasitas_m3 !== null ? (float) $r->kapasitas_m3 : null,
            'volume_saat_ini' => $r->volume_saat_ini !== null ? (float) $r->volume_saat_ini : null,
            'jadwal_angkut'   => $r->jadwal_json ? json_decode($r->jadwal_json) : [],
            'lat'             => (float) $r->lat,
            'lng'             => (float) $r->lng,
            'jarak_meter'     => (int) $r->jarak_meter,
        ], $rows);

        // Ambil semua TPS (untuk tetap tampilkan peta penuh)
        $allRows = DB::select("
            SELECT id, name, code, address, kelurahan, kecamatan,
                   status, kapasitas_m3, volume_saat_ini,
                   jadwal_angkut::text AS jadwal_json,
                   ST_Y(location) AS lat, ST_X(location) AS lng
            FROM tps_stations WHERE is_active = true AND location IS NOT NULL
            ORDER BY kecamatan, name
        ");

        $tpsStations = array_map(fn ($r) => [
            'id'              => $r->id,
            'name'            => $r->name,
            'code'            => $r->code,
            'address'         => $r->address,
            'kelurahan'       => $r->kelurahan,
            'kecamatan'       => $r->kecamatan,
            'status'          => $r->status,
            'kapasitas_m3'    => $r->kapasitas_m3 !== null ? (float) $r->kapasitas_m3 : null,
            'volume_saat_ini' => $r->volume_saat_ini !== null ? (float) $r->volume_saat_ini : null,
            'jadwal_angkut'   => $r->jadwal_json ? json_decode($r->jadwal_json) : [],
            'lat'             => (float) $r->lat,
            'lng'             => (float) $r->lng,
        ], $allRows);

        $ringkasan = [
            'total'    => count($tpsStations),
            'kosong'   => count(array_filter($tpsStations, fn ($t) => $t['status'] === 'kosong')),
            'normal'   => count(array_filter($tpsStations, fn ($t) => $t['status'] === 'normal')),
            'penuh'    => count(array_filter($tpsStations, fn ($t) => $t['status'] === 'penuh')),
            'overflow' => count(array_filter($tpsStations, fn ($t) => $t['status'] === 'overflow')),
        ];

        return Inertia::render('Warga/PetaTps', [
            'tpsStations'  => $tpsStations,
            'ringkasan'    => $ringkasan,
            'terdekat'     => $terdekat,
            'userLat'      => $lat,
            'userLng'      => $lng,
        ]);
    }
}

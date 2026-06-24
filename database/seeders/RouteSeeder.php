<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class RouteSeeder extends Seeder
{
    public function run(): void
    {
        $petugas = User::where('email', 'petugas@smarttrash.sby.go.id')->first();
        if (!$petugas) return;

        // Jangan duplikasi jika sudah ada rute hari ini
        $sudahAda = DB::selectOne(
            "SELECT id FROM collection_routes WHERE petugas_id = ? AND tanggal = ?",
            [$petugas->id, today()->toDateString()]
        );
        if ($sudahAda) return;

        // Ambil TPS penuh/overflow dulu, lalu TPS lain supaya ada 5 stop
        $tpsRows = DB::select("
            SELECT id FROM tps_stations
            WHERE is_active = true AND location IS NOT NULL
            ORDER BY CASE status WHEN 'overflow' THEN 0 WHEN 'penuh' THEN 1 ELSE 2 END, id
            LIMIT 5
        ");

        if (empty($tpsRows)) return;

        $sequence = array_map(fn ($t, $i) => [
            'order'   => $i + 1,
            'tps_id'  => (int) $t->id,
            'status'  => 'pending',
            'tiba_at' => null,
            'catatan' => null,
        ], $tpsRows, array_keys($tpsRows));

        DB::statement("
            INSERT INTO collection_routes
                (petugas_id, tanggal, status, tps_sequence, estimasi_durasi, engine_used, created_at, updated_at)
            VALUES (?, ?, 'pending', ?::jsonb, ?, 'nearest_neighbor', NOW(), NOW())
        ", [
            $petugas->id,
            today()->toDateString(),
            json_encode($sequence),
            count($sequence) * 20,
        ]);
    }
}

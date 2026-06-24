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

        $tpsRows = DB::select("
            SELECT id FROM tps_stations
            WHERE is_active = true AND location IS NOT NULL
            ORDER BY id LIMIT 8
        ");

        if (empty($tpsRows)) return;

        $tpsIds = array_map(fn ($t) => (int) $t->id, $tpsRows);

        $this->seedRiwayat($petugas->id, $tpsIds);
        $this->seedHariIni($petugas->id, $tpsIds);
    }

    // ── Riwayat 14 hari terakhir ────────────────────────────────

    private function seedRiwayat(int $petugasId, array $tpsIds): void
    {
        // [hari_lalu, total_tps, tps_selesai, ada_kendala, status]
        $plans = [
            [1,  5, 5, false, 'completed'],
            [2,  6, 5, true,  'completed'],
            [3,  4, 4, false, 'completed'],
            [5,  7, 6, true,  'completed'],
            [6,  5, 5, false, 'completed'],
            [7,  6, 6, false, 'completed'],
            [8,  4, 3, true,  'completed'],
            [9,  5, 5, false, 'completed'],
            [12, 6, 5, false, 'completed'],
            [13, 5, 4, true,  'completed'],
            [14, 3, 3, false, 'completed'],
            [16, 6, 0, false, 'cancelled'],
            [19, 5, 5, false, 'completed'],
            [20, 7, 6, true,  'completed'],
        ];

        foreach ($plans as [$daysAgo, $total, $selesai, $adaKendala, $status]) {
            $tanggal = now()->subDays($daysAgo)->toDateString();

            $sudahAda = DB::selectOne(
                "SELECT id FROM collection_routes WHERE petugas_id = ? AND tanggal = ?",
                [$petugasId, $tanggal]
            );
            if ($sudahAda) continue;

            $picks   = array_slice($tpsIds, 0, $total);
            $sequence = $this->buildSequence($picks, $selesai, $adaKendala, $tanggal);

            $jarakM     = rand(8, 22) * 1000;
            $estiMenit  = $total * 20;
            $mulaiJam   = mktime(7, rand(0, 30), 0, (int) date('m', strtotime($tanggal)), (int) date('d', strtotime($tanggal)), (int) date('Y', strtotime($tanggal)));
            $selesaiJam = $mulaiJam + ($estiMenit + rand(-10, 20)) * 60;

            $startedAt   = $status !== 'cancelled' ? date('Y-m-d H:i:s', $mulaiJam)   : null;
            $completedAt = $status === 'completed'  ? date('Y-m-d H:i:s', $selesaiJam) : null;

            DB::statement("
                INSERT INTO collection_routes
                    (petugas_id, tanggal, status, tps_sequence, estimasi_durasi,
                     total_distance_m, engine_used, started_at, completed_at, created_at, updated_at)
                VALUES (?, ?, ?, ?::jsonb, ?, ?, 'nearest_neighbor', ?, ?, NOW(), NOW())
            ", [
                $petugasId,
                $tanggal,
                $status,
                json_encode($sequence),
                $estiMenit,
                $jarakM,
                $startedAt,
                $completedAt,
            ]);
        }
    }

    // ── Rute hari ini (pending, siap dipakai demo) ───────────────

    private function seedHariIni(int $petugasId, array $tpsIds): void
    {
        $today = today()->toDateString();

        $sudahAda = DB::selectOne(
            "SELECT id FROM collection_routes WHERE petugas_id = ? AND tanggal = ?",
            [$petugasId, $today]
        );
        if ($sudahAda) return;

        $picks    = array_slice($tpsIds, 0, 5);
        $sequence = array_map(fn ($id, $i) => [
            'order'   => $i + 1,
            'tps_id'  => $id,
            'status'  => 'pending',
            'tiba_at' => null,
            'catatan' => null,
        ], $picks, array_keys($picks));

        DB::statement("
            INSERT INTO collection_routes
                (petugas_id, tanggal, status, tps_sequence, estimasi_durasi,
                 total_distance_m, engine_used, created_at, updated_at)
            VALUES (?, ?, 'pending', ?::jsonb, ?, ?, 'nearest_neighbor', NOW(), NOW())
        ", [
            $petugasId,
            $today,
            json_encode($sequence),
            count($picks) * 20,
            rand(10, 18) * 1000,
        ]);
    }

    // ── Helper: bangun sequence dengan status realistis ──────────

    private function buildSequence(array $tpsIds, int $selesai, bool $adaKendala, string $tanggal): array
    {
        $seq      = [];
        $jamMulai = mktime(7, 30, 0, (int) date('m', strtotime($tanggal)), (int) date('d', strtotime($tanggal)), (int) date('Y', strtotime($tanggal)));

        foreach ($tpsIds as $i => $id) {
            $tibaAt  = date('Y-m-d\TH:i:s\Z', $jamMulai + ($i * 25 * 60));
            $isLast  = $i === count($tpsIds) - 1;

            if ($i < $selesai) {
                // TPS terakhir dari yang selesai → kendala jika diminta
                $useKendala = $adaKendala && ($i === $selesai - 1);
                $seq[] = [
                    'order'   => $i + 1,
                    'tps_id'  => $id,
                    'status'  => $useKendala ? 'kendala' : 'selesai',
                    'tiba_at' => $tibaAt,
                    'catatan' => $useKendala ? 'Akses jalan ditutup, tidak bisa masuk ke lokasi TPS.' : null,
                ];
            } else {
                $seq[] = [
                    'order'   => $i + 1,
                    'tps_id'  => $id,
                    'status'  => 'pending',
                    'tiba_at' => null,
                    'catatan' => null,
                ];
            }
        }

        return $seq;
    }
}

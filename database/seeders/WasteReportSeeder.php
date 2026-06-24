<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\UserStats;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class WasteReportSeeder extends Seeder
{
    public function run(): void
    {
        $warga = User::where('email', 'warga@smarttrash.sby.go.id')->first();
        if (!$warga) return;

        // Jangan duplikasi
        $count = DB::selectOne('SELECT COUNT(*) AS cnt FROM waste_reports WHERE reporter_id = ?', [$warga->id]);
        if ($count->cnt > 0) return;

        $tpsRows = DB::select("SELECT id FROM tps_stations WHERE location IS NOT NULL LIMIT 5");
        $tpsIds  = array_column($tpsRows, 'id');
        if (empty($tpsIds)) return;

        $admin   = User::where('email', 'admin@smarttrash.sby.go.id')->first();

        $laporan = [
            [
                'kategori'       => 'sampah_liar',
                'deskripsi'      => 'Ada tumpukan sampah liar di pinggir jalan, sudah berhari-hari tidak diangkut.',
                'address_detail' => 'Jl. Bratang Binangun No. 12, depan apotek',
                'status'         => 'resolved',
                'priority'       => 2,
                'poin'           => 20,
                'lat'            => -7.296,
                'lng'            => 112.754,
                'tps_id'         => $tpsIds[0] ?? null,
                'days_ago'       => 15,
            ],
            [
                'kategori'       => 'tps_penuh',
                'deskripsi'      => 'TPS di depan pasar sudah meluap, bau menyengat.',
                'address_detail' => 'TPS depan Pasar Bratang, Gubeng',
                'status'         => 'verified',
                'priority'       => 3,
                'poin'           => 0,
                'lat'            => -7.294,
                'lng'            => 112.756,
                'tps_id'         => $tpsIds[1] ?? null,
                'days_ago'       => 7,
            ],
            [
                'kategori'       => 'b3_terbuang',
                'deskripsi'      => 'Ada kaleng cat dan botol thinner dibuang di saluran air.',
                'address_detail' => 'Gang Mawar RT 03 RW 07, Bratang',
                'status'         => 'in_progress',
                'priority'       => 4,
                'poin'           => 0,
                'lat'            => -7.293,
                'lng'            => 112.752,
                'tps_id'         => null,
                'days_ago'       => 3,
            ],
            [
                'kategori'       => 'got_tersumbat',
                'deskripsi'      => 'Saluran air tersumbat sampah plastik, air menggenang di jalan.',
                'address_detail' => 'Jl. Nginden Semolo, depan SDN 01',
                'status'         => 'submitted',
                'priority'       => 2,
                'poin'           => 0,
                'lat'            => -7.298,
                'lng'            => 112.758,
                'tps_id'         => null,
                'days_ago'       => 1,
            ],
            [
                'kategori'       => 'lainnya',
                'deskripsi'      => 'Pohon tumbang menutupi tempat sampah komunal.',
                'address_detail' => 'Jl. Manyar No. 45',
                'status'         => 'resolved',
                'priority'       => 1,
                'poin'           => 15,
                'lat'            => -7.275,
                'lng'            => 112.765,
                'tps_id'         => $tpsIds[2] ?? null,
                'days_ago'       => 20,
            ],
        ];

        $totalPoin     = 0;
        $laporanSelesai = 0;

        foreach ($laporan as $l) {
            $createdAt  = now()->subDays($l['days_ago']);
            $verifiedAt = in_array($l['status'], ['verified','in_progress','resolved'])
                ? $createdAt->copy()->addHours(2) : null;
            $resolvedAt = $l['status'] === 'resolved'
                ? $createdAt->copy()->addHours(rand(5, 24)) : null;

            DB::statement("
                INSERT INTO waste_reports
                    (reporter_id, tps_id, address_detail, kategori, deskripsi,
                     status, priority, poin_diberikan, verified_by, resolved_by,
                     verified_at, resolved_at, audit_log, location, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?,
                        ?, ?, ?, ?, ?,
                        ?, ?, '[]'::jsonb,
                        ST_SetSRID(ST_MakePoint(?, ?), 4326), ?, ?)
            ", [
                $warga->id,
                $l['tps_id'],
                $l['address_detail'],
                $l['kategori'],
                $l['deskripsi'],
                $l['status'],
                $l['priority'],
                $l['poin'],
                $verifiedAt ? ($admin?->id) : null,
                $resolvedAt ? ($admin?->id) : null,
                $verifiedAt,
                $resolvedAt,
                $l['lng'],
                $l['lat'],
                $createdAt,
                $createdAt,
            ]);

            if ($l['status'] === 'resolved') {
                $totalPoin += $l['poin'];
                $laporanSelesai++;
            }
        }

        // Update stats warga
        $stats = $warga->stats;
        if ($stats) {
            $jumlah = count($laporan);
            DB::statement("
                UPDATE user_stats
                SET laporan_dibuat = ?, laporan_verified = ?, total_poin = total_poin + ?, updated_at = NOW()
                WHERE user_id = ?
            ", [$jumlah, $laporanSelesai, ($jumlah * 5) + $totalPoin, $warga->id]);

            $stats->refresh();
            $stats->checkAndAwardBadges();
        }
    }
}

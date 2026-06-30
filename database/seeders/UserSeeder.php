<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\UserStats;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $users = [
            [
                'role'          => 'super_admin',
                'name'          => 'Super Admin SmartTrash',
                'email'         => 'superadmin@smarttrash.id',
                'password'      => 'password',
                'kelurahan'     => null,
                'kecamatan'     => null,
                'phone'         => '081234560000',
                'instansi_nama' => null,
                'is_active'     => true,
            ],
            [
                'role'          => 'admin',
                'name'          => 'Admin DLH Surabaya',
                'email'         => 'admin@smarttrash.sby.go.id',
                'password'      => 'password',
                'kelurahan'     => 'Ketabang',
                'kecamatan'     => 'Genteng',
                'phone'         => '081234560001',
                'instansi_nama' => 'Dinas Lingkungan Hidup Kota Surabaya',
                'is_active'     => true,
            ],
            [
                'role'          => 'petugas',
                'name'          => 'Budi Santoso',
                'email'         => 'petugas@smarttrash.sby.go.id',
                'password'      => 'password',
                'kelurahan'     => 'Manyar Sabrangan',
                'kecamatan'     => 'Mulyorejo',
                'phone'         => '081234560002',
                'instansi_nama' => null,
                'is_active'     => true,
                'lat'           => -7.275,
                'lng'           => 112.765,
            ],
            [
                'role'          => 'warga',
                'name'          => 'Siti Rahayu',
                'email'         => 'warga@smarttrash.sby.go.id',
                'password'      => 'password',
                'kelurahan'     => 'Bratang Binangun',
                'kecamatan'     => 'Gubeng',
                'phone'         => '081234560003',
                'instansi_nama' => null,
                'is_active'     => true,
                'lat'           => -7.296,
                'lng'           => 112.754,
            ],
        ];

        foreach ($users as $data) {
            $lat = $data['lat'] ?? null;
            $lng = $data['lng'] ?? null;

            $user = User::updateOrCreate(
                ['email' => $data['email']],
                [
                    'name'          => $data['name'],
                    'password'      => Hash::make($data['password']),
                    'role'          => $data['role'],
                    'kelurahan'     => $data['kelurahan'],
                    'kecamatan'     => $data['kecamatan'],
                    'phone'         => $data['phone'],
                    'instansi_nama' => $data['instansi_nama'] ?? null,
                    'is_active'     => $data['is_active'],
                ]
            );

            if ($lat && $lng) {
                DB::statement(
                    'UPDATE users SET last_location = ST_SetSRID(ST_MakePoint(?, ?), 4326) WHERE id = ?',
                    [$lng, $lat, $user->id]
                );
            }

            UserStats::firstOrCreate(
                ['user_id' => $user->id],
                [
                    'total_poin'       => 0,
                    'laporan_dibuat'   => 0,
                    'laporan_verified' => 0,
                    'kuis_selesai'     => 0,
                    'updated_at'       => now(),
                ]
            );
        }
    }
}

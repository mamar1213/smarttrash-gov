<?php

namespace Database\Seeders;

use App\Models\TpsStation;
use Illuminate\Database\Seeder;

class TpsStationSeeder extends Seeder
{
    public function run(): void
    {
        // Data TPS real Surabaya dengan koordinat aktual
        $stations = [
            [
                'name'         => 'TPS Bratang',
                'code'         => 'TPS-GBG-001',
                'address'      => 'Jl. Bratang Gede, Kec. Gubeng',
                'kelurahan'    => 'Bratang Binangun',
                'kecamatan'    => 'Gubeng',
                'kapasitas_m3' => 15.0,
                'status'       => 'normal',
                'jadwal_angkut'=> ['senin', 'rabu', 'jumat'],
                'lat'          => -7.2963,
                'lng'          => 112.7543,
            ],
            [
                'name'         => 'TPS Menur Pumpungan',
                'code'         => 'TPS-SRO-001',
                'address'      => 'Jl. Menur Pumpungan, Kec. Sukolilo',
                'kelurahan'    => 'Menur Pumpungan',
                'kecamatan'    => 'Sukolilo',
                'kapasitas_m3' => 12.0,
                'status'       => 'penuh',
                'jadwal_angkut'=> ['selasa', 'kamis', 'sabtu'],
                'lat'          => -7.2826,
                'lng'          => 112.7691,
            ],
            [
                'name'         => 'TPS Keputih',
                'code'         => 'TPS-SKL-001',
                'address'      => 'Jl. Keputih Tegal, Kec. Sukolilo',
                'kelurahan'    => 'Keputih',
                'kecamatan'    => 'Sukolilo',
                'kapasitas_m3' => 20.0,
                'status'       => 'normal',
                'jadwal_angkut'=> ['senin', 'rabu', 'jumat'],
                'lat'          => -7.2912,
                'lng'          => 112.7931,
            ],
            [
                'name'         => 'TPS Manyar Sabrangan',
                'code'         => 'TPS-MLY-001',
                'address'      => 'Jl. Manyar Sabrangan, Kec. Mulyorejo',
                'kelurahan'    => 'Manyar Sabrangan',
                'kecamatan'    => 'Mulyorejo',
                'kapasitas_m3' => 10.0,
                'status'       => 'kosong',
                'jadwal_angkut'=> ['senin', 'kamis'],
                'lat'          => -7.2751,
                'lng'          => 112.7648,
            ],
            [
                'name'         => 'TPS Mulyorejo',
                'code'         => 'TPS-MLY-002',
                'address'      => 'Jl. Mulyorejo Utara, Kec. Mulyorejo',
                'kelurahan'    => 'Mulyorejo',
                'kecamatan'    => 'Mulyorejo',
                'kapasitas_m3' => 8.0,
                'status'       => 'normal',
                'jadwal_angkut'=> ['selasa', 'jumat'],
                'lat'          => -7.2694,
                'lng'          => 112.7732,
            ],
            [
                'name'         => 'TPS Kertajaya',
                'code'         => 'TPS-GBG-002',
                'address'      => 'Jl. Kertajaya Indah, Kec. Gubeng',
                'kelurahan'    => 'Kertajaya',
                'kecamatan'    => 'Gubeng',
                'kapasitas_m3' => 18.0,
                'status'       => 'normal',
                'jadwal_angkut'=> ['senin', 'rabu', 'jumat'],
                'lat'          => -7.2819,
                'lng'          => 112.7578,
            ],
            [
                'name'         => 'TPS Wonokromo',
                'code'         => 'TPS-WNK-001',
                'address'      => 'Jl. Wonokromo, Kec. Wonokromo',
                'kelurahan'    => 'Wonokromo',
                'kecamatan'    => 'Wonokromo',
                'kapasitas_m3' => 25.0,
                'status'       => 'penuh',
                'jadwal_angkut'=> ['setiap_hari'],
                'lat'          => -7.3175,
                'lng'          => 112.7336,
            ],
            [
                'name'         => 'TPS Rungkut Lor',
                'code'         => 'TPS-RKT-001',
                'address'      => 'Jl. Rungkut Lor, Kec. Rungkut',
                'kelurahan'    => 'Rungkut Lor',
                'kecamatan'    => 'Rungkut',
                'kapasitas_m3' => 14.0,
                'status'       => 'normal',
                'jadwal_angkut'=> ['selasa', 'kamis', 'sabtu'],
                'lat'          => -7.3193,
                'lng'          => 112.7871,
            ],
            [
                'name'         => 'TPS Kendangsari',
                'code'         => 'TPS-TNL-001',
                'address'      => 'Jl. Kendangsari, Kec. Tenggilis Mejoyo',
                'kelurahan'    => 'Kendangsari',
                'kecamatan'    => 'Tenggilis Mejoyo',
                'kapasitas_m3' => 10.0,
                'status'       => 'normal',
                'jadwal_angkut'=> ['senin', 'rabu', 'sabtu'],
                'lat'          => -7.3254,
                'lng'          => 112.7653,
            ],
            [
                'name'         => 'TPS Medokan Ayu',
                'code'         => 'TPS-RKT-002',
                'address'      => 'Jl. Medokan Ayu, Kec. Rungkut',
                'kelurahan'    => 'Medokan Ayu',
                'kecamatan'    => 'Rungkut',
                'kapasitas_m3' => 12.0,
                'status'       => 'overflow',
                'jadwal_angkut'=> ['senin', 'rabu', 'jumat'],
                'lat'          => -7.3086,
                'lng'          => 112.7944,
            ],
        ];

        foreach ($stations as $data) {
            $lat = $data['lat'];
            $lng = $data['lng'];

            TpsStation::insertWithLocation([
                'name'          => $data['name'],
                'code'          => $data['code'],
                'address'       => $data['address'],
                'kelurahan'     => $data['kelurahan'],
                'kecamatan'     => $data['kecamatan'],
                'kapasitas_m3'  => $data['kapasitas_m3'],
                'status'        => $data['status'],
                'jadwal_angkut' => $data['jadwal_angkut'],
                'is_active'     => true,
            ], $lat, $lng);
        }
    }
}

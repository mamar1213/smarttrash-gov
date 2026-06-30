<?php

namespace Database\Seeders;

use App\Models\PaymentChannel;
use Illuminate\Database\Seeder;

class PaymentChannelSeeder extends Seeder
{
    public function run(): void
    {
        $channels = [
            [
                'jenis'     => 'bank_transfer',
                'label'     => 'BCA',
                'nomor'     => '1234567890',
                'atas_nama' => 'PT SmartTrash Nusantara',
                'urutan'    => 1,
                'is_active' => true,
            ],
            [
                'jenis'     => 'bank_transfer',
                'label'     => 'Mandiri',
                'nomor'     => '9876543210',
                'atas_nama' => 'PT SmartTrash Nusantara',
                'urutan'    => 2,
                'is_active' => true,
            ],
            [
                'jenis'     => 'dana',
                'label'     => 'DANA',
                'nomor'     => '08123456789',
                'atas_nama' => 'SmartTrash Gov',
                'urutan'    => 3,
                'is_active' => true,
            ],
            [
                'jenis'     => 'gopay',
                'label'     => 'GoPay',
                'nomor'     => '08123456789',
                'atas_nama' => 'SmartTrash Gov',
                'urutan'    => 4,
                'is_active' => false,
            ],
            [
                'jenis'     => 'whatsapp',
                'label'     => 'Konfirmasi WhatsApp',
                'nomor'     => '6282192149900',
                'atas_nama' => null,
                'urutan'    => 99,
                'is_active' => true,
            ],
        ];

        foreach ($channels as $data) {
            PaymentChannel::firstOrCreate(
                ['jenis' => $data['jenis'], 'label' => $data['label']],
                $data
            );
        }
    }
}

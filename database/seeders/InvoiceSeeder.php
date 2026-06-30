<?php

namespace Database\Seeders;

use App\Models\Invoice;
use App\Models\User;
use Illuminate\Database\Seeder;

class InvoiceSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::where('email', 'admin@smarttrash.sby.go.id')->first();
        if (!$admin) return;

        $plans = [
            [
                'nomor'   => 'INV-202604-0001',
                'status'  => 'paid',
                'bulan'   => 'April 2026',
                'tgl'     => now()->subMonths(2)->startOfMonth()->toDateString(),
                'tempo'   => now()->subMonths(2)->startOfMonth()->addDays(14)->toDateString(),
                'diskon'  => 0,
                'confirmed_at' => now()->subMonths(2)->startOfMonth()->addDays(5),
            ],
            [
                'nomor'   => 'INV-202605-0001',
                'status'  => 'paid',
                'bulan'   => 'Mei 2026',
                'tgl'     => now()->subMonth()->startOfMonth()->toDateString(),
                'tempo'   => now()->subMonth()->startOfMonth()->addDays(14)->toDateString(),
                'diskon'  => 250000,
                'confirmed_at' => now()->subMonth()->startOfMonth()->addDays(3),
            ],
            [
                'nomor'   => 'INV-202606-0001',
                'status'  => 'unpaid',
                'bulan'   => 'Juni 2026',
                'tgl'     => now()->startOfMonth()->toDateString(),
                'tempo'   => now()->startOfMonth()->addDays(14)->toDateString(),
                'diskon'  => 0,
                'confirmed_at' => null,
            ],
        ];

        foreach ($plans as $p) {
            if (Invoice::where('nomor_invoice', $p['nomor'])->exists()) continue;

            $subtotal = 2500000;
            $total    = $subtotal - $p['diskon'];

            Invoice::create([
                'admin_id'      => $admin->id,
                'nomor_invoice' => $p['nomor'],
                'items'         => [
                    [
                        'nama'         => 'Lisensi SmartTrash Gov',
                        'qty'          => 1,
                        'satuan'       => 'bulan',
                        'harga_satuan' => $subtotal,
                        'total'        => $subtotal,
                    ],
                    [
                        'nama'         => 'Biaya Dukungan Teknis',
                        'qty'          => 1,
                        'satuan'       => 'bulan',
                        'harga_satuan' => 0,
                        'total'        => 0,
                    ],
                ],
                'subtotal'           => $subtotal,
                'diskon'             => $p['diskon'],
                'total'              => $total,
                'status'             => $p['status'],
                'jatuh_tempo'        => $p['tempo'],
                'bukti_transfer_url' => null,
                'confirmed_at'       => $p['confirmed_at'],
                'catatan'            => "Periode layanan: {$p['bulan']}",
                'created_at'         => $p['tgl'],
            ]);
        }
    }
}

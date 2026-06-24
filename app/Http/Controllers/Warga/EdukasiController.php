<?php

namespace App\Http\Controllers\Warga;

use App\Http\Controllers\Controller;
use Inertia\Inertia;
use Inertia\Response;

class EdukasiController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Warga/Edukasi', [
            'kategori' => self::kategoriSampah(),
            'tips'     => self::tipsHarian(),
        ]);
    }

    public static function kategoriSampah(): array
    {
        return [
            [
                'id'      => 'organik',
                'label'   => 'Organik',
                'warna'   => 'green',
                'emoji'   => '🌿',
                'deskripsi' => 'Sampah yang berasal dari makhluk hidup dan dapat terurai secara alami.',
                'contoh'  => ['Sisa nasi & lauk', 'Kulit buah & sayuran', 'Daun kering', 'Ampas kopi & teh', 'Kotoran hewan'],
                'cara_buang' => 'Masukkan ke tempat sampah HIJAU. Bisa dijadikan kompos.',
                'fakta'   => 'Sampah organik mencapai 60% dari total sampah rumah tangga di Indonesia.',
            ],
            [
                'id'      => 'anorganik',
                'label'   => 'Anorganik',
                'warna'   => 'blue',
                'emoji'   => '♻️',
                'deskripsi' => 'Sampah yang tidak dapat terurai secara alami namun bisa didaur ulang.',
                'contoh'  => ['Botol plastik & kemasan', 'Kertas & kardus', 'Kaleng & logam', 'Kaca & botol', 'Karet & ban'],
                'cara_buang' => 'Masukkan ke tempat sampah BIRU. Pisahkan dan cuci sebelum dibuang.',
                'fakta'   => 'Mendaur ulang 1 ton kertas menyelamatkan 17 pohon dari penebangan.',
            ],
            [
                'id'      => 'b3',
                'label'   => 'B3',
                'warna'   => 'red',
                'emoji'   => '⚠️',
                'deskripsi' => 'Bahan Berbahaya & Beracun — tidak boleh dibuang sembarangan ke TPS biasa.',
                'contoh'  => ['Baterai & aki bekas', 'Lampu neon & LED', 'Cat & thinner', 'Obat kadaluarsa', 'Pestisida & cairan kimia'],
                'cara_buang' => 'Bawa ke drop-point B3 khusus atau Apotek terdekat. JANGAN campur dengan sampah lain.',
                'fakta'   => 'Satu baterai AA yang dibuang sembarangan dapat mencemari 1 m² tanah selama 50 tahun.',
            ],
            [
                'id'      => 'residu',
                'label'   => 'Residu',
                'warna'   => 'gray',
                'emoji'   => '🗑️',
                'deskripsi' => 'Sampah sisa yang tidak bisa didaur ulang maupun dikompos.',
                'contoh'  => ['Popok bayi & pembalut', 'Tisu & kapas bekas', 'Styrofoam', 'Plastik multilayer', 'Kain robek'],
                'cara_buang' => 'Masukkan ke tempat sampah MERAH/HITAM. Ini adalah pilihan terakhir.',
                'fakta'   => 'Styrofoam membutuhkan 500 tahun untuk terurai di alam bebas.',
            ],
        ];
    }

    public static function tipsHarian(): array
    {
        return [
            ['emoji' => '🧺', 'tip' => 'Siapkan 3 tempat sampah terpisah di dapur: hijau, biru, dan merah.'],
            ['emoji' => '🛍️', 'tip' => 'Gunakan tas belanja reusable untuk mengurangi sampah plastik baru.'],
            ['emoji' => '🍌', 'tip' => 'Buat kompos sederhana dari sisa sayur dan buah di rumah.'],
            ['emoji' => '💧', 'tip' => 'Cuci botol plastik bekas sebelum membuang agar tidak mencemari daur ulang.'],
            ['emoji' => '📱', 'tip' => 'Laporkan tumpukan sampah liar melalui fitur "Lapor Sampah" di aplikasi ini.'],
        ];
    }
}

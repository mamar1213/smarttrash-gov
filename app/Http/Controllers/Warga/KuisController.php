<?php

namespace App\Http\Controllers\Warga;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class KuisController extends Controller
{
    // ── Soal (jawaban TIDAK dikirim ke frontend) ──────────────────

    private static function soalList(): array
    {
        return [
            [
                'id'         => 1,
                'soal'       => 'Kulit pisang dan sisa nasi termasuk jenis sampah apa?',
                'pilihan'    => ['A' => 'Anorganik', 'B' => 'B3', 'C' => 'Organik', 'D' => 'Residu'],
                'jawaban'    => 'C',
                'penjelasan' => 'Kulit pisang dan sisa nasi adalah bahan organik yang dapat terurai dan dijadikan kompos.',
            ],
            [
                'id'         => 2,
                'soal'       => 'Warna tempat sampah yang tepat untuk botol plastik bekas adalah...',
                'pilihan'    => ['A' => 'Merah', 'B' => 'Hijau', 'C' => 'Hitam', 'D' => 'Biru'],
                'jawaban'    => 'D',
                'penjelasan' => 'Tempat sampah BIRU digunakan untuk sampah anorganik seperti plastik, kertas, dan kaleng.',
            ],
            [
                'id'         => 3,
                'soal'       => 'Baterai bekas AA harus dibuang ke...',
                'pilihan'    => ['A' => 'TPS terdekat', 'B' => 'Drop-point B3 atau apotek', 'C' => 'Tempat sampah hijau', 'D' => 'Saluran air'],
                'jawaban'    => 'B',
                'penjelasan' => 'Baterai adalah limbah B3. Buang ke drop-point B3 atau apotek yang menyediakan kotak baterai bekas.',
            ],
            [
                'id'         => 4,
                'soal'       => 'Apa dampak membuang sampah sembarangan di sungai?',
                'pilihan'    => ['A' => 'Menyuburkan ikan', 'B' => 'Tidak ada dampak', 'C' => 'Mengurangi banjir', 'D' => 'Menyumbat aliran dan menyebabkan banjir'],
                'jawaban'    => 'D',
                'penjelasan' => 'Sampah menyumbat aliran sungai dan menjadi penyebab utama banjir di kota-kota besar.',
            ],
            [
                'id'         => 5,
                'soal'       => 'Lampu neon/TL bekas termasuk kategori sampah...',
                'pilihan'    => ['A' => 'Organik', 'B' => 'Anorganik biasa', 'C' => 'B3', 'D' => 'Residu'],
                'jawaban'    => 'C',
                'penjelasan' => 'Lampu neon mengandung merkuri (Hg) yang berbahaya. Termasuk B3 dan wajib dibuang ke tempat khusus.',
            ],
            [
                'id'         => 6,
                'soal'       => 'Berapa lama styrofoam membutuhkan waktu untuk terurai di alam?',
                'pilihan'    => ['A' => '5 tahun', 'B' => '50 tahun', 'C' => '500 tahun', 'D' => 'Tidak pernah terurai'],
                'jawaban'    => 'C',
                'penjelasan' => 'Styrofoam (expanded polystyrene) membutuhkan sekitar 500 tahun untuk terurai dan tidak bisa didaur ulang biasa.',
            ],
            [
                'id'         => 7,
                'soal'       => 'Manfaat mendaur ulang kertas adalah...',
                'pilihan'    => ['A' => 'Menambah sampah baru', 'B' => 'Menyelamatkan pohon dari penebangan', 'C' => 'Membuat air jadi kotor', 'D' => 'Tidak ada manfaatnya'],
                'jawaban'    => 'B',
                'penjelasan' => 'Mendaur ulang 1 ton kertas menyelamatkan 17 pohon dari penebangan dan menghemat 26.500 liter air.',
            ],
        ];
    }

    // ── Controller actions ────────────────────────────────────────

    public function index(): Response
    {
        $user  = auth()->user();
        $stats = $user->stats;

        // Kirim soal tanpa kunci jawaban
        $soal = array_map(fn ($s) => [
            'id'      => $s['id'],
            'soal'    => $s['soal'],
            'pilihan' => $s['pilihan'],
        ], self::soalList());

        return Inertia::render('Warga/Kuis', [
            'soal'        => $soal,
            'totalPoin'   => $stats?->total_poin ?? 0,
            'kuisSelesai' => $stats?->kuis_selesai ?? 0,
            'hasil'       => session('kuis_hasil'),
        ]);
    }

    public function submit(Request $request): RedirectResponse
    {
        $request->validate([
            'jawaban' => ['required', 'array'],
        ]);

        $soalList   = self::soalList();
        $jawabanUser = $request->jawaban; // ['1' => 'C', '2' => 'D', ...]
        $benar      = 0;
        $detail     = [];

        foreach ($soalList as $s) {
            $pilihUser = $jawabanUser[$s['id']] ?? null;
            $isBenar   = $pilihUser === $s['jawaban'];
            if ($isBenar) $benar++;

            $detail[] = [
                'id'            => $s['id'],
                'soal'          => $s['soal'],
                'benar'         => $isBenar,
                'jawaban_user'  => $pilihUser,
                'jawaban_benar' => $s['jawaban'],
                'label_benar'   => $s['pilihan'][$s['jawaban']],
                'penjelasan'    => $s['penjelasan'],
            ];
        }

        $total  = count($soalList);
        $persen = (int) round(($benar / $total) * 100);
        $poin   = ($benar * 10) + ($persen === 100 ? 20 : 0); // Bonus 20 untuk sempurna

        // Simpan poin & update stats
        $user  = auth()->user();
        $stats = $user->stats;

        if ($stats) {
            $stats->tambahPoin($poin, 'kuis', null, "Kuis: {$benar}/{$total} benar ({$persen}%)");
            $stats->incrementKuis($persen === 100);
        }

        return redirect()->route('warga.kuis')->with('kuis_hasil', [
            'benar'      => $benar,
            'total'      => $total,
            'persen'     => $persen,
            'poin'       => $poin,
            'sempurna'   => $persen === 100,
            'detail'     => $detail,
        ]);
    }
}

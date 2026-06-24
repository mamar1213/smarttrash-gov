<?php

namespace App\Http\Controllers\Warga;

use App\Events\LaporanDibuat;
use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\WasteReport;
use App\Notifications\LaporanDiterima;
use App\Notifications\LaporanMasukPetugas;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Inertia\Inertia;
use Inertia\Response;

class LaporanController extends Controller
{
    // ── Metadata ─────────────────────────────────────────────────

    public static function kategoriList(): array
    {
        return [
            'sampah_liar'   => ['label' => 'Sampah Liar',            'emoji' => '🗑️',  'prioritas' => 2],
            'tps_penuh'     => ['label' => 'TPS Penuh / Meluap',     'emoji' => '⚠️',  'prioritas' => 3],
            'b3_terbuang'   => ['label' => 'Limbah B3 Berbahaya',    'emoji' => '☣️',  'prioritas' => 4],
            'got_tersumbat' => ['label' => 'Got / Saluran Tersumbat','emoji' => '🌊',  'prioritas' => 2],
            'bangkai'       => ['label' => 'Bangkai Hewan',           'emoji' => '💀',  'prioritas' => 3],
            'lainnya'       => ['label' => 'Lainnya',                 'emoji' => '📋',  'prioritas' => 1],
        ];
    }

    // ── Actions ───────────────────────────────────────────────────

    public function index(): Response
    {
        $user = auth()->user();

        $rows = DB::select("
            SELECT
                wr.id, wr.kategori, wr.deskripsi, wr.address_detail,
                wr.status, wr.priority, wr.poin_diberikan,
                wr.created_at, wr.verified_at, wr.resolved_at,
                ST_Y(wr.location) AS lat,
                ST_X(wr.location) AS lng,
                ts.name AS tps_name
            FROM waste_reports wr
            LEFT JOIN tps_stations ts ON ts.id = wr.tps_id
            WHERE wr.reporter_id = ?
            ORDER BY wr.created_at DESC
            LIMIT 30
        ", [$user->id]);

        $laporan = array_map(fn ($r) => [
            'id'             => $r->id,
            'kategori'       => $r->kategori,
            'deskripsi'      => $r->deskripsi,
            'address_detail' => $r->address_detail,
            'status'         => $r->status,
            'priority'       => (int) $r->priority,
            'poin_diberikan' => $r->poin_diberikan,
            'created_at'     => $r->created_at,
            'verified_at'    => $r->verified_at,
            'resolved_at'    => $r->resolved_at,
            'lat'            => $r->lat !== null ? (float) $r->lat : null,
            'lng'            => $r->lng !== null ? (float) $r->lng : null,
            'tps_name'       => $r->tps_name,
        ], $rows);

        // TPS untuk referensi di peta laporan
        $tpsOptions = DB::select("
            SELECT id, name, code, kelurahan, kecamatan,
                   status, ST_Y(location) AS lat, ST_X(location) AS lng
            FROM tps_stations
            WHERE is_active = true AND location IS NOT NULL
            ORDER BY kecamatan, name
        ");

        return Inertia::render('Warga/Laporan', [
            'laporan'      => $laporan,
            'tpsOptions'   => array_map(fn ($t) => [
                'id'        => $t->id,
                'name'      => $t->name,
                'code'      => $t->code,
                'kelurahan' => $t->kelurahan,
                'kecamatan' => $t->kecamatan,
                'status'    => $t->status,
                'lat'       => (float) $t->lat,
                'lng'       => (float) $t->lng,
            ], $tpsOptions),
            'kategoriList' => self::kategoriList(),
            'totalLaporan' => count($laporan),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validKategori = implode(',', array_keys(self::kategoriList()));

        $data = $request->validate([
            'kategori'       => ['required', 'string', "in:{$validKategori}"],
            'deskripsi'      => ['nullable', 'string', 'max:1000'],
            'address_detail' => ['nullable', 'string', 'max:255'],
            'lat'            => ['required', 'numeric', 'between:-90,90'],
            'lng'            => ['required', 'numeric', 'between:-180,180'],
            'tps_id'         => ['nullable', 'integer', 'exists:tps_stations,id'],
            'foto'           => ['nullable', 'file', 'mimes:jpeg,jpg,png,webp', 'max:5120'],
        ]);

        $kategoriMeta = self::kategoriList()[$data['kategori']];
        $priority     = $kategoriMeta['prioritas'];

        $fotoPath = null;
        if ($request->hasFile('foto')) {
            $fotoPath = $request->file('foto')->store('laporan-foto', 'public');
        }

        WasteReport::insertWithLocation([
            'reporter_id'    => auth()->id(),
            'tps_id'         => $data['tps_id'] ?? null,
            'address_detail' => $data['address_detail'] ?? null,
            'kategori'       => $data['kategori'],
            'deskripsi'      => $data['deskripsi'] ?? null,
            'foto_path'      => $fotoPath,
            'status'         => 'submitted',
            'priority'       => $priority,
        ], (float) $data['lat'], (float) $data['lng']);

        // +5 poin untuk laporan baru
        $user  = auth()->user();
        $stats = $user->stats;
        if ($stats) {
            $stats->tambahPoin(5, 'laporan_submit', null, "Laporan: {$kategoriMeta['label']}");
            $stats->incrementLaporan();
        }

        // Broadcast ke admin dashboard secara real-time
        $laporan = WasteReport::with('reporter')->where('reporter_id', $user->id)->latest()->first();
        if ($laporan) {
            broadcast(new LaporanDibuat(
                id: $laporan->id,
                kategori: $data['kategori'],
                kategori_label: $kategoriMeta['label'],
                priority: $priority,
                reporter_name: $user->name,
                kecamatan: $user->kecamatan,
                created_at: $laporan->created_at->toISOString(),
            ));

            // Notifikasi ke pelapor (database + email jika diaktifkan)
            $user->notify(new LaporanDiterima($laporan));

            // Notifikasi ke semua petugas aktif
            $petugas = User::where('role', 'petugas')->where('is_active', true)->get();
            Notification::send($petugas, new LaporanMasukPetugas($laporan));
        }

        return redirect()
            ->route('warga.laporan')
            ->with('success', "Laporan berhasil dikirim! Anda mendapat +5 poin. 🎉");
    }
}

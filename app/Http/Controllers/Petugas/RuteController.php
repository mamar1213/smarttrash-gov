<?php

namespace App\Http\Controllers\Petugas;

use App\Events\TpsStatusUpdated;
use App\Http\Controllers\Controller;
use App\Models\CollectionRoute;
use App\Models\TpsStation;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class RuteController extends Controller
{
    public function index(): Response
    {
        $petugas = auth()->user();
        $rute    = CollectionRoute::forPetugas($petugas->id)->hariIni()->first();

        if (!$rute) {
            return Inertia::render('Petugas/Rute', [
                'rute'           => null,
                'tpsSequence'    => [],
                'tpsButuhAngkut' => TpsStation::aktif()->butuhAngkut()->count(),
            ]);
        }

        $tpsSequence = $this->buildSequenceWithCoords($rute);

        $selesaiCount = count(array_filter($tpsSequence, fn ($t) => $t['status'] === 'selesai'));
        $kendalaCount = count(array_filter($tpsSequence, fn ($t) => $t['status'] === 'kendala'));

        return Inertia::render('Petugas/Rute', [
            'rute' => [
                'id'                     => $rute->id,
                'status'                 => $rute->status,
                'tanggal'                => $rute->tanggal->format('Y-m-d'),
                'estimasi_durasi_format' => $rute->estimasi_durasi_format,
                'jarak_format'           => $rute->jarak_format,
                'engine_used'            => $rute->engine_used,
                'started_at'             => $rute->started_at?->toISOString(),
                'completed_at'           => $rute->completed_at?->toISOString(),
            ],
            'tpsSequence'    => $tpsSequence,
            'totalTps'       => count($tpsSequence),
            'selesaiCount'   => $selesaiCount,
            'kendalaCount'   => $kendalaCount,
            'tpsButuhAngkut' => TpsStation::aktif()->butuhAngkut()->count(),
        ]);
    }

    public function generate(): RedirectResponse
    {
        $petugas = auth()->user();

        if (CollectionRoute::forPetugas($petugas->id)->hariIni()->exists()) {
            return back()->with('error', 'Rute hari ini sudah ada.');
        }

        $tpsRows = DB::select("
            SELECT id FROM tps_stations
            WHERE is_active = true
              AND status IN ('penuh', 'overflow')
              AND location IS NOT NULL
            ORDER BY CASE status WHEN 'overflow' THEN 0 ELSE 1 END, id
            LIMIT 8
        ");

        if (empty($tpsRows)) {
            // Fallback: ambil TPS aktif manapun
            $tpsRows = DB::select("
                SELECT id FROM tps_stations
                WHERE is_active = true AND location IS NOT NULL
                ORDER BY id LIMIT 5
            ");
        }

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

        return redirect()->route('petugas.rute')->with('success', 'Rute hari ini berhasil dibuat!');
    }

    public function mulai(Request $request): RedirectResponse
    {
        $rute = CollectionRoute::forPetugas(auth()->id())->hariIni()->firstOrFail();

        if ($rute->status !== 'pending') {
            return back()->with('error', 'Rute sudah dimulai atau selesai.');
        }

        $rute->mulai();

        return back()->with('success', 'Rute dimulai! Selamat bertugas. 🚛');
    }

    public function tpsSelesai(Request $request): RedirectResponse
    {
        $request->validate(['tps_id' => ['required', 'integer']]);

        $rute = CollectionRoute::forPetugas(auth()->id())->hariIni()->firstOrFail();

        if ($rute->status !== 'active') {
            return back()->with('error', 'Mulai rute terlebih dahulu.');
        }

        $tpsId = (int) $request->tps_id;

        // Update sequence
        $seq = collect($rute->tps_sequence)->map(function ($item) use ($tpsId) {
            if ((int) $item['tps_id'] === $tpsId) {
                $item['status']  = 'selesai';
                $item['tiba_at'] = now()->toISOString();
            }
            return $item;
        })->values()->all();

        $rute->update(['tps_sequence' => $seq]);

        // Update TPS status → kosong setelah diangkut
        DB::statement(
            "UPDATE tps_stations SET status = 'kosong', volume_saat_ini = 0, updated_at = NOW() WHERE id = ?",
            [$tpsId]
        );

        $tps = TpsStation::find($tpsId);
        if ($tps) {
            broadcast(new TpsStatusUpdated(
                id: $tpsId,
                name: $tps->name,
                status: 'kosong',
                volume_saat_ini: 0,
                kapasitas_m3: $tps->kapasitas_m3 !== null ? (float) $tps->kapasitas_m3 : null,
            ))->toOthers();
        }

        // Cek apakah semua selesai → auto-complete
        $semuaSelesai = collect($seq)->every(fn ($i) => in_array($i['status'], ['selesai', 'kendala']));
        if ($semuaSelesai) {
            $rute->selesai();
            return back()->with('success', 'Semua TPS selesai! Rute telah ditandai selesai. 🎉');
        }

        return back()->with('success', 'TPS berhasil ditandai selesai. ✅');
    }

    public function kendala(Request $request): RedirectResponse
    {
        $request->validate([
            'tps_id'   => ['required', 'integer'],
            'catatan'  => ['required', 'string', 'max:500'],
        ]);

        $rute  = CollectionRoute::forPetugas(auth()->id())->hariIni()->firstOrFail();
        $tpsId = (int) $request->tps_id;

        $seq = collect($rute->tps_sequence)->map(function ($item) use ($tpsId, $request) {
            if ((int) $item['tps_id'] === $tpsId) {
                $item['status']  = 'kendala';
                $item['tiba_at'] = now()->toISOString();
                $item['catatan'] = $request->catatan;
            }
            return $item;
        })->values()->all();

        $rute->update(['tps_sequence' => $seq]);

        return back()->with('success', 'Kendala berhasil dilaporkan.');
    }

    public function selesai(): RedirectResponse
    {
        $rute = CollectionRoute::forPetugas(auth()->id())->hariIni()->firstOrFail();
        $rute->selesai();

        return back()->with('success', 'Rute selesai! Terima kasih sudah bertugas hari ini. 🏁');
    }

    public function riwayat(): Response
    {
        $petugasId = auth()->id();

        $rows = DB::select("
            SELECT
                cr.id,
                cr.tanggal,
                cr.status,
                cr.engine_used,
                cr.estimasi_durasi,
                cr.total_distance_m,
                cr.started_at,
                cr.completed_at,
                cr.tps_sequence,
                COUNT(s.item) FILTER (WHERE s.item->>'status' = 'selesai')  AS tps_selesai,
                COUNT(s.item) FILTER (WHERE s.item->>'status' = 'kendala')  AS tps_kendala,
                COUNT(s.item)                                                AS total_tps
            FROM collection_routes cr
            CROSS JOIN LATERAL jsonb_array_elements(cr.tps_sequence) AS s(item)
            WHERE cr.petugas_id = ?
              AND cr.tanggal >= CURRENT_DATE - INTERVAL '30 days'
            GROUP BY cr.id
            ORDER BY cr.tanggal DESC
            LIMIT 30
        ", [$petugasId]);

        $riwayat = array_map(function ($r) {
            $durasi = null;
            if ($r->started_at && $r->completed_at) {
                $menit = (int) round(
                    (strtotime($r->completed_at) - strtotime($r->started_at)) / 60
                );
                $durasi = $menit < 60
                    ? "{$menit} menit"
                    : floor($menit / 60) . 'j ' . ($menit % 60) . 'm';
            }

            return [
                'id'           => $r->id,
                'tanggal'      => $r->tanggal,
                'status'       => $r->status,
                'engine_used'  => $r->engine_used,
                'total_tps'    => (int) $r->total_tps,
                'tps_selesai'  => (int) $r->tps_selesai,
                'tps_kendala'  => (int) $r->tps_kendala,
                'jarak_km'     => $r->total_distance_m ? round($r->total_distance_m / 1000, 1) : null,
                'durasi_aktual'=> $durasi,
                'started_at'   => $r->started_at,
                'completed_at' => $r->completed_at,
            ];
        }, $rows);

        // Ringkasan bulan ini
        $bulanIni = array_filter($riwayat, fn ($r) => str_starts_with($r['tanggal'], date('Y-m')));
        $ringkasan = [
            'total_rute'         => count($bulanIni),
            'total_tps_selesai'  => array_sum(array_column(array_values($bulanIni), 'tps_selesai')),
            'total_rute_selesai' => count(array_filter(array_values($bulanIni), fn ($r) => $r['status'] === 'completed')),
        ];

        return Inertia::render('Petugas/RiwayatRute', [
            'riwayat'  => $riwayat,
            'ringkasan' => $ringkasan,
        ]);
    }

    // ── Private ───────────────────────────────────────────────────

    private function buildSequenceWithCoords(CollectionRoute $rute): array
    {
        $tpsIds = collect($rute->tps_sequence)->pluck('tps_id')->map(fn ($id) => (int) $id)->toArray();

        if (empty($tpsIds)) return [];

        $placeholders = implode(',', array_fill(0, count($tpsIds), '?'));
        $tpsRows = DB::select("
            SELECT id, name, code, address, kelurahan, kecamatan,
                   status, kapasitas_m3, volume_saat_ini,
                   ST_Y(location) AS lat, ST_X(location) AS lng
            FROM tps_stations
            WHERE id IN ({$placeholders})
        ", $tpsIds);

        $tpsById = collect($tpsRows)->keyBy('id');

        return collect($rute->tps_sequence)
            ->map(function ($item) use ($tpsById) {
                $tps = $tpsById[(int) $item['tps_id']] ?? null;
                return [
                    'order'   => (int) $item['order'],
                    'tps_id'  => (int) $item['tps_id'],
                    'status'  => $item['status'] ?? 'pending',
                    'tiba_at' => $item['tiba_at'] ?? null,
                    'catatan' => $item['catatan'] ?? null,
                    'tps'     => $tps ? [
                        'id'        => $tps->id,
                        'name'      => $tps->name,
                        'code'      => $tps->code,
                        'address'   => $tps->address,
                        'kelurahan' => $tps->kelurahan,
                        'kecamatan' => $tps->kecamatan,
                        'status'    => $tps->status,
                        'lat'       => (float) $tps->lat,
                        'lng'       => (float) $tps->lng,
                    ] : null,
                ];
            })
            ->sortBy('order')
            ->values()
            ->all();
    }
}

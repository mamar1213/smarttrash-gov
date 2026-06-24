<?php

namespace App\Http\Controllers\Petugas;

use App\Http\Controllers\Controller;
use App\Models\CollectionRoute;
use App\Models\TpsStation;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $petugas   = $request->user();
        $ruteHariIni = CollectionRoute::forPetugas($petugas->id)->hariIni()->first();
        $tpsButuhAngkut = TpsStation::aktif()->butuhAngkut()->count();

        return Inertia::render('Petugas/Dashboard', [
            'rute_hari_ini'    => $ruteHariIni ? [
                'id'                     => $ruteHariIni->id,
                'status'                 => $ruteHariIni->status,
                'tanggal'                => $ruteHariIni->tanggal->format('Y-m-d'),
                'tps_sequence'           => $ruteHariIni->tps_sequence ?? [],
                'estimasi_durasi'        => $ruteHariIni->estimasi_durasi,
                'estimasi_durasi_format' => $ruteHariIni->estimasi_durasi_format,
                'total_distance_m'       => $ruteHariIni->total_distance_m,
                'jarak_format'           => $ruteHariIni->jarak_format,
                'engine_used'            => $ruteHariIni->engine_used,
                'started_at'             => $ruteHariIni->started_at?->toISOString(),
                'completed_at'           => $ruteHariIni->completed_at?->toISOString(),
                'polyline'               => $ruteHariIni->polyline,
            ] : null,
            'tps_butuh_angkut' => $tpsButuhAngkut,
        ]);
    }
}

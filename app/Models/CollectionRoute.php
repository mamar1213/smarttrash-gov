<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\DB;

class CollectionRoute extends Model
{
    use HasFactory;

    protected $table = 'collection_routes';

    protected $fillable = [
        'petugas_id',
        'tanggal',
        'status',
        'tps_sequence',
        'total_distance_m',
        'estimasi_durasi',
        'engine_used',
        'started_at',
        'completed_at',
    ];

    protected function casts(): array
    {
        return [
            'tanggal'      => 'date',
            'tps_sequence' => 'array',
            'started_at'   => 'datetime',
            'completed_at' => 'datetime',
        ];
    }

    // ── Relationships ────────────────────────────────────────────

    public function petugas(): BelongsTo
    {
        return $this->belongsTo(User::class, 'petugas_id');
    }

    // ── Scopes ──────────────────────────────────────────────────

    public function scopeHariIni(Builder $query): Builder
    {
        return $query->whereDate('tanggal', today());
    }

    public function scopeAktif(Builder $query): Builder
    {
        return $query->where('status', 'active');
    }

    public function scopeForPetugas(Builder $query, int $petugasId): Builder
    {
        return $query->where('petugas_id', $petugasId);
    }

    // ── Lifecycle ────────────────────────────────────────────────

    public function mulai(): void
    {
        $this->update(['status' => 'active', 'started_at' => now()]);
    }

    public function selesai(): void
    {
        $this->update(['status' => 'completed', 'completed_at' => now()]);
    }

    /** Update status satu TPS dalam sequence */
    public function updateTpsStatus(int $tpsId, string $status): void
    {
        $sequence = collect($this->tps_sequence)->map(function ($item) use ($tpsId, $status) {
            if ($item['tps_id'] === $tpsId) {
                $item['status']  = $status;
                $item['tiba_at'] = now()->toISOString();
            }
            return $item;
        })->values()->all();

        $this->update(['tps_sequence' => $sequence]);
    }

    // ── Accessors ────────────────────────────────────────────────

    /** Polyline koordinat sebagai array [[lat,lng], ...] untuk Leaflet */
    public function getPolylineAttribute(): array
    {
        $row = DB::selectOne(
            'SELECT ST_AsGeoJSON(route_geometry) AS geojson
             FROM collection_routes WHERE id = ? AND route_geometry IS NOT NULL',
            [$this->id]
        );

        if (!$row) return [];

        $geojson = json_decode($row->geojson, true);
        // GeoJSON coords = [lng, lat] — Leaflet butuh [lat, lng]
        return array_map(
            fn($c) => [$c[1], $c[0]],
            $geojson['coordinates'] ?? []
        );
    }

    public function getEstimasiDurasiFormatAttribute(): string
    {
        if (!$this->estimasi_durasi) return '-';
        $jam   = intdiv($this->estimasi_durasi, 60);
        $menit = $this->estimasi_durasi % 60;
        return $jam > 0 ? "{$jam}j {$menit}m" : "{$menit} menit";
    }

    public function getJarakFormatAttribute(): string
    {
        if (!$this->total_distance_m) return '-';
        return $this->total_distance_m >= 1000
            ? round($this->total_distance_m / 1000, 1) . ' km'
            : $this->total_distance_m . ' m';
    }

    // ── Helpers ──────────────────────────────────────────────────

    public function saveRouteGeometry(array $coordinates): void
    {
        // $coordinates = [[lng, lat], [lng, lat], ...]
        $points = implode(',', array_map(fn($c) => "{$c[0]} {$c[1]}", $coordinates));
        DB::statement(
            'UPDATE collection_routes SET route_geometry = ST_SetSRID(ST_GeomFromText(?), 4326) WHERE id = ?',
            ["LINESTRING({$points})", $this->id]
        );
    }
}

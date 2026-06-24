<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\DB;

class TpsStation extends Model
{
    use HasFactory;

    protected $table = 'tps_stations';

    protected $fillable = [
        'name',
        'code',
        'address',
        'kelurahan',
        'kecamatan',
        'kapasitas_m3',
        'volume_saat_ini',
        'status',
        'jadwal_angkut',
        'foto_url',
        'is_active',
        'last_updated_by',
    ];

    protected function casts(): array
    {
        return [
            'jadwal_angkut'   => 'array',
            'kapasitas_m3'    => 'float',
            'volume_saat_ini' => 'float',
            'is_active'       => 'boolean',
        ];
    }

    // ── Relationships ────────────────────────────────────────────

    public function updatedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'last_updated_by');
    }

    public function wasteReports(): HasMany
    {
        return $this->hasMany(WasteReport::class, 'tps_id');
    }

    // ── Scopes ──────────────────────────────────────────────────

    public function scopeAktif(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    public function scopeButuhAngkut(Builder $query): Builder
    {
        return $query->whereIn('status', ['penuh', 'overflow']);
    }

    public function scopeByKecamatan(Builder $query, string $kecamatan): Builder
    {
        return $query->where('kecamatan', $kecamatan);
    }

    /**
     * TPS dalam radius X meter dari titik koordinat.
     * Menambahkan kolom jarak_meter ke hasil query.
     */
    public function scopeDekatDengan(Builder $query, float $lat, float $lng, int $radiusM = 2000): Builder
    {
        return $query
            ->whereRaw(
                'ST_DWithin(location::geography, ST_MakePoint(?, ?)::geography, ?)',
                [$lng, $lat, $radiusM]
            )
            ->selectRaw(
                '*, ST_Distance(location::geography, ST_MakePoint(?, ?)::geography) AS jarak_meter',
                [$lng, $lat]
            )
            ->orderBy('jarak_meter');
    }

    // ── Accessors ────────────────────────────────────────────────

    /** Koordinat sebagai ['lat' => float, 'lng' => float] */
    public function getKoordinatAttribute(): ?array
    {
        $row = DB::selectOne(
            'SELECT ST_Y(location) AS lat, ST_X(location) AS lng
             FROM tps_stations WHERE id = ? AND location IS NOT NULL',
            [$this->id]
        );

        return $row ? ['lat' => (float) $row->lat, 'lng' => (float) $row->lng] : null;
    }

    /** Persentase volume terisi (0–100) */
    public function getPresentasePenuhAttribute(): float
    {
        if (!$this->kapasitas_m3 || $this->kapasitas_m3 == 0) return 0;
        return round(($this->volume_saat_ini / $this->kapasitas_m3) * 100, 1);
    }

    /** Warna marker peta berdasarkan status */
    public function getWarnaMarkerAttribute(): string
    {
        return match ($this->status) {
            'kosong'   => 'green',
            'normal'   => 'blue',
            'penuh'    => 'orange',
            'overflow' => 'red',
            'nonaktif' => 'gray',
            default    => 'blue',
        };
    }

    // ── Helpers ──────────────────────────────────────────────────

    public static function insertWithLocation(array $data, float $lat, float $lng): void
    {
        DB::statement(
            "INSERT INTO tps_stations
                (name, code, address, kelurahan, kecamatan, kapasitas_m3,
                 status, jadwal_angkut, is_active, location, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?::jsonb, ?,
                     ST_SetSRID(ST_MakePoint(?, ?), 4326), NOW(), NOW())",
            [
                $data['name'],
                $data['code'],
                $data['address']       ?? null,
                $data['kelurahan']     ?? null,
                $data['kecamatan']     ?? null,
                $data['kapasitas_m3']  ?? null,
                $data['status']        ?? 'normal',
                json_encode($data['jadwal_angkut'] ?? null),
                $data['is_active']     ?? true,
                $lng,
                $lat,
            ]
        );
    }

    /** Untuk serialisasi ke Inertia props — include koordinat */
    public function toInertiaArray(): array
    {
        return [
            'id'              => $this->id,
            'name'            => $this->name,
            'code'            => $this->code,
            'address'         => $this->address,
            'kelurahan'       => $this->kelurahan,
            'kecamatan'       => $this->kecamatan,
            'status'          => $this->status,
            'kapasitas_m3'    => $this->kapasitas_m3,
            'volume_saat_ini' => $this->volume_saat_ini,
            'presentase_penuh'=> $this->presentase_penuh,
            'warna_marker'    => $this->warna_marker,
            'jadwal_angkut'   => $this->jadwal_angkut,
            'koordinat'       => $this->koordinat,
            'is_active'       => $this->is_active,
        ];
    }
}

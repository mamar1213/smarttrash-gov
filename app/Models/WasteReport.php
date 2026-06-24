<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\DB;

class WasteReport extends Model
{
    use HasFactory;

    protected $table = 'waste_reports';

    protected $fillable = [
        'reporter_id',
        'tps_id',
        'address_detail',
        'kategori',
        'deskripsi',
        'status',
        'priority',
        'verified_by',
        'resolved_by',
        'verified_at',
        'resolved_at',
        'poin_diberikan',
        'audit_log',
    ];

    protected function casts(): array
    {
        return [
            'audit_log'   => 'array',
            'verified_at' => 'datetime',
            'resolved_at' => 'datetime',
        ];
    }

    // ── Relationships ────────────────────────────────────────────

    public function reporter(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reporter_id');
    }

    public function tps(): BelongsTo
    {
        return $this->belongsTo(TpsStation::class, 'tps_id');
    }

    public function verifier(): BelongsTo
    {
        return $this->belongsTo(User::class, 'verified_by');
    }

    public function resolver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'resolved_by');
    }

    // ── Scopes ──────────────────────────────────────────────────

    public function scopeStatus(Builder $query, string $status): Builder
    {
        return $query->where('status', $status);
    }

    public function scopePending(Builder $query): Builder
    {
        return $query->whereIn('status', ['submitted', 'verified', 'in_progress']);
    }

    public function scopeHariIni(Builder $query): Builder
    {
        return $query->whereDate('created_at', today());
    }

    public function scopePriorityTinggi(Builder $query): Builder
    {
        return $query->where('priority', '>=', 3)->orderByDesc('priority');
    }

    /** Laporan dalam bounding box geografis */
    public function scopeDalamBbox(Builder $query, float $minLng, float $minLat, float $maxLng, float $maxLat): Builder
    {
        return $query->whereRaw(
            'ST_Within(location, ST_MakeEnvelope(?, ?, ?, ?, 4326))',
            [$minLng, $minLat, $maxLng, $maxLat]
        );
    }

    // ── Lifecycle ────────────────────────────────────────────────

    public function verify(User $petugas): void
    {
        $this->update([
            'status'      => 'verified',
            'verified_by' => $petugas->id,
            'verified_at' => now(),
        ]);
        $this->appendAuditLog('verified', $petugas->id);
    }

    public function resolve(User $petugas, int $poin = 20): void
    {
        $this->update([
            'status'          => 'resolved',
            'resolved_by'     => $petugas->id,
            'resolved_at'     => now(),
            'poin_diberikan'  => $poin,
        ]);
        $this->appendAuditLog('resolved', $petugas->id);
    }

    public function reject(User $admin, string $alasan = ''): void
    {
        $this->update(['status' => 'rejected']);
        $this->appendAuditLog('rejected', $admin->id, $alasan);
    }

    // ── Accessors ────────────────────────────────────────────────

    public function getKoordinatAttribute(): ?array
    {
        $row = DB::selectOne(
            'SELECT ST_Y(location) AS lat, ST_X(location) AS lng
             FROM waste_reports WHERE id = ? AND location IS NOT NULL',
            [$this->id]
        );
        return $row ? ['lat' => (float) $row->lat, 'lng' => (float) $row->lng] : null;
    }

    public function getLabelPriorityAttribute(): string
    {
        return match ((int) $this->priority) {
            1 => 'Rendah',
            2 => 'Normal',
            3 => 'Tinggi',
            4 => 'Darurat',
            default => 'Normal',
        };
    }

    // ── Helpers ──────────────────────────────────────────────────

    public static function insertWithLocation(array $data, float $lat, float $lng): self
    {
        DB::statement(
            "INSERT INTO waste_reports
                (reporter_id, tps_id, address_detail, kategori, deskripsi,
                 status, priority, audit_log, location, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, '[]'::jsonb,
                     ST_SetSRID(ST_MakePoint(?, ?), 4326), NOW(), NOW())",
            [
                $data['reporter_id'],
                $data['tps_id']        ?? null,
                $data['address_detail']?? null,
                $data['kategori'],
                $data['deskripsi']     ?? null,
                $data['status']        ?? 'submitted',
                $data['priority']      ?? 2,
                $lng,
                $lat,
            ]
        );

        return static::latest()->first();
    }

    private function appendAuditLog(string $action, int $userId, string $note = ''): void
    {
        $log   = $this->audit_log ?? [];
        $log[] = [
            'action'  => $action,
            'user_id' => $userId,
            'note'    => $note,
            'at'      => now()->toISOString(),
        ];
        $this->update(['audit_log' => $log]);
    }
}

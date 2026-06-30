<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Facades\DB;

class User extends Authenticatable
{
    use HasFactory, Notifiable, SoftDeletes;

    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'kelurahan',
        'kecamatan',
        'phone',
        'avatar_url',
        'is_active',
        'instansi_nama',
        'notif_email',
        'email_verified_at',
        'email_verification_token',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password'          => 'hashed',
            'is_active'         => 'boolean',
            'notif_email'       => 'boolean',
        ];
    }

    // ── Relationships ────────────────────────────────────────────

    public function wasteReports(): HasMany
    {
        return $this->hasMany(WasteReport::class, 'reporter_id');
    }

    public function collectionRoutes(): HasMany
    {
        return $this->hasMany(CollectionRoute::class, 'petugas_id');
    }

    public function stats(): HasOne
    {
        return $this->hasOne(UserStats::class);
    }

    public function pointTransactions(): HasMany
    {
        return $this->hasMany(PointTransaction::class);
    }

    public function invoices(): HasMany
    {
        return $this->hasMany(Invoice::class, 'admin_id');
    }

    // ── Scopes ──────────────────────────────────────────────────

    public function scopeRole($query, string $role)
    {
        return $query->where('role', $role);
    }

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopeByKelurahan($query, string $kelurahan)
    {
        return $query->where('kelurahan', $kelurahan);
    }

    // ── Helpers ──────────────────────────────────────────────────

    public function isAdmin(): bool    { return $this->role === 'admin'; }
    public function isPetugas(): bool  { return $this->role === 'petugas'; }
    public function isWarga(): bool    { return $this->role === 'warga'; }

    public function getDashboardRoute(): string
    {
        return match ($this->role) {
            'super_admin' => '/internal/instansi',
            'admin'       => '/admin',
            'petugas'     => '/petugas',
            default       => '/warga',
        };
    }

    /** Koordinat terakhir sebagai [lat, lng] atau null */
    public function getLastLocationCoordinates(): ?array
    {
        if (!$this->id) return null;

        $row = DB::selectOne(
            'SELECT ST_Y(last_location) AS lat, ST_X(last_location) AS lng
             FROM users WHERE id = ? AND last_location IS NOT NULL',
            [$this->id]
        );

        return $row ? [(float) $row->lat, (float) $row->lng] : null;
    }

    public function updateLocation(float $lat, float $lng): void
    {
        DB::statement(
            'UPDATE users SET last_location = ST_SetSRID(ST_MakePoint(?, ?), 4326) WHERE id = ?',
            [$lng, $lat, $this->id]
        );
    }
}

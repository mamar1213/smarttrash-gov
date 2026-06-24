<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\DB;

class UserStats extends Model
{
    protected $table = 'user_stats';
    public $timestamps = false;

    protected $fillable = [
        'user_id', 'total_poin', 'laporan_dibuat', 'laporan_verified',
        'kuis_selesai', 'kuis_sempurna', 'badges', 'rank_kelurahan', 'updated_at',
    ];

    protected function casts(): array
    {
        return ['updated_at' => 'datetime', 'badges' => 'array'];
    }

    // ── Badge Definitions ─────────────────────────────────────────

    public static function allBadges(): array
    {
        return [
            ['id' => 'pelapor_perdana',    'nama' => 'Pelapor Perdana',     'icon' => '📢', 'desc' => 'Kirim laporan pertama'],
            ['id' => 'pelapor_aktif',      'nama' => 'Pelapor Aktif',       'icon' => '🔥', 'desc' => 'Kirim 5 laporan'],
            ['id' => 'pahlawan_lingkungan','nama' => 'Pahlawan Lingkungan', 'icon' => '🌿', 'desc' => 'Kirim 10 laporan'],
            ['id' => 'pejuang_bersih',     'nama' => 'Pejuang Bersih',      'icon' => '⚡', 'desc' => '5 laporan diselesaikan'],
            ['id' => 'pejuang_kuis',       'nama' => 'Pejuang Kuis',        'icon' => '🧠', 'desc' => 'Selesaikan 3 kuis'],
            ['id' => 'master_kuis',        'nama' => 'Master Kuis',         'icon' => '🎓', 'desc' => 'Nilai sempurna di kuis'],
            ['id' => 'bintang_100',        'nama' => 'Bintang Perunggu',    'icon' => '🥉', 'desc' => 'Raih 100 poin'],
            ['id' => 'bintang_300',        'nama' => 'Bintang Perak',       'icon' => '🥈', 'desc' => 'Raih 300 poin'],
            ['id' => 'bintang_600',        'nama' => 'Bintang Emas',        'icon' => '🥇', 'desc' => 'Raih 600 poin'],
            ['id' => 'legenda_bersih',     'nama' => 'Legenda Bersih',      'icon' => '👑', 'desc' => 'Raih 1000 poin'],
        ];
    }

    // ── Relations ─────────────────────────────────────────────────

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    // ── Point & Badge Methods ─────────────────────────────────────

    public function tambahPoin(int $jumlah, string $tipe, ?int $referensiId = null, string $keterangan = ''): void
    {
        $this->increment('total_poin', $jumlah);
        $this->touch('updated_at');

        PointTransaction::create([
            'user_id'      => $this->user_id,
            'poin'         => $jumlah,
            'tipe'         => $tipe,
            'referensi_id' => $referensiId,
            'keterangan'   => $keterangan,
        ]);

        $this->refresh();
        $this->checkAndAwardBadges();
    }

    public function incrementLaporan(): void
    {
        $this->increment('laporan_dibuat');
        $this->touch('updated_at');
        $this->refresh();
        $this->checkAndAwardBadges();
    }

    public function incrementVerified(): void
    {
        $this->increment('laporan_verified');
        $this->touch('updated_at');
        $this->refresh();
        $this->checkAndAwardBadges();
    }

    public function incrementKuis(bool $sempurna = false): void
    {
        $this->increment('kuis_selesai');
        if ($sempurna) $this->increment('kuis_sempurna');
        $this->touch('updated_at');
        $this->refresh();
        $this->checkAndAwardBadges();
    }

    public function hasBadge(string $badgeId): bool
    {
        $badges = $this->badges ?? [];
        return in_array($badgeId, array_column($badges, 'id'));
    }

    public function awardBadge(string $badgeId): void
    {
        if ($this->hasBadge($badgeId)) return;

        $def = collect(self::allBadges())->firstWhere('id', $badgeId);
        if (!$def) return;

        $badges   = $this->badges ?? [];
        $badges[] = ['id' => $badgeId, 'diraih_at' => now()->toISOString()];

        DB::statement(
            "UPDATE user_stats SET badges = ?::jsonb WHERE user_id = ?",
            [json_encode($badges), $this->user_id]
        );
        $this->badges = $badges;
    }

    public function checkAndAwardBadges(): void
    {
        if ($this->laporan_dibuat >= 1)  $this->awardBadge('pelapor_perdana');
        if ($this->laporan_dibuat >= 5)  $this->awardBadge('pelapor_aktif');
        if ($this->laporan_dibuat >= 10) $this->awardBadge('pahlawan_lingkungan');
        if ($this->laporan_verified >= 5) $this->awardBadge('pejuang_bersih');
        if ($this->kuis_selesai >= 3)    $this->awardBadge('pejuang_kuis');
        if (($this->kuis_sempurna ?? 0) >= 1) $this->awardBadge('master_kuis');
        if ($this->total_poin >= 100)    $this->awardBadge('bintang_100');
        if ($this->total_poin >= 300)    $this->awardBadge('bintang_300');
        if ($this->total_poin >= 600)    $this->awardBadge('bintang_600');
        if ($this->total_poin >= 1000)   $this->awardBadge('legenda_bersih');
    }
}

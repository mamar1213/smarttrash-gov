<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Invoice extends Model
{
    protected $fillable = [
        'admin_id', 'nomor_invoice', 'items', 'subtotal', 'diskon',
        'total', 'status', 'jatuh_tempo', 'bukti_transfer_url',
        'confirmed_at', 'catatan',
    ];

    protected $casts = [
        'items'        => 'array',
        'jatuh_tempo'  => 'date',
        'confirmed_at' => 'datetime',
    ];

    public function admin(): BelongsTo
    {
        return $this->belongsTo(User::class, 'admin_id');
    }

    public static function generateNomor(): string
    {
        $year  = now()->format('Y');
        $month = now()->format('m');
        $last  = static::where('nomor_invoice', 'like', "INV-{$year}{$month}-%")->count();
        return sprintf('INV-%s%s-%04d', $year, $month, $last + 1);
    }
}

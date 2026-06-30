<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PaymentChannel extends Model
{
    protected $fillable = ['jenis', 'label', 'nomor', 'atas_nama', 'urutan', 'is_active'];

    protected $casts = ['is_active' => 'boolean'];

    public function scopeAktif($query)
    {
        return $query->where('is_active', true)->orderBy('urutan');
    }
}

<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Invalidate cache TPS setiap 5 menit
Schedule::call(fn () => Cache::forget('tps_stations_all'))->everyFiveMinutes();

// Bersihkan notifikasi yang sudah dibaca lebih dari 30 hari
Schedule::call(function () {
    DB::table('notifications')
        ->whereNotNull('read_at')
        ->where('read_at', '<', now()->subDays(30))
        ->delete();
})->weekly()->sundays()->at('02:00');

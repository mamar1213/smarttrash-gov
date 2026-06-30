<?php

use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\Auth\RegisterController;
use App\Http\Controllers\Auth\VerifikasiEmailController;
use App\Http\Controllers\Warga\DashboardController as WargaDashboard;
use App\Http\Controllers\Warga\PetaController;
use App\Http\Controllers\Warga\EdukasiController;
use App\Http\Controllers\Warga\KuisController;
use App\Http\Controllers\Warga\LaporanController;
use App\Http\Controllers\Warga\JadwalController;
use App\Http\Controllers\Warga\NotifController;
use App\Http\Controllers\Petugas\DashboardController as PetugasDashboard;
use App\Http\Controllers\Petugas\RuteController;
use App\Http\Controllers\Admin\DashboardController as AdminDashboard;
use App\Http\Controllers\Admin\TpsController as AdminTps;
use App\Http\Controllers\Admin\LaporanController as AdminLaporan;
use App\Http\Controllers\Admin\PetaController as AdminPeta;
use App\Http\Controllers\Admin\AnalyticsController as AdminAnalytics;
use App\Http\Controllers\Admin\ExportController as AdminExport;
use App\Http\Controllers\Admin\InvoiceController as AdminInvoice;
use App\Http\Controllers\Internal\InstansiController;
use App\Http\Controllers\Internal\PaymentChannelController;
use App\Http\Controllers\Warga\LeaderboardController;
use Illuminate\Support\Facades\Route;

// ── Public ───────────────────────────────────────────────────────
Route::get('/', fn () => redirect('/login'));

// ── Auth ─────────────────────────────────────────────────────────
Route::middleware('guest')->group(function () {
    Route::get('/login',    [LoginController::class, 'show'])->name('login');
    Route::post('/login',   [LoginController::class, 'store'])->middleware('throttle:5,1');
    Route::get('/register', [RegisterController::class, 'show'])->name('register');
    Route::post('/register',[RegisterController::class, 'store'])->middleware('throttle:3,1');
});

Route::post('/logout', [LoginController::class, 'destroy'])->middleware('auth')->name('logout');

// ── Verifikasi Email (public) ─────────────────────────────────────
Route::get('/verifikasi-email',           [VerifikasiEmailController::class, 'show'])->name('verifikasi-email');
Route::get('/verifikasi-email/{token}',   [VerifikasiEmailController::class, 'verify'])->name('verifikasi-email.verify');
Route::post('/verifikasi-email/kirim-ulang', [VerifikasiEmailController::class, 'resend'])->name('verifikasi-email.resend');

// ── Broadcasting Auth ─────────────────────────────────────────────
Route::post('/broadcasting/auth', function () {
    return broadcast()->auth(request());
})->middleware('auth');

// ── Warga ─────────────────────────────────────────────────────────
Route::middleware(['auth', 'role:warga'])->prefix('warga')->group(function () {
    Route::get('/',               [WargaDashboard::class, 'index'])->name('warga.dashboard');
    Route::get('/peta',           [PetaController::class, 'index'])->name('warga.peta');
    Route::get('/peta/terdekat',  [PetaController::class, 'terdekat'])->name('warga.peta.terdekat');
    Route::get('/edukasi',        [EdukasiController::class, 'index'])->name('warga.edukasi');
    Route::get('/kuis',           [KuisController::class, 'index'])->name('warga.kuis');
    Route::post('/kuis/submit',   [KuisController::class, 'submit'])->middleware('throttle:20,60')->name('warga.kuis.submit');
    Route::get('/laporan',        [LaporanController::class, 'index'])->name('warga.laporan');
    Route::post('/laporan',       [LaporanController::class, 'store'])->middleware('throttle:10,60')->name('warga.laporan.store');
    Route::get('/leaderboard',             [LeaderboardController::class, 'index'])->name('warga.leaderboard');
    Route::get('/jadwal',                  [JadwalController::class, 'index'])->name('warga.jadwal');
    Route::get('/jadwal/{kecamatan}',      [JadwalController::class, 'byKecamatan'])->name('warga.jadwal.kecamatan');
    Route::get('/notifikasi',              [NotifController::class, 'index'])->name('warga.notifikasi');
    Route::post('/notifikasi/{id}/read',   [NotifController::class, 'markRead'])->name('warga.notif.read');
    Route::post('/notifikasi/read-all',    [NotifController::class, 'markAllRead'])->name('warga.notif.read-all');
    Route::post('/notifikasi/toggle-email',[NotifController::class, 'toggleEmail'])->name('warga.notif.toggle-email');
});

// ── Petugas ───────────────────────────────────────────────────────
Route::middleware(['auth', 'role:petugas'])->prefix('petugas')->group(function () {
    Route::get('/',                  [PetugasDashboard::class, 'index'])->name('petugas.dashboard');
    Route::get('/rute',              [RuteController::class, 'index'])->name('petugas.rute');
    Route::post('/rute/generate',    [RuteController::class, 'generate'])->middleware('throttle:5,1')->name('petugas.rute.generate');
    Route::post('/rute/mulai',       [RuteController::class, 'mulai'])->name('petugas.rute.mulai');
    Route::post('/rute/tps-selesai', [RuteController::class, 'tpsSelesai'])->name('petugas.rute.tps-selesai');
    Route::post('/rute/kendala',     [RuteController::class, 'kendala'])->name('petugas.rute.kendala');
    Route::post('/rute/selesai',     [RuteController::class, 'selesai'])->name('petugas.rute.selesai');
    Route::get('/riwayat',           [RuteController::class, 'riwayat'])->name('petugas.riwayat');
});

// ── Admin ─────────────────────────────────────────────────────────
Route::middleware(['auth', 'role:admin'])->prefix('admin')->group(function () {
    Route::get('/',                        [AdminDashboard::class, 'index'])->name('admin.dashboard');
    Route::get('/tps',                     [AdminTps::class, 'index'])->name('admin.tps');
    Route::post('/tps/{id}/status',        [AdminTps::class, 'updateStatus'])->name('admin.tps.status');
    Route::get('/peta',                    [AdminPeta::class, 'index'])->name('admin.peta');
    Route::get('/analytics',              [AdminAnalytics::class, 'index'])->name('admin.analytics');
    Route::get('/laporan',                 [AdminLaporan::class, 'index'])->name('admin.laporan');
    Route::post('/laporan/{id}/verify',    [AdminLaporan::class, 'verify'])->name('admin.laporan.verify');
    Route::post('/laporan/{id}/resolve',   [AdminLaporan::class, 'resolve'])->name('admin.laporan.resolve');
    Route::post('/laporan/{id}/reject',    [AdminLaporan::class, 'reject'])->name('admin.laporan.reject');
    Route::get('/export/laporan',          [AdminExport::class, 'laporanCsv'])->name('admin.export.laporan');
    Route::get('/export/tps',              [AdminExport::class, 'tpsCsv'])->name('admin.export.tps');
    Route::get('/export/analytics',        [AdminExport::class, 'analyticsCsv'])->name('admin.export.analytics');
    Route::get('/billing',                             [AdminInvoice::class, 'index'])->name('admin.billing');
    Route::post('/invoices/{invoice}/bukti-transfer',  [AdminInvoice::class, 'uploadBuktiTransfer'])->name('admin.invoice.bukti');
});

// ── Internal (Super Admin) ────────────────────────────────────────
Route::middleware(['auth', 'role:super_admin'])->prefix('internal')->group(function () {
    Route::get('/settings',                        [PaymentChannelController::class, 'index'])->name('internal.settings');
    Route::post('/payment-channels',               [PaymentChannelController::class, 'store'])->name('internal.channels.store');
    Route::put('/payment-channels/{paymentChannel}', [PaymentChannelController::class, 'update'])->name('internal.channels.update');
    Route::delete('/payment-channels/{paymentChannel}', [PaymentChannelController::class, 'destroy'])->name('internal.channels.destroy');
    Route::get('/instansi',                        [InstansiController::class, 'index'])->name('internal.instansi');
    Route::get('/instansi/{user}',                 [InstansiController::class, 'show'])->name('internal.instansi.show');
    Route::post('/instansi/{user}/invoices',       [InstansiController::class, 'storeInvoice'])->name('internal.instansi.invoice.store');
    Route::post('/invoices/{invoice}/confirm',     [InstansiController::class, 'confirmInvoice'])->name('internal.invoice.confirm');
});

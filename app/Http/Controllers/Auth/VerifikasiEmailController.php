<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\MailService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class VerifikasiEmailController extends Controller
{
    public function show(Request $request): Response
    {
        return Inertia::render('Auth/VerifikasiEmail', [
            'email' => $request->query('email', ''),
        ]);
    }

    public function verify(string $token): RedirectResponse
    {
        $user = User::where('email_verification_token', $token)
            ->whereNull('email_verified_at')
            ->first();

        if (!$user) {
            return redirect('/login')->withErrors([
                'email' => 'Link verifikasi tidak valid atau sudah digunakan.',
            ]);
        }

        // Token berlaku 24 jam (cek created_at sebagai proxy)
        if ($user->created_at->diffInHours(now()) > 24) {
            return redirect('/verifikasi-email?email=' . urlencode($user->email))
                ->withErrors(['expired' => 'Link verifikasi sudah kedaluwarsa. Minta kirim ulang.']);
        }

        $user->update([
            'email_verified_at'         => now(),
            'email_verification_token'  => null,
            'is_active'                 => true,
        ]);

        return redirect('/login')->with('success', 'Email berhasil diverifikasi! Silakan login.');
    }

    public function resend(Request $request): RedirectResponse
    {
        $request->validate(['email' => ['required', 'email']]);

        $email = $request->input('email');
        $key   = 'verif-resend:' . $email;

        if (RateLimiter::tooManyAttempts($key, 3)) {
            $seconds = RateLimiter::availableIn($key);
            return back()->withErrors([
                'email' => "Terlalu banyak percobaan. Coba lagi dalam {$seconds} detik.",
            ]);
        }

        $user = User::where('email', $email)->whereNull('email_verified_at')->first();

        if (!$user) {
            // Jangan beri tahu apakah email ada atau tidak (anti-enumeration)
            return back()->with('success', 'Jika email terdaftar dan belum diverifikasi, link baru telah dikirim.');
        }

        RateLimiter::hit($key, 300); // 5 menit cooldown per attempt

        $token = Str::random(64);
        $user->update(['email_verification_token' => $token]);

        try {
            app(MailService::class)->sendVerifikasi($user->email, $user->name, $token);
        } catch (\Throwable $e) {
            report($e);
            return back()->withErrors(['email' => 'Gagal mengirim email. Periksa konfigurasi SMTP.']);
        }

        return back()->with('success', 'Email verifikasi telah dikirim ulang. Cek inbox Anda.');
    }
}

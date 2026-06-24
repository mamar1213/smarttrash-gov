<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\UserStats;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;

class RegisterController extends Controller
{
    public function show(): Response
    {
        return Inertia::render('Auth/Register');
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name'      => ['required', 'string', 'max:255'],
            'email'     => ['required', 'email', 'unique:users,email'],
            'password'  => ['required', 'confirmed', Password::min(8)],
            'kelurahan' => ['nullable', 'string', 'max:100'],
            'kecamatan' => ['nullable', 'string', 'max:100'],
            'phone'     => ['nullable', 'string', 'max:20'],
        ]);

        $user = User::create([
            'name'             => $data['name'],
            'email'            => $data['email'],
            'password'         => Hash::make($data['password']),
            'role'             => 'warga',
            'kelurahan'        => $data['kelurahan'] ?? null,
            'kecamatan'        => $data['kecamatan'] ?? null,
            'phone'            => $data['phone'] ?? null,
            'is_active'        => true,
            'email_verified_at'=> now(), // Diaktifkan langsung saat dev; aktifkan verifikasi email saat deploy
        ]);

        UserStats::create([
            'user_id'    => $user->id,
            'updated_at' => now(),
        ]);

        Auth::login($user);
        $request->session()->regenerate();

        return redirect('/warga');
    }
}

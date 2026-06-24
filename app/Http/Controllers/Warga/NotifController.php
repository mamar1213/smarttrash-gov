<?php

namespace App\Http\Controllers\Warga;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class NotifController extends Controller
{
    public function index(): Response
    {
        $user  = auth()->user();
        $notifs = $user->notifications()
            ->latest()
            ->limit(50)
            ->get()
            ->map(fn ($n) => [
                'id'         => $n->id,
                'tipe'       => $n->data['tipe']      ?? 'info',
                'judul'      => $n->data['judul']     ?? 'Notifikasi',
                'pesan'      => $n->data['pesan']     ?? '',
                'url'        => $n->data['url']       ?? null,
                'laporan_id' => $n->data['laporan_id'] ?? null,
                'read_at'    => $n->read_at?->toISOString(),
                'created_at' => $n->created_at->toISOString(),
            ]);

        return Inertia::render('Warga/Notifikasi', [
            'notifikasi'  => $notifs,
            'unreadCount' => $user->unreadNotifications()->count(),
            'notifEmail'  => (bool) $user->notif_email,
        ]);
    }

    public function markRead(string $id): JsonResponse
    {
        $notif = auth()->user()->notifications()->findOrFail($id);
        $notif->markAsRead();
        return response()->json(['ok' => true]);
    }

    public function markAllRead(): RedirectResponse
    {
        auth()->user()->unreadNotifications->markAsRead();
        return back()->with('success', 'Semua notifikasi ditandai dibaca.');
    }

    public function toggleEmail(Request $request): RedirectResponse
    {
        $user = auth()->user();
        $user->update(['notif_email' => !$user->notif_email]);
        $status = $user->notif_email ? 'diaktifkan' : 'dinonaktifkan';
        return back()->with('success', "Notifikasi email {$status}.");
    }
}

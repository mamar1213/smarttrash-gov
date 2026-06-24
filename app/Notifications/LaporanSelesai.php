<?php

namespace App\Notifications;

use App\Models\WasteReport;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class LaporanSelesai extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(public WasteReport $laporan) {}

    public function via(object $notifiable): array
    {
        $channels = ['database'];
        if ($notifiable->notif_email) {
            $channels[] = 'mail';
        }
        return $channels;
    }

    public function toMail(object $notifiable): MailMessage
    {
        $poin = $this->laporan->poin_diberikan ?? 0;

        return (new MailMessage)
            ->subject('Laporan #' . $this->laporan->id . ' Selesai Ditangani ✅')
            ->greeting('Halo, ' . $notifiable->name . '!')
            ->line('Kabar baik! Laporan Anda telah **selesai ditangani** oleh tim DLH Surabaya.')
            ->line('ID Laporan: **#' . $this->laporan->id . '**')
            ->when($poin > 0, fn ($m) => $m->line('Poin yang Anda peroleh: **' . $poin . ' poin** 🎉'))
            ->action('Lihat Detail Laporan', url('/warga/laporan'))
            ->line('Terima kasih atas kontribusi Anda untuk Surabaya yang lebih bersih!');
    }

    public function toDatabase(object $notifiable): array
    {
        $poin = $this->laporan->poin_diberikan ?? 0;

        return [
            'tipe'       => 'laporan_selesai',
            'laporan_id' => $this->laporan->id,
            'kategori'   => $this->laporan->kategori,
            'poin'       => $poin,
            'judul'      => 'Laporan #' . $this->laporan->id . ' selesai ditangani',
            'pesan'      => 'Laporan Anda telah selesai.' . ($poin > 0 ? " Anda mendapat {$poin} poin!" : ''),
            'url'        => '/warga/laporan',
        ];
    }
}

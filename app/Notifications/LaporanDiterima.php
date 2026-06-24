<?php

namespace App\Notifications;

use App\Models\WasteReport;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class LaporanDiterima extends Notification implements ShouldQueue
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
        $kategoriLabel = [
            'sampah_liar'   => 'Sampah Liar',
            'tps_penuh'     => 'TPS Penuh',
            'b3_terbuang'   => 'Limbah B3',
            'got_tersumbat' => 'Got Tersumbat',
            'bangkai'       => 'Bangkai',
            'lainnya'       => 'Lainnya',
        ][$this->laporan->kategori] ?? $this->laporan->kategori;

        return (new MailMessage)
            ->subject('Laporan #' . $this->laporan->id . ' Diterima — SmartTrash Gov')
            ->greeting('Halo, ' . $notifiable->name . '!')
            ->line('Laporan **' . $kategoriLabel . '** Anda telah diterima dan sedang diproses.')
            ->line('ID Laporan: **#' . $this->laporan->id . '**')
            ->line('Lokasi: ' . ($this->laporan->address_detail ?? '-'))
            ->action('Lihat Status Laporan', url('/warga/laporan'))
            ->line('Terima kasih telah berkontribusi menjaga kebersihan Surabaya! 🌿');
    }

    public function toDatabase(object $notifiable): array
    {
        return [
            'tipe'       => 'laporan_diterima',
            'laporan_id' => $this->laporan->id,
            'kategori'   => $this->laporan->kategori,
            'judul'      => 'Laporan #' . $this->laporan->id . ' diterima',
            'pesan'      => 'Laporan ' . $this->laporan->kategori . ' Anda sedang diproses oleh tim DLH.',
            'url'        => '/warga/laporan',
        ];
    }
}

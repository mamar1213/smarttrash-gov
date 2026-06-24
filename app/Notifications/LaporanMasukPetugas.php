<?php

namespace App\Notifications;

use App\Models\WasteReport;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class LaporanMasukPetugas extends Notification implements ShouldQueue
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

        $priorityLabel = ['', 'Rendah', 'Sedang', 'Tinggi', 'Darurat'][$this->laporan->priority] ?? '';

        return (new MailMessage)
            ->subject('[SmartTrash] Laporan Baru — ' . $kategoriLabel . ' (Prioritas ' . $priorityLabel . ')')
            ->greeting('Halo, ' . $notifiable->name . '!')
            ->line('Ada laporan baru masuk yang membutuhkan penanganan.')
            ->line('**Kategori:** ' . $kategoriLabel)
            ->line('**Prioritas:** ' . $priorityLabel)
            ->line('**Lokasi:** ' . ($this->laporan->address_detail ?? '-'))
            ->line('**Kecamatan:** ' . ($this->laporan->reporter?->kecamatan ?? '-'))
            ->action('Lihat Dashboard Petugas', url('/petugas'))
            ->line('Segera tangani laporan ini sesuai prosedur DLH.');
    }

    public function toDatabase(object $notifiable): array
    {
        return [
            'tipe'       => 'laporan_masuk',
            'laporan_id' => $this->laporan->id,
            'kategori'   => $this->laporan->kategori,
            'priority'   => $this->laporan->priority,
            'kecamatan'  => $this->laporan->reporter?->kecamatan,
            'judul'      => 'Laporan baru: ' . $this->laporan->kategori,
            'pesan'      => 'Laporan baru di ' . ($this->laporan->address_detail ?? 'lokasi tidak disebutkan'),
            'url'        => '/petugas',
        ];
    }
}

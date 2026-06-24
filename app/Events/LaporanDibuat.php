<?php

namespace App\Events;

use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class LaporanDibuat implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(
        public readonly int $id,
        public readonly string $kategori,
        public readonly string $kategori_label,
        public readonly int $priority,
        public readonly string $reporter_name,
        public readonly ?string $kecamatan,
        public readonly string $created_at,
    ) {}

    public function broadcastOn(): array
    {
        return [new PrivateChannel('admin')];
    }

    public function broadcastAs(): string
    {
        return 'LaporanDibuat';
    }

    public function broadcastWith(): array
    {
        return [
            'id'            => $this->id,
            'kategori'      => $this->kategori,
            'kategori_label'=> $this->kategori_label,
            'priority'      => $this->priority,
            'reporter_name' => $this->reporter_name,
            'kecamatan'     => $this->kecamatan,
            'created_at'    => $this->created_at,
            'status'        => 'submitted',
        ];
    }
}

<?php

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class TpsStatusUpdated implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(
        public readonly int $id,
        public readonly string $name,
        public readonly string $status,
        public readonly ?float $volume_saat_ini,
        public readonly ?float $kapasitas_m3,
    ) {}

    public function broadcastOn(): array
    {
        return [new Channel('tps-status')];
    }

    public function broadcastAs(): string
    {
        return 'TpsStatusUpdated';
    }

    public function broadcastWith(): array
    {
        return [
            'id'              => $this->id,
            'name'            => $this->name,
            'status'          => $this->status,
            'volume_saat_ini' => $this->volume_saat_ini,
            'kapasitas_m3'    => $this->kapasitas_m3,
        ];
    }
}

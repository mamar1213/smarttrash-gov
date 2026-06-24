<?php

use Illuminate\Support\Facades\Broadcast;

Broadcast::channel('App.Models.User.{id}', function ($user, $id) {
    return (int) $user->id === (int) $id;
});

// Private channel: hanya admin yang bisa subscribe
Broadcast::channel('admin', function ($user) {
    return $user->role === 'admin';
});

// Private channel: petugas hanya bisa akses channel miliknya sendiri
Broadcast::channel('petugas.{id}', function ($user, $id) {
    return $user->role === 'petugas' && (int) $user->id === (int) $id;
});

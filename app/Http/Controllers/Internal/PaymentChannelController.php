<?php

namespace App\Http\Controllers\Internal;

use App\Http\Controllers\Controller;
use App\Models\PaymentChannel;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PaymentChannelController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Internal/Settings', [
            'channels' => PaymentChannel::orderBy('urutan')->get(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'jenis'     => ['required', 'in:bank_transfer,dana,ovo,gopay,whatsapp'],
            'label'     => ['required', 'string', 'max:100'],
            'nomor'     => ['required', 'string', 'max:100'],
            'atas_nama' => ['nullable', 'string', 'max:100'],
            'urutan'    => ['integer', 'min:0', 'max:999'],
        ]);

        PaymentChannel::create($data + ['is_active' => true]);

        return back()->with('success', 'Kanal pembayaran berhasil ditambahkan.');
    }

    public function update(Request $request, PaymentChannel $paymentChannel): RedirectResponse
    {
        $data = $request->validate([
            'jenis'     => ['required', 'in:bank_transfer,dana,ovo,gopay,whatsapp'],
            'label'     => ['required', 'string', 'max:100'],
            'nomor'     => ['required', 'string', 'max:100'],
            'atas_nama' => ['nullable', 'string', 'max:100'],
            'urutan'    => ['integer', 'min:0', 'max:999'],
            'is_active' => ['boolean'],
        ]);

        $paymentChannel->update($data);

        return back()->with('success', 'Kanal pembayaran berhasil diperbarui.');
    }

    public function destroy(PaymentChannel $paymentChannel): RedirectResponse
    {
        $paymentChannel->delete();

        return back()->with('success', 'Kanal pembayaran dihapus.');
    }
}

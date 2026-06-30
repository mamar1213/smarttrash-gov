<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use App\Models\PaymentChannel;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class InvoiceController extends Controller
{
    public function index(): Response
    {
        $admin    = auth()->user();
        $invoices = Invoice::where('admin_id', $admin->id)
            ->orderByDesc('created_at')
            ->get()
            ->map(fn ($inv) => [
                'id'                 => $inv->id,
                'nomor_invoice'      => $inv->nomor_invoice,
                'items'              => $inv->items,
                'subtotal'           => $inv->subtotal,
                'diskon'             => $inv->diskon,
                'total'              => $inv->total,
                'status'             => $inv->status,
                'jatuh_tempo'        => $inv->jatuh_tempo?->format('Y-m-d'),
                'bukti_transfer_url' => $inv->bukti_transfer_url,
                'confirmed_at'       => $inv->confirmed_at?->toISOString(),
                'catatan'            => $inv->catatan,
                'created_at'         => $inv->created_at?->format('Y-m-d'),
            ]);

        $channels = PaymentChannel::aktif()->get()->map(fn ($c) => [
            'id'        => $c->id,
            'jenis'     => $c->jenis,
            'label'     => $c->label,
            'nomor'     => $c->nomor,
            'atas_nama' => $c->atas_nama,
        ]);

        return Inertia::render('Admin/Billing', [
            'invoices'      => $invoices,
            'channels'      => $channels,
            'instansi_nama' => $admin->instansi_nama ?? $admin->name,
        ]);
    }

    public function uploadBuktiTransfer(Invoice $invoice, Request $request): RedirectResponse
    {
        abort_if($invoice->admin_id !== auth()->id(), 403);

        $request->validate([
            'bukti' => ['required', 'file', 'mimes:jpeg,jpg,png,pdf', 'max:5120'],
        ]);

        // Hapus file lama jika ada
        if ($invoice->bukti_transfer_url) {
            $oldPath = str_replace('/storage/', '', $invoice->bukti_transfer_url);
            \Illuminate\Support\Facades\Storage::disk('public')->delete($oldPath);
        }

        $path = $request->file('bukti')->store('bukti-transfer', 'public');

        $invoice->update([
            'bukti_transfer_url' => '/storage/' . $path,
        ]);

        return back()->with('success', 'Bukti transfer berhasil diunggah. Tim kami akan memverifikasi dalam 1x24 jam.');
    }
}

<?php

namespace App\Http\Controllers\Internal;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class InstansiController extends Controller
{
    public function index(): Response
    {
        $instansi = User::where('role', 'admin')
            ->select('id', 'name', 'email', 'instansi_nama', 'kecamatan', 'phone', 'is_active', 'created_at')
            ->withCount([
                'invoices',
                'invoices as invoice_unpaid_count' => fn ($q) => $q->where('status', 'unpaid'),
                'invoices as invoice_overdue_count' => fn ($q) => $q->where('status', 'overdue'),
            ])
            ->orderBy('name')
            ->get();

        return Inertia::render('Internal/Instansi', [
            'instansi' => $instansi,
        ]);
    }

    public function show(User $user): Response
    {
        abort_if($user->role !== 'admin', 404);

        $invoices = Invoice::where('admin_id', $user->id)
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

        return Inertia::render('Internal/InstansiDetail', [
            'instansi' => [
                'id'            => $user->id,
                'name'          => $user->name,
                'email'         => $user->email,
                'instansi_nama' => $user->instansi_nama,
                'kecamatan'     => $user->kecamatan,
                'phone'         => $user->phone,
                'is_active'     => $user->is_active,
                'created_at'    => $user->created_at?->format('Y-m-d'),
            ],
            'invoices' => $invoices,
        ]);
    }

    public function storeInvoice(Request $request, User $user): \Illuminate\Http\RedirectResponse
    {
        abort_if($user->role !== 'admin', 404);

        $data = $request->validate([
            'items'       => ['required', 'array', 'min:1'],
            'items.*.nama'         => ['required', 'string'],
            'items.*.qty'          => ['required', 'numeric', 'min:0'],
            'items.*.satuan'       => ['required', 'string'],
            'items.*.harga_satuan' => ['required', 'integer', 'min:0'],
            'items.*.total'        => ['required', 'integer', 'min:0'],
            'diskon'      => ['integer', 'min:0'],
            'jatuh_tempo' => ['required', 'date', 'after:today'],
            'catatan'     => ['nullable', 'string', 'max:1000'],
        ]);

        $subtotal = collect($data['items'])->sum('total');
        $diskon   = $data['diskon'] ?? 0;

        Invoice::create([
            'admin_id'      => $user->id,
            'nomor_invoice' => Invoice::generateNomor(),
            'items'         => $data['items'],
            'subtotal'      => $subtotal,
            'diskon'        => $diskon,
            'total'         => $subtotal - $diskon,
            'status'        => 'unpaid',
            'jatuh_tempo'   => $data['jatuh_tempo'],
            'catatan'       => $data['catatan'] ?? null,
        ]);

        return back()->with('success', 'Invoice berhasil dibuat.');
    }

    public function confirmInvoice(Invoice $invoice): \Illuminate\Http\RedirectResponse
    {
        $invoice->update([
            'status'       => 'paid',
            'confirmed_at' => now(),
        ]);

        return back()->with('success', 'Pembayaran invoice dikonfirmasi.');
    }
}

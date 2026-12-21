<?php

namespace App\Exports;

use App\Models\Expense;
use App\Models\User;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;

class ExpensesExport implements FromCollection, WithHeadings, WithMapping, ShouldAutoSize
{
    public function __construct(
        private readonly User $user,
    ) {}

    public function collection(): Collection
    {
        return $this->user->expenses()
            ->with('stage:id,name')
            ->orderByDesc('transaction_date')
            ->orderByDesc('id')
            ->get();
    }

    /**
     * @return list<string>
     */
    public function headings(): array
    {
        return [
            'Tanggal',
            'Judul Pengeluaran',
            'Tahap Proyek',
            'Kategori',
            'Nominal (Rp)',
            'Metode Pembayaran',
            'Toko / Penerima',
            'Catatan',
        ];
    }

    /**
     * @param Expense $expense
     * @return list<mixed>
     */
    public function map($expense): array
    {
        return [
            $expense->transaction_date?->format('Y-m-d') ?? '-',
            $expense->title,
            $expense->stage?->name ?? '-',
            $expense->category,
            (float) $expense->amount,
            $expense->payment_method,
            $expense->vendor_name,
            $expense->notes ?? '',
        ];
    }
}

<?php

namespace App\Exports;

use App\Models\Expense;
use App\Models\User;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithColumnFormatting;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use PhpOffice\PhpSpreadsheet\Style\NumberFormat;

class ExpensesExport implements FromCollection, WithHeadings, WithMapping, ShouldAutoSize, WithColumnFormatting
{
    public function __construct(
        private readonly User $user,
        private readonly ?int $year = null,
    ) {}

    public function collection(): Collection
    {
        $query = $this->user->expenses()
            ->with('stage:id,name')
            ->orderByDesc('transaction_date')
            ->orderByDesc('id');

        if ($this->year !== null) {
            $query->whereYear('transaction_date', $this->year);
        }

        return $query->get();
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

    /**
     * @return array<string, string>
     */
    public function columnFormats(): array
    {
        return [
            'E' => NumberFormat::FORMAT_NUMBER_COMMA_SEPARATED1,
        ];
    }
}

<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <title>Laporan Keuangan Bangun Rumah</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 11px; color: #1e293b; line-height: 1.4; }
        h1 { font-size: 18px; margin: 0 0 4px 0; color: #0f172a; }
        h2 { font-size: 13px; margin: 18px 0 8px 0; color: #0f172a; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; }
        .meta { font-size: 10px; color: #475569; margin-bottom: 14px; }
        .summary-grid { width: 100%; border-collapse: collapse; margin-bottom: 14px; }
        .summary-grid td { width: 25%; border: 1px solid #e2e8f0; padding: 8px; background: #f8fafc; }
        .summary-label { font-size: 9px; text-transform: uppercase; color: #64748b; }
        .summary-value { font-size: 13px; font-weight: bold; color: #0f172a; margin-top: 2px; }
        table.data { width: 100%; border-collapse: collapse; margin-bottom: 12px; }
        table.data th { background: #0f172a; color: #ffffff; text-align: left; padding: 6px 8px; font-size: 10px; }
        table.data td { border-bottom: 1px solid #e2e8f0; padding: 6px 8px; font-size: 10px; vertical-align: top; }
        .text-right { text-align: right; }
        .badge { display: inline-block; padding: 2px 6px; border-radius: 4px; font-size: 9px; background: #e2e8f0; }
        .receipt-thumb { max-width: 90px; max-height: 90px; margin-top: 4px; border: 1px solid #cbd5e1; }
    </style>
</head>
<body>
    <h1>{{ $projectSetting?->project_name ?? 'Laporan Keuangan Bangun Rumah' }}</h1>
    <div class="meta">
        Pemilik: {{ $ownerName }} &bull; Tahun Laporan: {{ $year }} &bull; Dicetak: {{ $generatedAt }}
        @if($projectSetting?->address)
            <br>Lokasi: {{ $projectSetting->address }}
        @endif
    </div>

    <table class="summary-grid">
        <tr>
            <td>
                <div class="summary-label">Total RAB</div>
                <div class="summary-value">Rp {{ number_format($summary['total_budget'], 0, ',', '.') }}</div>
            </td>
            <td>
                <div class="summary-label">Total Pengeluaran</div>
                <div class="summary-value">Rp {{ number_format($summary['total_spent'], 0, ',', '.') }}</div>
            </td>
            <td>
                <div class="summary-label">Total Panjar (DP)</div>
                <div class="summary-value">Rp {{ number_format($summary['total_panjar'], 0, ',', '.') }}</div>
            </td>
            <td>
                <div class="summary-label">Sisa Anggaran</div>
                <div class="summary-value">Rp {{ number_format($summary['remaining_budget'], 0, ',', '.') }}</div>
            </td>
        </tr>
    </table>

    <h2>Rekapitulasi per Tahap Proyek</h2>
    <table class="data">
        <thead>
            <tr>
                <th>Tahap</th>
                <th>Status</th>
                <th class="text-right">Anggaran (RAB)</th>
                <th class="text-right">Realisasi</th>
                <th class="text-right">Sisa</th>
            </tr>
        </thead>
        <tbody>
            @foreach($stageReport as $stage)
                <tr>
                    <td>{{ $stage['name'] }}</td>
                    <td><span class="badge">{{ $stage['status'] }}</span></td>
                    <td class="text-right">Rp {{ number_format($stage['budget_allocated'], 0, ',', '.') }}</td>
                    <td class="text-right">Rp {{ number_format($stage['spent'], 0, ',', '.') }}</td>
                    <td class="text-right">Rp {{ number_format($stage['remaining'], 0, ',', '.') }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>

    <h2>Rincian Transaksi Pengeluaran</h2>
    <table class="data">
        <thead>
            <tr>
                <th>Tanggal</th>
                <th>Pengeluaran</th>
                <th>Tahap</th>
                <th>Kategori</th>
                <th>Toko / Penerima</th>
                <th class="text-right">Nominal</th>
            </tr>
        </thead>
        <tbody>
            @forelse($expenses as $expense)
                <tr>
                    <td>{{ $expense->transaction_date?->format('d/m/Y') }}</td>
                    <td>
                        <strong>{{ $expense->title }}</strong>
                        @if($expense->notes)
                            <br><span style="color:#64748b;">{{ $expense->notes }}</span>
                        @endif
                        @if($includeReceipts && $expense->receipt_image_path && file_exists(storage_path('app/public/' . $expense->receipt_image_path)))
                            <br><img class="receipt-thumb" src="{{ storage_path('app/public/' . $expense->receipt_image_path) }}" alt="Struk">
                        @endif
                    </td>
                    <td>{{ $expense->stage?->name ?? '-' }}</td>
                    <td>{{ $expense->category }}</td>
                    <td>{{ $expense->vendor_name }}<br><span style="color:#64748b;">{{ $expense->payment_method }}</span></td>
                    <td class="text-right">Rp {{ number_format($expense->amount, 0, ',', '.') }}</td>
                </tr>
            @empty
                <tr>
                    <td colspan="6" style="text-align:center; color:#64748b;">Belum ada data pengeluaran.</td>
                </tr>
            @endforelse
        </tbody>
    </table>
</body>
</html>

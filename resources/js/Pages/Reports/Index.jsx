import { Head, router } from '@inertiajs/react';
import { FileSpreadsheet, FileText } from 'lucide-react';
import { useState } from 'react';
import AppLayout from '../../Components/AppLayout';
import {
    CATEGORY_COLORS,
    STAGE_STATUS_META,
    formatCompactRupiah,
    formatRupiah,
} from '../../utils/format';

function MonthlyBarChart({ data }) {
    const maxVal = Math.max(...data.map((m) => m.total), 1);

    return (
        <div className="overflow-x-auto pb-2">
            <div className="flex h-52 min-w-[520px] items-end gap-2 pt-6">
                {data.map((m) => {
                    const heightPct = Math.round((m.total / maxVal) * 100);
                    return (
                        <div key={m.month} className="flex flex-1 flex-col items-center gap-1.5">
                            <span className="text-[10px] font-bold text-slate-500">
                                {m.total > 0 ? formatCompactRupiah(m.total) : ''}
                            </span>
                            <div className="flex h-36 w-full items-end justify-center rounded-t-lg bg-slate-100/70 px-1">
                                <div
                                    className="w-full rounded-t-lg bg-emerald-500 transition-all duration-300"
                                    style={{ height: `${Math.max(m.total > 0 ? 6 : 0, heightPct)}%` }}
                                    title={`${m.label}: ${formatRupiah(m.total)}`}
                                />
                            </div>
                            <span className="text-[11px] font-semibold text-slate-600">{m.label}</span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export default function ReportsIndex({
    projectSetting,
    year,
    availableYears,
    summary,
    stageReport,
    categoryReport,
    monthlyReport,
}) {
    const [includeReceipts, setIncludeReceipts] = useState(false);

    const handleYearChange = (selectedYear) => {
        router.get('/laporan', { year: selectedYear }, { preserveState: true });
    };

    const pdfUrl = `/laporan/export/pdf?year=${year}&include_receipts=${includeReceipts ? 1 : 0}`;

    return (
        <AppLayout>
            <Head title="Laporan Keuangan" />

            <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                        Laporan &amp; Rekapitulasi
                    </h1>
                    <p className="text-xs text-slate-500">
                        {projectSetting?.project_name || 'Proyek Bangun Rumah'} &bull; Analisis Tahap, Bulanan &amp; Export
                    </p>
                </div>

                {/* Export Controls */}
                <div className="flex flex-wrap items-center gap-2">
                    <select
                        value={year}
                        onChange={(e) => handleYearChange(e.target.value)}
                        className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-xs font-bold text-slate-700"
                    >
                        {availableYears.map((y) => (
                            <option key={y} value={y}>
                                Tahun {y}
                            </option>
                        ))}
                    </select>

                    <a
                        href={pdfUrl}
                        className="flex min-h-[42px] items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 text-xs font-bold text-white shadow-xs hover:bg-rose-700"
                    >
                        <FileText className="h-4 w-4" />
                        <span>Export PDF</span>
                    </a>

                    <a
                        href={`/laporan/export/excel?format=xlsx&year=${year}`}
                        className="flex min-h-[42px] items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 text-xs font-bold text-white shadow-xs hover:bg-emerald-700"
                    >
                        <FileSpreadsheet className="h-4 w-4" />
                        <span>Export Excel</span>
                    </a>

                    <a
                        href={`/laporan/export/excel?format=csv&year=${year}`}
                        className="flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                        <span>CSV</span>
                    </a>
                </div>
            </div>

            <label className="mb-5 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700">
                <input
                    type="checkbox"
                    checked={includeReceipts}
                    onChange={(e) => setIncludeReceipts(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-emerald-600"
                />
                <span>Sertakan lampiran foto struk saat Export PDF</span>
            </label>

            {/* Summary */}
            <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                    <div className="text-xs font-semibold text-slate-500">Total RAB</div>
                    <div className="mt-1 text-base font-extrabold text-slate-900 sm:text-lg">
                        {formatRupiah(summary.total_budget)}
                    </div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                    <div className="text-xs font-semibold text-slate-500">Total Realisasi</div>
                    <div className="mt-1 text-base font-extrabold text-emerald-700 sm:text-lg">
                        {formatRupiah(summary.total_spent)}
                    </div>
                </div>
                <div className="rounded-2xl border border-purple-200 bg-purple-50/50 p-4">
                    <div className="text-xs font-semibold text-purple-700">Total Panjar (DP)</div>
                    <div className="mt-1 text-base font-extrabold text-purple-900 sm:text-lg">
                        {formatRupiah(summary.total_panjar)}
                    </div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                    <div className="text-xs font-semibold text-slate-500">Sisa Anggaran</div>
                    <div
                        className={`mt-1 text-base font-extrabold sm:text-lg ${
                            summary.remaining_budget < 0 ? 'text-rose-700' : 'text-slate-900'
                        }`}
                    >
                        {formatRupiah(summary.remaining_budget)}
                    </div>
                </div>
            </div>

            {/* Monthly Bar Chart */}
            <div className="mb-6 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs">
                <h2 className="mb-2 text-base font-bold text-slate-900">
                    Arus Kas Keluar Bulanan ({year})
                </h2>
                <MonthlyBarChart data={monthlyReport} />
            </div>

            {/* Stage & Category Reports */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-2">
                    <h2 className="mb-3 text-base font-bold text-slate-900">
                        Laporan Anggaran per Tahap
                    </h2>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[460px] text-left text-xs">
                            <thead>
                                <tr className="border-b border-slate-200 text-slate-500">
                                    <th className="py-2.5 font-semibold">Tahap</th>
                                    <th className="py-2.5 font-semibold">Status</th>
                                    <th className="py-2.5 text-right font-semibold">RAB</th>
                                    <th className="py-2.5 text-right font-semibold">Realisasi</th>
                                    <th className="py-2.5 text-right font-semibold">Sisa</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {stageReport.map((stage) => {
                                    const meta = STAGE_STATUS_META[stage.status] || STAGE_STATUS_META.Pending;
                                    return (
                                        <tr key={stage.id}>
                                            <td className="py-3 font-bold text-slate-900">{stage.name}</td>
                                            <td className="py-3">
                                                <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${meta.badge}`}>
                                                    {meta.label}
                                                </span>
                                            </td>
                                            <td className="py-3 text-right text-slate-600">
                                                {formatRupiah(stage.budget_allocated)}
                                            </td>
                                            <td className="py-3 text-right font-bold text-slate-900">
                                                {formatRupiah(stage.spent)}
                                            </td>
                                            <td
                                                className={`py-3 text-right font-bold ${
                                                    stage.remaining < 0 ? 'text-rose-600' : 'text-emerald-700'
                                                }`}
                                            >
                                                {formatRupiah(stage.remaining)}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs">
                    <h2 className="mb-3 text-base font-bold text-slate-900">
                        Rekap per Kategori
                    </h2>
                    <div className="space-y-3">
                        {categoryReport.map((cat) => {
                            const style = CATEGORY_COLORS[cat.category] || CATEGORY_COLORS['Lain-lain'];
                            return (
                                <div key={cat.category} className="flex items-center justify-between text-xs">
                                    <span
                                        className={`rounded-md border px-2 py-0.5 font-semibold ${style.bg} ${style.text} ${style.border}`}
                                    >
                                        {cat.category}
                                    </span>
                                    <div className="text-right">
                                        <div className="font-bold text-slate-900">{formatRupiah(cat.total)}</div>
                                        <div className="text-[10px] text-slate-400">{cat.percentage}%</div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

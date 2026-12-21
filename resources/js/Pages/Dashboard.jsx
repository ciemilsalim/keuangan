import { Head, Link } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowRight,
    Camera,
    Plus,
    Receipt,
    Wallet,
} from 'lucide-react';
import { useState } from 'react';
import AppLayout from '../Components/AppLayout';
import ExpenseFormModal from '../Components/ExpenseFormModal';
import ImageLightbox from '../Components/ImageLightbox';
import {
    CATEGORY_COLORS,
    STAGE_STATUS_META,
    formatCompactRupiah,
    formatDateId,
    formatRupiah,
} from '../utils/format';

function CategoryPieChart({ breakdown }) {
    if (!breakdown || breakdown.length === 0) {
        return (
            <div className="flex h-48 items-center justify-center text-sm text-slate-400">
                Belum ada pengeluaran tercatat.
            </div>
        );
    }

    const total = breakdown.reduce((acc, item) => acc + item.total, 0);
    let cumulative = 0;

    const slices = breakdown.map((item) => {
        const fraction = total > 0 ? item.total / total : 0;
        const startAngle = cumulative * 2 * Math.PI;
        cumulative += fraction;
        const endAngle = cumulative * 2 * Math.PI;
        const largeArc = fraction > 0.5 ? 1 : 0;
        const x1 = 50 + 40 * Math.cos(startAngle - Math.PI / 2);
        const y1 = 50 + 40 * Math.sin(startAngle - Math.PI / 2);
        const x2 = 50 + 40 * Math.cos(endAngle - Math.PI / 2);
        const y2 = 50 + 40 * Math.sin(endAngle - Math.PI / 2);

        const color = CATEGORY_COLORS[item.category]?.hex || '#64748b';

        if (breakdown.length === 1) {
            return <circle key={item.category} cx="50" cy="50" r="40" fill={color} />;
        }

        const pathData = `M 50 50 L ${x1} ${y1} A 40 40 0 ${largeArc} 1 ${x2} ${y2} Z`;
        return <path key={item.category} d={pathData} fill={color} stroke="#ffffff" strokeWidth="1.5" />;
    });

    return (
        <div className="flex flex-col items-center gap-5 sm:flex-row">
            <div className="relative h-44 w-44 shrink-0">
                <svg viewBox="0 0 100 100" className="h-full w-full">
                    {slices}
                    <circle cx="50" cy="50" r="22" fill="#ffffff" />
                </svg>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-[10px] font-semibold uppercase text-slate-400">Total</span>
                    <span className="text-xs font-extrabold text-slate-800">
                        {formatCompactRupiah(total)}
                    </span>
                </div>
            </div>

            <div className="w-full flex-1 space-y-2">
                {breakdown.map((item) => {
                    const color = CATEGORY_COLORS[item.category]?.hex || '#64748b';
                    return (
                        <div key={item.category} className="flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2">
                                <span
                                    className="h-3 w-3 shrink-0 rounded-full"
                                    style={{ backgroundColor: color }}
                                />
                                <span className="font-semibold text-slate-700">{item.category}</span>
                            </div>
                            <div className="text-right">
                                <span className="font-bold text-slate-900">{formatRupiah(item.total)}</span>
                                <span className="ml-1.5 text-slate-400">({item.percentage}%)</span>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export default function Dashboard({
    projectSetting,
    summary,
    categoryBreakdown,
    stages,
    recentExpenses,
    recentLogs,
    categories,
    paymentMethods,
}) {
    const [expenseModalOpen, setExpenseModalOpen] = useState(false);
    const [lightboxSrc, setLightboxSrc] = useState(null);

    const isOverbudget = summary.remaining_budget < 0;

    return (
        <AppLayout>
            <Head title="Dashboard" />

            {/* Project Hero Header */}
            <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                        Proyek Aktif
                    </span>
                    <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                        {projectSetting?.project_name || 'Pembangunan Rumah'}
                    </h1>
                </div>

                {/* Quick Action Buttons */}
                <div className="flex gap-2.5">
                    <button
                        type="button"
                        onClick={() => setExpenseModalOpen(true)}
                        className="flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm shadow-emerald-600/20 transition hover:bg-emerald-700 sm:flex-none"
                    >
                        <Plus className="h-4 w-4" />
                        <span>Catat Pengeluaran</span>
                    </button>
                    <Link
                        href="/progres"
                        className="flex min-h-[46px] items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
                    >
                        <Camera className="h-4 w-4 text-emerald-600" />
                        <span className="hidden sm:inline">Upload Progres</span>
                        <span className="sm:hidden">Progres</span>
                    </Link>
                </div>
            </div>

            {/* Budget Alert */}
            {isOverbudget && (
                <div className="mb-5 flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">
                    <AlertTriangle className="h-5 w-5 shrink-0 text-rose-600" />
                    <div>
                        <span className="font-bold">Peringatan Overbudget!</span> Total pengeluaran telah melebihi RAB sebesar{' '}
                        <span className="font-bold">{formatRupiah(Math.abs(summary.remaining_budget))}</span>.
                    </div>
                </div>
            )}

            {/* Summary Cards */}
            <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
                    <div className="text-xs font-semibold text-slate-500">Total RAB</div>
                    <div className="mt-1 text-lg font-extrabold text-slate-900 sm:text-xl">
                        {formatRupiah(summary.total_budget)}
                    </div>
                    <div className="mt-1 text-[11px] text-slate-400">Anggaran Direncanakan</div>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
                    <div className="text-xs font-semibold text-slate-500">Total Pengeluaran</div>
                    <div className="mt-1 text-lg font-extrabold text-emerald-700 sm:text-xl">
                        {formatRupiah(summary.total_spent)}
                    </div>
                    <div className="mt-1 text-[11px] text-slate-400">
                        {summary.used_percentage}% dari RAB
                    </div>
                </div>

                <div className="rounded-2xl border border-purple-200/80 bg-purple-50/50 p-4 shadow-xs">
                    <div className="text-xs font-semibold text-purple-700">Total Bayar Panjar (DP)</div>
                    <div className="mt-1 text-lg font-extrabold text-purple-900 sm:text-xl">
                        {formatRupiah(summary.total_panjar)}
                    </div>
                    <div className="mt-1 text-[11px] text-purple-600">Tercatat sebagai DP</div>
                </div>

                <div
                    className={`rounded-2xl border p-4 shadow-xs ${
                        isOverbudget
                            ? 'border-rose-200 bg-rose-50/70'
                            : 'border-slate-200/80 bg-white'
                    }`}
                >
                    <div className="text-xs font-semibold text-slate-500">Sisa Anggaran</div>
                    <div
                        className={`mt-1 text-lg font-extrabold sm:text-xl ${
                            isOverbudget ? 'text-rose-700' : 'text-slate-900'
                        }`}
                    >
                        {formatRupiah(summary.remaining_budget)}
                    </div>
                    <div className="mt-1 text-[11px] text-slate-400">
                        {isOverbudget ? 'Melebihi anggaran' : 'Tersedia'}
                    </div>
                </div>
            </div>

            {/* Charts & Stages Grid */}
            <div className="mb-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
                {/* Category Pie Chart */}
                <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs">
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="text-base font-bold text-slate-900">
                            Proporsi Pengeluaran per Kategori
                        </h2>
                        <Wallet className="h-4 w-4 text-slate-400" />
                    </div>
                    <CategoryPieChart breakdown={categoryBreakdown} />
                </div>

                {/* Stage Budgets */}
                <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs">
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="text-base font-bold text-slate-900">
                            Tahapan Pembangunan (RAB vs Realisasi)
                        </h2>
                        <Link
                            href="/pengaturan"
                            className="text-xs font-semibold text-emerald-600 hover:underline"
                        >
                            Kelola
                        </Link>
                    </div>

                    <div className="space-y-3.5">
                        {stages.map((stage) => {
                            const statusMeta = STAGE_STATUS_META[stage.status] || STAGE_STATUS_META.Pending;
                            return (
                                <div key={stage.id}>
                                    <div className="mb-1 flex items-center justify-between text-xs">
                                        <div className="flex items-center gap-2">
                                            <span className="font-bold text-slate-800">{stage.name}</span>
                                            <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${statusMeta.badge}`}>
                                                {statusMeta.label}
                                            </span>
                                        </div>
                                        <span className="font-semibold text-slate-600">
                                            {formatCompactRupiah(stage.spent)} / {formatCompactRupiah(stage.budget_allocated)}
                                        </span>
                                    </div>
                                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                                        <div
                                            className={`h-full rounded-full transition-all ${
                                                stage.overbudget ? 'bg-rose-500' : 'bg-emerald-500'
                                            }`}
                                            style={{ width: `${Math.min(100, stage.percentage)}%` }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Recent Expenses & Recent Progress */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs">
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="text-base font-bold text-slate-900">Pengeluaran Terakhir</h2>
                        <Link
                            href="/transaksi"
                            className="flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:underline"
                        >
                            <span>Lihat Semua</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>

                    {recentExpenses.length === 0 ? (
                        <p className="py-6 text-center text-sm text-slate-400">
                            Belum ada transaksi pengeluaran.
                        </p>
                    ) : (
                        <div className="divide-y divide-slate-100">
                            {recentExpenses.map((item) => {
                                const catStyle = CATEGORY_COLORS[item.category] || CATEGORY_COLORS['Lain-lain'];
                                return (
                                    <div key={item.id} className="flex items-center justify-between gap-3 py-3">
                                        <div className="min-w-0 flex-1">
                                            <div className="truncate text-sm font-bold text-slate-900">
                                                {item.title}
                                            </div>
                                            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                                                <span className={`rounded-md border px-1.5 py-0.5 font-semibold ${catStyle.bg} ${catStyle.text} ${catStyle.border}`}>
                                                    {item.category}
                                                </span>
                                                <span>&bull; {item.stage_name}</span>
                                                <span>&bull; {formatDateId(item.transaction_date)}</span>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2.5 text-right">
                                            {item.receipt_url && (
                                                <button
                                                    type="button"
                                                    onClick={() => setLightboxSrc(item.receipt_url)}
                                                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
                                                    title="Lihat Struk"
                                                >
                                                    <Receipt className="h-4 w-4" />
                                                </button>
                                            )}
                                            <div className="text-sm font-extrabold text-slate-900">
                                                {formatRupiah(item.amount)}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs">
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="text-base font-bold text-slate-900">Progres Pembangunan Terkini</h2>
                        <Link
                            href="/progres"
                            className="flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:underline"
                        >
                            <span>Galeri</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>

                    {recentLogs.length === 0 ? (
                        <p className="py-6 text-center text-sm text-slate-400">
                            Belum ada log dokumentasi progres.
                        </p>
                    ) : (
                        <div className="space-y-4">
                            {recentLogs.map((log) => (
                                <div key={log.id} className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5">
                                    <div className="mb-1 flex items-center justify-between text-xs">
                                        <span className="font-bold text-emerald-700">{log.stage_name}</span>
                                        <span className="text-slate-400">{formatDateId(log.log_date)}</span>
                                    </div>
                                    <p className="text-xs leading-relaxed text-slate-700">{log.description}</p>
                                    {log.photos?.length > 0 && (
                                        <div className="mt-2.5 flex gap-2 overflow-x-auto">
                                            {log.photos.map((photo, idx) => (
                                                <img
                                                    key={idx}
                                                    src={photo}
                                                    alt="Foto progres"
                                                    onClick={() => setLightboxSrc(photo)}
                                                    className="h-14 w-14 shrink-0 cursor-pointer rounded-xl object-cover ring-1 ring-slate-200"
                                                />
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <ExpenseFormModal
                open={expenseModalOpen}
                onClose={() => setExpenseModalOpen(false)}
                stages={stages}
                categories={categories}
                paymentMethods={paymentMethods}
            />

            <ImageLightbox
                src={lightboxSrc}
                alt="Preview Struk / Foto"
                onClose={() => setLightboxSrc(null)}
            />
        </AppLayout>
    );
}

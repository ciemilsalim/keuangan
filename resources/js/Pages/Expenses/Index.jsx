import { Head, Link, router } from '@inertiajs/react';
import {
    Edit3,
    Filter,
    Plus,
    Receipt,
    Search,
    Trash2,
    ZoomIn,
} from 'lucide-react';
import { useState } from 'react';
import AppLayout from '../../Components/AppLayout';
import ExpenseFormModal from '../../Components/ExpenseFormModal';
import ImageLightbox from '../../Components/ImageLightbox';
import { CATEGORY_COLORS, formatDateId, formatPaginationLabel, formatRupiah } from '../../utils/format';

export default function ExpensesIndex({
    expenses,
    summary,
    stages,
    categories,
    paymentMethods,
    filters,
}) {
    const [search, setSearch] = useState(filters?.search || '');
    const [category, setCategory] = useState(filters?.category || '');
    const [stageId, setStageId] = useState(filters?.stage_id || '');
    const [dateFrom, setDateFrom] = useState(filters?.date_from || '');
    const [dateTo, setDateTo] = useState(filters?.date_to || '');
    const [showFilters, setShowFilters] = useState(false);

    const [modalOpen, setModalOpen] = useState(false);
    const [editingExpense, setEditingExpense] = useState(null);
    const [lightboxSrc, setLightboxSrc] = useState(null);

    const applyFilters = (overrides = {}) => {
        const params = {
            search,
            category,
            stage_id: stageId,
            date_from: dateFrom,
            date_to: dateTo,
            ...overrides,
        };
        const clean = Object.fromEntries(
            Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined)
        );
        router.get('/transaksi', clean, { preserveState: true, replace: true });
    };

    const resetFilters = () => {
        setSearch('');
        setCategory('');
        setStageId('');
        setDateFrom('');
        setDateTo('');
        router.get('/transaksi', {}, { preserveState: true, replace: true });
    };

    const handleDelete = (expense) => {
        if (!confirm(`Hapus pengeluaran "${expense.title}"?`)) return;
        router.delete(`/transaksi/${expense.id}`, { preserveScroll: true });
    };

    return (
        <AppLayout>
            <Head title="Transaksi Pengeluaran" />

            <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                        Riwayat Pengeluaran
                    </h1>
                    <p className="text-xs text-slate-500">
                        Catat, cari, dan arsipkan struk material, upah tukang, serta bayar panjar (DP).
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => {
                        setEditingExpense(null);
                        setModalOpen(true);
                    }}
                    className="flex min-h-[46px] items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-700"
                >
                    <Plus className="h-4 w-4" />
                    <span>Tambah Pengeluaran</span>
                </button>
            </div>

            {/* Search & Filter Bar */}
            <div className="mb-4 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-xs">
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        applyFilters();
                    }}
                    className="flex gap-2"
                >
                    <div className="relative flex-1">
                        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari nama barang, toko, atau catatan..."
                            className="min-h-[42px] w-full rounded-xl border border-slate-300 pl-10 pr-3 text-sm focus:border-emerald-500 focus:outline-none"
                        />
                    </div>
                    <button
                        type="button"
                        onClick={() => setShowFilters((v) => !v)}
                        className={`flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-bold ${
                            showFilters || category || stageId || dateFrom || dateTo
                                ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                                : 'border-slate-300 bg-white text-slate-700'
                        }`}
                    >
                        <Filter className="h-4 w-4" />
                        <span className="hidden sm:inline">Filter</span>
                    </button>
                    <button
                        type="submit"
                        className="min-h-[42px] rounded-xl bg-slate-900 px-4 text-xs font-bold text-white hover:bg-slate-800"
                    >
                        Cari
                    </button>
                </form>

                {showFilters && (
                    <div className="mt-3 grid grid-cols-1 gap-2.5 border-t border-slate-100 pt-3 sm:grid-cols-4">
                        <select
                            value={category}
                            onChange={(e) => {
                                setCategory(e.target.value);
                                applyFilters({ category: e.target.value });
                            }}
                            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium"
                        >
                            <option value="">Semua Kategori</option>
                            {categories.map((cat) => (
                                <option key={cat} value={cat}>
                                    {cat === 'Bayar Panjar' ? 'Bayar Panjar (DP)' : cat}
                                </option>
                            ))}
                        </select>

                        <select
                            value={stageId}
                            onChange={(e) => {
                                setStageId(e.target.value);
                                applyFilters({ stage_id: e.target.value });
                            }}
                            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium"
                        >
                            <option value="">Semua Tahap</option>
                            {stages.map((s) => (
                                <option key={s.id} value={s.id}>
                                    {s.name}
                                </option>
                            ))}
                        </select>

                        <input
                            type="date"
                            value={dateFrom}
                            onChange={(e) => {
                                setDateFrom(e.target.value);
                                applyFilters({ date_from: e.target.value });
                            }}
                            aria-label="Dari Tanggal"
                            className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                        />

                        <div className="flex gap-2">
                            <input
                                type="date"
                                value={dateTo}
                                onChange={(e) => {
                                    setDateTo(e.target.value);
                                    applyFilters({ date_to: e.target.value });
                                }}
                                aria-label="Sampai Tanggal"
                                className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs"
                            />
                            <button
                                type="button"
                                onClick={resetFilters}
                                className="rounded-xl border border-slate-200 px-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                            >
                                Reset
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Filtered Summary Strip */}
            <div className="mb-4 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-slate-200/80 bg-white px-4 py-3">
                    <div className="text-[11px] font-semibold text-slate-500">Total (Filter Aktif)</div>
                    <div className="text-base font-extrabold text-slate-900">
                        {formatRupiah(summary.filtered_total)}
                    </div>
                </div>
                <div className="rounded-2xl border border-purple-200/80 bg-purple-50/50 px-4 py-3">
                    <div className="text-[11px] font-semibold text-purple-700">Termasuk Bayar Panjar</div>
                    <div className="text-base font-extrabold text-purple-900">
                        {formatRupiah(summary.filtered_panjar)}
                    </div>
                </div>
            </div>

            {/* Expenses List */}
            {expenses.data.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center">
                    <Receipt className="mx-auto mb-2 h-10 w-10 text-slate-300" />
                    <p className="text-sm font-semibold text-slate-600">Tidak ada pengeluaran ditemukan.</p>
                    <p className="mt-1 text-xs text-slate-400">
                        Klik tombol &ldquo;Tambah Pengeluaran&rdquo; untuk mulai mencatat.
                    </p>
                </div>
            ) : (
                <div className="space-y-3">
                    {expenses.data.map((expense) => {
                        const catStyle = CATEGORY_COLORS[expense.category] || CATEGORY_COLORS['Lain-lain'];
                        return (
                            <div
                                key={expense.id}
                                className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:flex-row sm:items-center"
                            >
                                <div className="flex items-start gap-3.5">
                                    {expense.receipt_url ? (
                                        <button
                                            type="button"
                                            onClick={() => setLightboxSrc(expense.receipt_url)}
                                            className="group relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-slate-200"
                                            title="Zoom Struk"
                                        >
                                            <img
                                                src={expense.receipt_url}
                                                alt={expense.title}
                                                className="h-full w-full object-cover"
                                            />
                                            <div className="absolute inset-0 flex items-center justify-center bg-slate-900/40 opacity-0 transition group-hover:opacity-100">
                                                <ZoomIn className="h-4 w-4 text-white" />
                                            </div>
                                        </button>
                                    ) : (
                                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                                            <Receipt className="h-6 w-6" />
                                        </div>
                                    )}

                                    <div className="min-w-0">
                                        <h3 className="text-sm font-bold text-slate-900">{expense.title}</h3>
                                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                                            <span
                                                className={`rounded-md border px-1.5 py-0.5 font-semibold ${catStyle.bg} ${catStyle.text} ${catStyle.border}`}
                                            >
                                                {expense.category}
                                            </span>
                                            <span className="font-medium text-slate-700">{expense.stage_name}</span>
                                            <span>&bull; {formatDateId(expense.transaction_date)}</span>
                                        </div>
                                        <div className="mt-1 text-xs text-slate-500">
                                            {expense.vendor_name} &bull; {expense.payment_method}
                                        </div>
                                        {expense.notes && (
                                            <p className="mt-1 text-xs text-slate-400">{expense.notes}</p>
                                        )}
                                    </div>
                                </div>

                                <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-2.5 sm:border-0 sm:pt-0">
                                    <div className="text-base font-extrabold text-slate-900">
                                        {formatRupiah(expense.amount)}
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setEditingExpense(expense);
                                                setModalOpen(true);
                                            }}
                                            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100"
                                            title="Edit"
                                        >
                                            <Edit3 className="h-4 w-4" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(expense)}
                                            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-rose-600 hover:bg-rose-50"
                                            title="Hapus"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Pagination */}
            {expenses.links?.length > 3 && (
                <div className="mt-5 flex flex-wrap justify-center gap-1.5">
                    {expenses.links.map((link, idx) =>
                        link.url ? (
                            <Link
                                key={idx}
                                href={link.url}
                                preserveState
                                className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
                                    link.active
                                        ? 'bg-emerald-600 text-white'
                                        : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                }`}
                            >
                                {formatPaginationLabel(link.label)}
                            </Link>
                        ) : (
                            <span
                                key={idx}
                                className="cursor-not-allowed rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-400"
                            >
                                {formatPaginationLabel(link.label)}
                            </span>
                        )
                    )}
                </div>
            )}

            <ExpenseFormModal
                open={modalOpen}
                onClose={() => setModalOpen(false)}
                stages={stages}
                categories={categories}
                paymentMethods={paymentMethods}
                expense={editingExpense}
            />

            <ImageLightbox
                src={lightboxSrc}
                alt="Foto Struk Pengeluaran"
                onClose={() => setLightboxSrc(null)}
            />
        </AppLayout>
    );
}

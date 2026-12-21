import { useForm } from '@inertiajs/react';
import { Camera, ImagePlus, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { compressImageFile } from '../utils/format';

export default function ExpenseFormModal({
    open,
    onClose,
    stages = [],
    categories = [],
    paymentMethods = [],
    expense = null,
}) {
    const isEditing = Boolean(expense);
    const [previewUrl, setPreviewUrl] = useState(expense?.receipt_url || null);
    const [compressing, setCompressing] = useState(false);

    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        stage_id: expense?.stage_id || stages[0]?.id || '',
        title: expense?.title || '',
        amount: expense?.amount || '',
        category: expense?.category || 'Material',
        transaction_date: expense?.transaction_date || new Date().toISOString().slice(0, 10),
        payment_method: expense?.payment_method || 'Transfer Bank',
        vendor_name: expense?.vendor_name || '',
        notes: expense?.notes || '',
        receipt_image: null,
        remove_receipt: false,
    });

    useEffect(() => {
        if (open) {
            clearErrors();
            setData({
                stage_id: expense?.stage_id || stages[0]?.id || '',
                title: expense?.title || '',
                amount: expense?.amount || '',
                category: expense?.category || 'Material',
                transaction_date: expense?.transaction_date || new Date().toISOString().slice(0, 10),
                payment_method: expense?.payment_method || 'Transfer Bank',
                vendor_name: expense?.vendor_name || '',
                notes: expense?.notes || '',
                receipt_image: null,
                remove_receipt: false,
            });
            setPreviewUrl(expense?.receipt_url || null);
        }
    }, [open, expense]);

    if (!open) return null;

    const handleFileChange = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setCompressing(true);
        const compressed = await compressImageFile(file);
        setData((prev) => ({
            ...prev,
            receipt_image: compressed,
            remove_receipt: false,
        }));
        setPreviewUrl(URL.createObjectURL(compressed));
        setCompressing(false);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const url = isEditing ? `/transaksi/${expense.id}` : '/transaksi';
        post(url, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                reset();
                onClose();
            },
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 backdrop-blur-xs sm:items-center sm:p-4">
            <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6">
                <div className="mb-4 flex items-center justify-between">
                    <div>
                        <h2 className="text-lg font-bold text-slate-900">
                            {isEditing ? 'Edit Pengeluaran' : 'Catat Pengeluaran'}
                        </h2>
                        <p className="text-xs text-slate-500">
                            Simpan rincian belanja, upah tukang, atau bayar panjar (DP).
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-3.5">
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                            Judul / Nama Pengeluaran *
                        </label>
                        <input
                            type="text"
                            value={data.title}
                            onChange={(e) => setData('title', e.target.value)}
                            placeholder="Contoh: Semen Tiga Roda 50 Sak / Panjar Atap"
                            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 focus:outline-none"
                            required
                        />
                        {errors.title && <p className="mt-1 text-xs text-rose-600">{errors.title}</p>}
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-slate-700">
                                Nominal (Rp) *
                            </label>
                            <input
                                type="number"
                                min="1"
                                step="1"
                                value={data.amount}
                                onChange={(e) => setData('amount', e.target.value)}
                                placeholder="500000"
                                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 focus:outline-none"
                                required
                            />
                            {errors.amount && <p className="mt-1 text-xs text-rose-600">{errors.amount}</p>}
                        </div>

                        <div>
                            <label className="mb-1 block text-xs font-semibold text-slate-700">
                                Tanggal Transaksi *
                            </label>
                            <input
                                type="date"
                                value={data.transaction_date}
                                onChange={(e) => setData('transaction_date', e.target.value)}
                                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 focus:outline-none"
                                required
                            />
                            {errors.transaction_date && (
                                <p className="mt-1 text-xs text-rose-600">{errors.transaction_date}</p>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-slate-700">
                                Kategori *
                            </label>
                            <select
                                value={data.category}
                                onChange={(e) => setData('category', e.target.value)}
                                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 focus:outline-none"
                            >
                                {categories.map((cat) => (
                                    <option key={cat} value={cat}>
                                        {cat === 'Bayar Panjar' ? 'Bayar Panjar (DP)' : cat}
                                    </option>
                                ))}
                            </select>
                            {errors.category && <p className="mt-1 text-xs text-rose-600">{errors.category}</p>}
                        </div>

                        <div>
                            <label className="mb-1 block text-xs font-semibold text-slate-700">
                                Tahap Proyek *
                            </label>
                            <select
                                value={data.stage_id}
                                onChange={(e) => setData('stage_id', e.target.value)}
                                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 focus:outline-none"
                                required
                            >
                                {stages.map((stage) => (
                                    <option key={stage.id} value={stage.id}>
                                        {stage.name}
                                    </option>
                                ))}
                            </select>
                            {errors.stage_id && <p className="mt-1 text-xs text-rose-600">{errors.stage_id}</p>}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-slate-700">
                                Metode Pembayaran *
                            </label>
                            <select
                                value={data.payment_method}
                                onChange={(e) => setData('payment_method', e.target.value)}
                                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 focus:outline-none"
                            >
                                {paymentMethods.map((method) => (
                                    <option key={method} value={method}>
                                        {method}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="mb-1 block text-xs font-semibold text-slate-700">
                                Nama Toko / Penerima *
                            </label>
                            <input
                                type="text"
                                value={data.vendor_name}
                                onChange={(e) => setData('vendor_name', e.target.value)}
                                placeholder="TB Maju Jaya / Mandor"
                                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 focus:outline-none"
                                required
                            />
                            {errors.vendor_name && (
                                <p className="mt-1 text-xs text-rose-600">{errors.vendor_name}</p>
                            )}
                        </div>
                    </div>

                    {/* Receipt Upload (Gallery + Camera) */}
                    <div>
                        <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                            Foto Struk / Bukti Transfer (Kompresi Otomatis)
                        </label>
                        <div className="grid grid-cols-2 gap-2.5">
                            <label className="flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-emerald-400 hover:bg-emerald-50">
                                <ImagePlus className="h-4 w-4 text-emerald-600" />
                                <span>Pilih Galeri</span>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleFileChange}
                                    className="hidden"
                                />
                            </label>

                            <label className="flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-emerald-400 hover:bg-emerald-50">
                                <Camera className="h-4 w-4 text-emerald-600" />
                                <span>Ambil Foto</span>
                                <input
                                    type="file"
                                    accept="image/*"
                                    capture="environment"
                                    onChange={handleFileChange}
                                    className="hidden"
                                />
                            </label>
                        </div>
                        {compressing && (
                            <p className="mt-1 text-xs text-emerald-600">Mengompresi gambar...</p>
                        )}
                        {errors.receipt_image && (
                            <p className="mt-1 text-xs text-rose-600">{errors.receipt_image}</p>
                        )}

                        {previewUrl && (
                            <div className="relative mt-2.5 inline-block">
                                <img
                                    src={previewUrl}
                                    alt="Preview Struk"
                                    className="h-28 w-28 rounded-xl border border-slate-200 object-cover"
                                />
                                <button
                                    type="button"
                                    onClick={() => {
                                        setPreviewUrl(null);
                                        setData((prev) => ({
                                            ...prev,
                                            receipt_image: null,
                                            remove_receipt: true,
                                        }));
                                    }}
                                    className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-rose-600 text-white shadow"
                                    title="Hapus Foto"
                                >
                                    <Trash2 className="h-3.5 w-3.5" />
                                </button>
                            </div>
                        )}
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                            Catatan Tambahan
                        </label>
                        <textarea
                            rows={2}
                            value={data.notes}
                            onChange={(e) => setData('notes', e.target.value)}
                            placeholder="Keterangan opsional..."
                            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 focus:outline-none"
                        />
                    </div>

                    <div className="flex gap-2.5 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="min-h-[46px] flex-1 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={processing || compressing}
                            className="min-h-[46px] flex-1 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60"
                        >
                            {processing ? 'Menyimpan...' : isEditing ? 'Simpan Perubahan' : 'Simpan Pengeluaran'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

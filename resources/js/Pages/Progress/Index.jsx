import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    ArrowUpDown,
    Camera,
    ImagePlus,
    Plus,
    Trash2,
    X,
} from 'lucide-react';
import { useState } from 'react';
import AppLayout from '../../Components/AppLayout';
import ImageLightbox from '../../Components/ImageLightbox';
import {
    STAGE_STATUS_META,
    compressImageFile,
    formatDateId,
} from '../../utils/format';

export default function ProgressIndex({ logs, stages, filters }) {
    const [stageFilter, setStageFilter] = useState(filters?.stage_id || '');
    const [beforeAfterOrder, setBeforeAfterOrder] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    const [lightboxSrc, setLightboxSrc] = useState(null);
    const [previewUrls, setPreviewUrls] = useState([]);
    const [compressing, setCompressing] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        stage_id: stages[0]?.id || '',
        log_date: new Date().toISOString().slice(0, 10),
        description: '',
        photos: [],
    });

    const handleStageFilter = (value) => {
        setStageFilter(value);
        router.get(
            '/progres',
            value ? { stage_id: value } : {},
            { preserveState: true, replace: true }
        );
    };

    const handleMultiPhotoChange = async (e) => {
        const files = Array.from(e.target.files || []).slice(0, 10);
        if (files.length === 0) return;
        setCompressing(true);
        const compressed = await Promise.all(files.map((f) => compressImageFile(f)));
        setData('photos', compressed);
        setPreviewUrls(compressed.map((f) => URL.createObjectURL(f)));
        setCompressing(false);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/progres', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                reset();
                setPreviewUrls([]);
                setModalOpen(false);
            },
        });
    };

    const handleDelete = (log) => {
        if (!confirm('Hapus catatan progres ini?')) return;
        router.delete(`/progres/${log.id}`, { preserveScroll: true });
    };

    const displayedLogs = beforeAfterOrder ? [...logs.data].reverse() : logs.data;

    return (
        <AppLayout>
            <Head title="Galeri Progres" />

            <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                        Dokumentasi Progres Proyek
                    </h1>
                    <p className="text-xs text-slate-500">
                        Timeline foto perkembangan fisik rumah per tahap pembangunan.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => setModalOpen(true)}
                    className="flex min-h-[46px] items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-700"
                >
                    <Plus className="h-4 w-4" />
                    <span>Catat Progres &amp; Foto</span>
                </button>
            </div>

            {/* Filter & Before-After Toggle */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-xs">
                <select
                    value={stageFilter}
                    onChange={(e) => handleStageFilter(e.target.value)}
                    className="min-h-[40px] flex-1 rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold sm:max-w-xs"
                >
                    <option value="">Semua Tahap Proyek</option>
                    {stages.map((s) => (
                        <option key={s.id} value={s.id}>
                            {s.name}
                        </option>
                    ))}
                </select>

                <button
                    type="button"
                    onClick={() => setBeforeAfterOrder((v) => !v)}
                    className={`flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-bold transition ${
                        beforeAfterOrder
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                            : 'border-slate-300 bg-white text-slate-700'
                    }`}
                >
                    <ArrowUpDown className="h-4 w-4" />
                    <span>{beforeAfterOrder ? 'Urutan: Awal → Akhir (Before-After)' : 'Urutan: Terbaru'}</span>
                </button>
            </div>

            {/* Timeline Feed */}
            {displayedLogs.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center">
                    <Camera className="mx-auto mb-2 h-10 w-10 text-slate-300" />
                    <p className="text-sm font-semibold text-slate-600">Belum ada dokumentasi progres.</p>
                    <p className="mt-1 text-xs text-slate-400">
                        Unggah foto perkembangan proyek secara berkala untuk perbandingan Before-After.
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {displayedLogs.map((log) => {
                        const statusMeta = STAGE_STATUS_META[log.stage_status] || STAGE_STATUS_META.Pending;
                        return (
                            <article
                                key={log.id}
                                className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs"
                            >
                                <div className="mb-2.5 flex items-start justify-between gap-2">
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800">
                                                {log.stage_name}
                                            </span>
                                            <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${statusMeta.badge}`}>
                                                {statusMeta.label}
                                            </span>
                                        </div>
                                        <div className="mt-1 text-xs font-medium text-slate-400">
                                            {formatDateId(log.log_date)}
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => handleDelete(log)}
                                        className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 text-rose-600 hover:bg-rose-50"
                                        title="Hapus Log"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>

                                <p className="text-sm leading-relaxed text-slate-700">{log.description}</p>

                                {log.photos?.length > 0 && (
                                    <div className="mt-3.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                                        {log.photos.map((photo, idx) => (
                                            <button
                                                key={idx}
                                                type="button"
                                                onClick={() => setLightboxSrc(photo)}
                                                className="group relative aspect-square overflow-hidden rounded-2xl border border-slate-200 bg-slate-100"
                                            >
                                                <img
                                                    src={photo}
                                                    alt={`Progres ${log.stage_name} #${idx + 1}`}
                                                    className="h-full w-full object-cover transition duration-200 group-hover:scale-105"
                                                />
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </article>
                        );
                    })}
                </div>
            )}

            {/* Pagination */}
            {logs.links?.length > 3 && (
                <div className="mt-5 flex flex-wrap justify-center gap-1.5">
                    {logs.links.map((link, idx) => (
                        <Link
                            key={idx}
                            href={link.url || '#'}
                            preserveState
                            className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
                                link.active
                                    ? 'bg-emerald-600 text-white'
                                    : link.url
                                      ? 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                      : 'cursor-not-allowed bg-slate-100 text-slate-400'
                            }`}
                            dangerouslySetInnerHTML={{ __html: link.label }}
                        />
                    ))}
                </div>
            )}

            {/* Upload Progress Modal */}
            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 backdrop-blur-xs sm:items-center sm:p-4">
                    <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-lg font-bold text-slate-900">
                                Tambah Dokumentasi Progres
                            </h2>
                            <button
                                type="button"
                                onClick={() => setModalOpen(false)}
                                className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-3.5">
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                                        Tahap Proyek *
                                    </label>
                                    <select
                                        value={data.stage_id}
                                        onChange={(e) => setData('stage_id', e.target.value)}
                                        className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
                                        required
                                    >
                                        {stages.map((s) => (
                                            <option key={s.id} value={s.id}>
                                                {s.name}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.stage_id && (
                                        <p className="mt-1 text-xs text-rose-600">{errors.stage_id}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                                        Tanggal *
                                    </label>
                                    <input
                                        type="date"
                                        value={data.log_date}
                                        onChange={(e) => setData('log_date', e.target.value)}
                                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700">
                                    Catatan Aktivitas Harian / Mingguan *
                                </label>
                                <textarea
                                    rows={3}
                                    value={data.description}
                                    onChange={(e) => setData('description', e.target.value)}
                                    placeholder="Contoh: Pemasangan bata dinding kamar utama selesai 70%."
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                                    required
                                />
                                {errors.description && (
                                    <p className="mt-1 text-xs text-rose-600">{errors.description}</p>
                                )}
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                                    Import Multi-Foto Progres (Maks 10 foto)
                                </label>
                                <label className="flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:border-emerald-400 hover:bg-emerald-50">
                                    <ImagePlus className="h-4 w-4 text-emerald-600" />
                                    <span>Pilih Beberapa Foto / Kamera</span>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        multiple
                                        onChange={handleMultiPhotoChange}
                                        className="hidden"
                                    />
                                </label>
                                {compressing && (
                                    <p className="mt-1 text-xs text-emerald-600">Mengompresi foto...</p>
                                )}

                                {previewUrls.length > 0 && (
                                    <div className="mt-2.5 grid grid-cols-4 gap-2">
                                        {previewUrls.map((url, idx) => (
                                            <img
                                                key={idx}
                                                src={url}
                                                alt="Preview"
                                                className="aspect-square rounded-xl border border-slate-200 object-cover"
                                            />
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="flex gap-2.5 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setModalOpen(false)}
                                    className="min-h-[46px] flex-1 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-700"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing || compressing}
                                    className="min-h-[46px] flex-1 rounded-xl bg-emerald-600 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                                >
                                    {processing ? 'Mengunggah...' : 'Simpan Progres'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <ImageLightbox
                src={lightboxSrc}
                alt="Foto Dokumentasi Progres"
                onClose={() => setLightboxSrc(null)}
            />
        </AppLayout>
    );
}

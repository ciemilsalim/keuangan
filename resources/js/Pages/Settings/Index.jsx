import { Head, router, useForm } from '@inertiajs/react';
import { ArrowDown, ArrowUp, Plus, Save, Trash2 } from 'lucide-react';
import { useState } from 'react';
import AppLayout from '../../Components/AppLayout';
import { formatRupiah } from '../../utils/format';

export default function SettingsIndex({
    projectSetting,
    stages,
    statuses,
    statusLabels,
}) {
    const projectForm = useForm({
        project_name: projectSetting?.project_name || '',
        total_budget: projectSetting?.total_budget || 0,
        start_date: projectSetting?.start_date || '',
        target_end_date: projectSetting?.target_end_date || '',
        address: projectSetting?.address || '',
    });

    const newStageForm = useForm({
        name: '',
        budget_allocated: '',
        status: 'Pending',
    });

    const [editingStageId, setEditingStageId] = useState(null);
    const [editData, setEditData] = useState({ name: '', budget_allocated: '', status: 'Pending' });

    const saveProject = (e) => {
        e.preventDefault();
        projectForm.put('/pengaturan', { preserveScroll: true });
    };

    const addStage = (e) => {
        e.preventDefault();
        newStageForm.post('/tahapan', {
            preserveScroll: true,
            onSuccess: () => newStageForm.reset(),
        });
    };

    const startEdit = (stage) => {
        setEditingStageId(stage.id);
        setEditData({
            name: stage.name,
            budget_allocated: stage.budget_allocated,
            status: stage.status,
        });
    };

    const saveStage = (stageId) => {
        router.put(`/tahapan/${stageId}`, editData, {
            preserveScroll: true,
            onSuccess: () => setEditingStageId(null),
        });
    };

    const moveStage = (index, direction) => {
        const target = index + direction;
        if (target < 0 || target >= stages.length) return;
        const reordered = [...stages];
        const [moved] = reordered.splice(index, 1);
        reordered.splice(target, 0, moved);
        router.post(
            '/tahapan/reorder',
            { ordered_ids: reordered.map((s) => s.id) },
            { preserveScroll: true }
        );
    };

    const deleteStage = (stage) => {
        if (!confirm(`Hapus tahap "${stage.name}"? Semua transaksi di tahap ini juga akan terhapus.`)) {
            return;
        }
        router.delete(`/tahapan/${stage.id}`, { preserveScroll: true });
    };

    return (
        <AppLayout>
            <Head title="Pengaturan Proyek" />

            <div className="mb-5">
                <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                    Pengaturan Proyek &amp; Tahapan (Milestones)
                </h1>
                <p className="text-xs text-slate-500">
                    Atur nama proyek, total RAB awal, dan susun tahapan pembangunan rumah.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
                {/* Project Info Form */}
                <form
                    onSubmit={saveProject}
                    className="space-y-4 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-2"
                >
                    <h2 className="text-base font-bold text-slate-900">Informasi Proyek &amp; RAB</h2>

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                            Nama Proyek *
                        </label>
                        <input
                            type="text"
                            value={projectForm.data.project_name}
                            onChange={(e) => projectForm.setData('project_name', e.target.value)}
                            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                            required
                        />
                        {projectForm.errors.project_name && (
                            <p className="mt-1 text-xs text-rose-600">{projectForm.errors.project_name}</p>
                        )}
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                            Total RAB Awal (Rp) *
                        </label>
                        <input
                            type="number"
                            min="0"
                            value={projectForm.data.total_budget}
                            onChange={(e) => projectForm.setData('total_budget', e.target.value)}
                            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                            required
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-slate-700">
                                Tanggal Mulai
                            </label>
                            <input
                                type="date"
                                value={projectForm.data.start_date || ''}
                                onChange={(e) => projectForm.setData('start_date', e.target.value)}
                                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-slate-700">
                                Target Selesai
                            </label>
                            <input
                                type="date"
                                value={projectForm.data.target_end_date || ''}
                                onChange={(e) => projectForm.setData('target_end_date', e.target.value)}
                                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                            Alamat Lokasi Proyek
                        </label>
                        <textarea
                            rows={2}
                            value={projectForm.data.address || ''}
                            onChange={(e) => projectForm.setData('address', e.target.value)}
                            placeholder="Opsional..."
                            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={projectForm.processing}
                        className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 text-sm font-bold text-white hover:bg-emerald-700"
                    >
                        <Save className="h-4 w-4" />
                        <span>{projectForm.processing ? 'Menyimpan...' : 'Simpan Pengaturan'}</span>
                    </button>
                </form>

                {/* Stages Management */}
                <div className="space-y-4 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="text-base font-bold text-slate-900">
                            Daftar Tahapan Pembangunan
                        </h2>
                        {(() => {
                            const totalAllocated = stages.reduce((sum, s) => sum + (Number(s.budget_allocated) || 0), 0);
                            const totalRab = Number(projectSetting?.total_budget) || 0;
                            const overRab = totalRab > 0 && totalAllocated > totalRab;
                            return (
                                <span
                                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                                        overRab ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700'
                                    }`}
                                >
                                    Total Alokasi Tahap: {formatRupiah(totalAllocated)}
                                    {overRab ? ' (Melebihi RAB Awal)' : ''}
                                </span>
                            );
                        })()}
                    </div>

                    {/* Add New Stage */}
                    <form
                        onSubmit={addStage}
                        className="grid grid-cols-1 gap-2.5 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 sm:grid-cols-4"
                    >
                        <input
                            type="text"
                            value={newStageForm.data.name}
                            onChange={(e) => newStageForm.setData('name', e.target.value)}
                            placeholder="Nama Tahap Baru"
                            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:col-span-2"
                            required
                        />
                        <input
                            type="number"
                            min="0"
                            value={newStageForm.data.budget_allocated}
                            onChange={(e) => newStageForm.setData('budget_allocated', e.target.value)}
                            placeholder="Anggaran (Rp)"
                            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                            required
                        />
                        <button
                            type="submit"
                            disabled={newStageForm.processing}
                            className="flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 text-xs font-bold text-white hover:bg-slate-800"
                        >
                            <Plus className="h-4 w-4" />
                            <span>Tambah</span>
                        </button>
                    </form>

                    {/* Stage List */}
                    <div className="space-y-2.5">
                        {stages.map((stage, index) => (
                            <div
                                key={stage.id}
                                className="rounded-2xl border border-slate-200 p-3.5"
                            >
                                {editingStageId === stage.id ? (
                                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
                                        <input
                                            type="text"
                                            value={editData.name}
                                            onChange={(e) =>
                                                setEditData((d) => ({ ...d, name: e.target.value }))
                                            }
                                            className="rounded-xl border border-slate-300 px-3 py-2 text-xs sm:col-span-2"
                                        />
                                        <input
                                            type="number"
                                            min="0"
                                            value={editData.budget_allocated}
                                            onChange={(e) =>
                                                setEditData((d) => ({
                                                    ...d,
                                                    budget_allocated: e.target.value,
                                                }))
                                            }
                                            className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                                        />
                                        <select
                                            value={editData.status}
                                            onChange={(e) =>
                                                setEditData((d) => ({ ...d, status: e.target.value }))
                                            }
                                            className="rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs"
                                        >
                                            {statuses.map((st) => (
                                                <option key={st} value={st}>
                                                    {statusLabels[st] || st}
                                                </option>
                                            ))}
                                        </select>
                                        <div className="flex gap-2 sm:col-span-4">
                                            <button
                                                type="button"
                                                onClick={() => saveStage(stage.id)}
                                                className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
                                            >
                                                Simpan
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setEditingStageId(null)}
                                                className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-600"
                                            >
                                                Batal
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm font-bold text-slate-900">
                                                    {index + 1}. {stage.name}
                                                </span>
                                                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                                                    {statusLabels[stage.status] || stage.status}
                                                </span>
                                            </div>
                                            <div className="mt-0.5 text-xs text-slate-500">
                                                Anggaran: <strong className="text-slate-800">{formatRupiah(stage.budget_allocated)}</strong>{' '}
                                                &bull; Realisasi: {formatRupiah(stage.spent)} ({stage.expenses_count} transaksi)
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-1">
                                            <button
                                                type="button"
                                                disabled={index === 0}
                                                onClick={() => moveStage(index, -1)}
                                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 disabled:opacity-30"
                                                title="Naikkan Urutan"
                                            >
                                                <ArrowUp className="h-3.5 w-3.5" />
                                            </button>
                                            <button
                                                type="button"
                                                disabled={index === stages.length - 1}
                                                onClick={() => moveStage(index, 1)}
                                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 disabled:opacity-30"
                                                title="Turunkan Urutan"
                                            >
                                                <ArrowDown className="h-3.5 w-3.5" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => startEdit(stage)}
                                                className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => deleteStage(stage)}
                                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-rose-600 hover:bg-rose-50"
                                                title="Hapus"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

export function formatRupiah(value) {
    const num = Number(value) || 0;
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(num);
}

export function formatCompactRupiah(value) {
    const num = Number(value) || 0;
    if (Math.abs(num) >= 1_000_000_000) {
        return `Rp ${(num / 1_000_000_000).toFixed(1).replace('.0', '')} M`;
    }
    if (Math.abs(num) >= 1_000_000) {
        return `Rp ${(num / 1_000_000).toFixed(1).replace('.0', '')} Jt`;
    }
    if (Math.abs(num) >= 1_000) {
        return `Rp ${(num / 1_000).toFixed(0)} Rb`;
    }
    return formatRupiah(num);
}

export function formatDateId(dateStr) {
    if (!dateStr) return '-';
    const date = new Date(dateStr + 'T00:00:00');
    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    }).format(date);
}

export const CATEGORY_COLORS = {
    'Material': { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', hex: '#2563eb' },
    'Upah Tukang': { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', hex: '#d97706' },
    'Bayar Panjar': { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200', hex: '#7c3aed' },
    'Perizinan': { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', hex: '#059669' },
    'Sewa Alat': { bg: 'bg-cyan-50', text: 'text-cyan-700', border: 'border-cyan-200', hex: '#0891b2' },
    'Konsumsi': { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200', hex: '#e11d48' },
    'Lain-lain': { bg: 'bg-slate-100', text: 'text-slate-700', border: 'border-slate-200', hex: '#64748b' },
};

export const STAGE_STATUS_META = {
    'Pending': { label: 'Belum Mulai', badge: 'bg-slate-100 text-slate-600' },
    'In Progress': { label: 'Berjalan', badge: 'bg-amber-100 text-amber-800' },
    'Completed': { label: 'Selesai', badge: 'bg-emerald-100 text-emerald-800' },
};

export function formatPaginationLabel(label) {
    if (!label) return '';
    return String(label)
        .replace(/&laquo;\s*/g, '« ')
        .replace(/\s*&raquo;/g, ' »')
        .replace(/Previous/g, 'Sebelumnya')
        .replace(/Next/g, 'Berikutnya');
}

export async function compressImageFile(file, maxWidth = 1600, quality = 0.82) {
    if (!file || !file.type.startsWith('image/')) return file;
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                const scale = img.width > maxWidth ? maxWidth / img.width : 1;
                const canvas = document.createElement('canvas');
                canvas.width = Math.round(img.width * scale);
                canvas.height = Math.round(img.height * scale);
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                canvas.toBlob(
                    (blob) => {
                        if (!blob) {
                            resolve(file);
                            return;
                        }
                        const compressed = new File([blob], file.name.replace(/\.\w+$/, '.jpg'), {
                            type: 'image/jpeg',
                            lastModified: Date.now(),
                        });
                        resolve(compressed.size < file.size ? compressed : file);
                    },
                    'image/jpeg',
                    quality
                );
            };
            img.onerror = () => resolve(file);
            img.src = e.target.result;
        };
        reader.onerror = () => resolve(file);
        reader.readAsDataURL(file);
    });
}

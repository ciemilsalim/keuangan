import { X, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import { useState } from 'react';

export default function ImageLightbox({ src, alt = 'Preview Gambar', onClose }) {
    const [zoom, setZoom] = useState(1);

    if (!src) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex flex-col bg-slate-950/90 backdrop-blur-sm"
            onClick={onClose}
        >
            <div
                className="flex items-center justify-between border-b border-white/10 px-4 py-3 text-white"
                onClick={(e) => e.stopPropagation()}
            >
                <span className="truncate text-sm font-semibold">{alt}</span>
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => setZoom((z) => Math.max(1, Number((z - 0.5).toFixed(1))))}
                        className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 hover:bg-white/20"
                        title="Perkecil"
                    >
                        <ZoomOut className="h-4 w-4" />
                    </button>
                    <span className="min-w-[44px] text-center text-xs font-bold">
                        {Math.round(zoom * 100)}%
                    </span>
                    <button
                        type="button"
                        onClick={() => setZoom((z) => Math.min(3, Number((z + 0.5).toFixed(1))))}
                        className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 hover:bg-white/20"
                        title="Perbesar"
                    >
                        <ZoomIn className="h-4 w-4" />
                    </button>
                    <button
                        type="button"
                        onClick={() => setZoom(1)}
                        className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 hover:bg-white/20"
                        title="Reset Zoom"
                    >
                        <RotateCcw className="h-4 w-4" />
                    </button>
                    <button
                        type="button"
                        onClick={onClose}
                        className="ml-2 flex h-9 w-9 items-center justify-center rounded-lg bg-rose-500/80 hover:bg-rose-500"
                        title="Tutup"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>
            </div>

            <div className="flex flex-1 items-center justify-center overflow-auto p-4">
                <img
                    src={src}
                    alt={alt}
                    onClick={(e) => e.stopPropagation()}
                    style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
                    className="max-h-[82vh] max-w-full rounded-xl object-contain transition-transform duration-150"
                />
            </div>
        </div>
    );
}

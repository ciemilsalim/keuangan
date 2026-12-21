import { Head, router, usePage } from '@inertiajs/react';
import { Home, ShieldCheck } from 'lucide-react';

export default function Login({ googleConfigured, isLocal }) {
    const { flash } = usePage().props;

    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-emerald-50 via-slate-50 to-teal-50 px-4 py-10">
            <Head title="Masuk" />

            <div className="w-full max-w-md rounded-3xl border border-slate-200/80 bg-white p-7 shadow-xl shadow-slate-200/50 sm:p-9">
                <div className="mb-6 flex flex-col items-center text-center">
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-md shadow-emerald-600/25">
                        <Home className="h-7 w-7" />
                    </div>
                    <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                        BangunRumah
                    </h1>
                    <p className="mt-1.5 text-sm text-slate-600">
                        Kelola RAB, catat pengeluaran &amp; struk, serta pantau progres bangun rumah dalam satu aplikasi.
                    </p>
                </div>

                {flash?.error && (
                    <div className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
                        {flash.error}
                    </div>
                )}

                <a
                    href="/auth/google"
                    className="flex min-h-[50px] w-full items-center justify-center gap-3 rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm font-bold text-slate-800 shadow-xs transition hover:border-slate-400 hover:bg-slate-50 active:scale-[0.99]"
                >
                    <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                        <path
                            fill="#4285F4"
                            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                        />
                        <path
                            fill="#34A853"
                            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                        />
                        <path
                            fill="#FBBC05"
                            d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                        />
                        <path
                            fill="#EA4335"
                            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                        />
                    </svg>
                    <span>Masuk dengan Google (Gmail)</span>
                </a>

                {!googleConfigured && (
                    <p className="mt-3 text-center text-[11px] text-amber-700">
                        Info: Isi <code className="rounded bg-amber-100 px-1">GOOGLE_CLIENT_ID</code> &amp;{' '}
                        <code className="rounded bg-amber-100 px-1">GOOGLE_CLIENT_SECRET</code> di <code className="rounded bg-amber-100 px-1">.env</code> untuk mengaktifkan OAuth Google.
                    </p>
                )}

                {isLocal && (
                    <div className="mt-5 border-t border-slate-100 pt-5">
                        <button
                            type="button"
                            onClick={() => router.post('/auth/demo')}
                            className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
                        >
                            Masuk Akun Demo Lokal (Dev)
                        </button>
                        <p className="mt-2 text-center text-[11px] text-slate-400">
                            Tombol demo hanya tampil pada environment lokal untuk pengujian cepat.
                        </p>
                    </div>
                )}

                <div className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-500">
                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                    <span>Data keuangan &amp; struk terlindungi per akun pemilik</span>
                </div>
            </div>
        </div>
    );
}

import { Link, router, usePage } from '@inertiajs/react';
import {
    BarChart3,
    Camera,
    CheckCircle2,
    Home,
    LogOut,
    Receipt,
    Settings,
    XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';

const NAV_ITEMS = [
    { href: '/dashboard', label: 'Beranda', icon: Home },
    { href: '/transaksi', label: 'Transaksi', icon: Receipt },
    { href: '/progres', label: 'Progres', icon: Camera },
    { href: '/laporan', label: 'Laporan', icon: BarChart3 },
    { href: '/pengaturan', label: 'Atur', icon: Settings },
];

export default function AppLayout({ title, children }) {
    const { auth, flash } = usePage().props;
    const currentUrl = usePage().url;
    const [toast, setToast] = useState(null);

    useEffect(() => {
        if (flash?.success) {
            setToast({ type: 'success', message: flash.success });
        } else if (flash?.error) {
            setToast({ type: 'error', message: flash.error });
        }
    }, [flash]);

    useEffect(() => {
        if (!toast) return;
        const timer = setTimeout(() => setToast(null), 4000);
        return () => clearTimeout(timer);
    }, [toast]);

    const handleLogout = () => {
        router.post('/logout');
    };

    return (
        <div className="min-h-screen bg-slate-50 pb-24 md:pb-10">
            {/* Top Navigation Bar */}
            <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
                <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
                    <Link href="/dashboard" className="flex items-center gap-2.5">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
                            <Home className="h-5 w-5" />
                        </div>
                        <div>
                            <div className="text-sm font-bold tracking-tight text-slate-900">
                                BangunRumah
                            </div>
                            <div className="text-[11px] font-medium text-slate-500">
                                Keuangan &amp; Progres
                            </div>
                        </div>
                    </Link>

                    {/* Desktop Navigation */}
                    <nav className="hidden items-center gap-1 md:flex" aria-label="Navigasi Utama">
                        {NAV_ITEMS.map((item) => {
                            const Icon = item.icon;
                            const active = currentUrl.startsWith(item.href);
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
                                        active
                                            ? 'bg-emerald-50 text-emerald-700'
                                            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                                    }`}
                                >
                                    <Icon className="h-4 w-4" />
                                    {item.label === 'Atur' ? 'Pengaturan' : item.label}
                                </Link>
                            );
                        })}
                    </nav>

                    {/* User Info & Logout */}
                    <div className="flex items-center gap-2.5">
                        {auth?.user?.avatar ? (
                            <img
                                src={auth.user.avatar}
                                alt={auth.user.name}
                                className="h-8 w-8 rounded-full border border-slate-200 object-cover"
                            />
                        ) : (
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-700">
                                {auth?.user?.name?.charAt(0)?.toUpperCase() || 'U'}
                            </div>
                        )}
                        <span className="hidden max-w-[140px] truncate text-sm font-medium text-slate-700 sm:inline">
                            {auth?.user?.name}
                        </span>
                        <button
                            type="button"
                            onClick={handleLogout}
                            title="Keluar"
                            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-rose-50 hover:text-rose-600"
                        >
                            <LogOut className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            </header>

            {/* Flash Toast */}
            {toast && (
                <div className="fixed right-4 top-16 z-50 max-w-sm">
                    <div
                        className={`flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-sm font-medium shadow-lg ${
                            toast.type === 'success'
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                                : 'border-rose-200 bg-rose-50 text-rose-900'
                        }`}
                    >
                        {toast.type === 'success' ? (
                            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                        ) : (
                            <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
                        )}
                        <span>{toast.message}</span>
                    </div>
                </div>
            )}

            {/* Main Content */}
            <main className="mx-auto max-w-6xl px-4 py-5 md:py-7">
                {title && (
                    <h1 className="mb-4 text-xl font-bold tracking-tight text-slate-900 md:text-2xl">
                        {title}
                    </h1>
                )}
                {children}
            </main>

            {/* Mobile Bottom Navigation Bar (Thumb-Friendly) */}
            <nav
                className="pb-safe fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur md:hidden"
                aria-label="Navigasi Bawah"
            >
                <div className="grid grid-cols-5">
                    {NAV_ITEMS.map((item) => {
                        const Icon = item.icon;
                        const active = currentUrl.startsWith(item.href);
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex min-h-[56px] flex-col items-center justify-center gap-1 text-[11px] font-semibold transition ${
                                    active ? 'text-emerald-600' : 'text-slate-500 hover:text-slate-800'
                                }`}
                            >
                                <Icon className={`h-5 w-5 ${active ? 'stroke-[2.4]' : 'stroke-[1.8]'}`} />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </div>
            </nav>
        </div>
    );
}

<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\Expense;
use App\Models\ProgressLog;
use App\Models\User;
use App\Services\ProjectSetupService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;
use Laravel\Socialite\Facades\Socialite;

class GoogleAuthController extends Controller
{
    public function __construct(
        private readonly ProjectSetupService $projectSetupService,
    ) {}

    public function showLogin(): Response|RedirectResponse
    {
        if (Auth::check()) {
            return redirect()->route('dashboard');
        }

        return Inertia::render('Auth/Login', [
            'googleConfigured' => filled(config('services.google.client_id')) && filled(config('services.google.client_secret')),
            'isLocal' => app()->environment('local'),
        ]);
    }

    public function redirect(): RedirectResponse
    {
        if (blank(config('services.google.client_id')) || blank(config('services.google.client_secret'))) {
            return redirect()->route('login')->with('error', 'Konfigurasi Google OAuth (GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET) belum diisi di file .env.');
        }

        return Socialite::driver('google')->redirect();
    }

    public function callback(): RedirectResponse
    {
        try {
            $googleUser = Socialite::driver('google')->user();
        } catch (\Throwable) {
            return redirect()->route('login')->with('error', 'Gagal masuk menggunakan akun Google. Silakan coba lagi.');
        }

        $user = DB::transaction(function () use ($googleUser) {
            $user = User::query()
                ->where('google_id', $googleUser->getId())
                ->orWhere('email', $googleUser->getEmail())
                ->first();

            if ($user) {
                $user->update([
                    'name' => $googleUser->getName() ?: $user->name,
                    'google_id' => $googleUser->getId(),
                    'avatar' => $googleUser->getAvatar(),
                    'email_verified_at' => $user->email_verified_at ?? now(),
                ]);
            } else {
                $user = User::create([
                    'name' => $googleUser->getName() ?: 'Pemilik Rumah',
                    'email' => $googleUser->getEmail(),
                    'google_id' => $googleUser->getId(),
                    'avatar' => $googleUser->getAvatar(),
                    'email_verified_at' => now(),
                ]);
            }

            $this->projectSetupService->ensureInitialized($user);

            return $user;
        });

        Auth::login($user, true);
        request()->session()->regenerate();

        return redirect()->intended(route('dashboard'))->with('success', 'Selamat datang, ' . $user->name . '!');
    }

    public function demoLogin(Request $request): RedirectResponse
    {
        if (! app()->environment('local')) {
            abort(403, 'Demo login hanya tersedia pada environment lokal.');
        }

        $user = DB::transaction(function () {
            $user = User::firstOrCreate(
                ['email' => 'pemilik@bangunrumah.local'],
                [
                    'name' => 'Budi Santoso (Demo)',
                    'email_verified_at' => now(),
                ]
            );

            $this->projectSetupService->ensureInitialized($user);

            if (! $user->expenses()->exists()) {
                $stages = $user->projectStages()->get()->keyBy('name');
                $lahan = $stages->get('Persiapan Lahan');
                $pondasi = $stages->get('Pondasi');
                $dinding = $stages->get('Dinding & Plester');

                if ($lahan && $pondasi && $dinding) {
                    Expense::create([
                        'user_id' => $user->id,
                        'stage_id' => $lahan->id,
                        'title' => 'Pembersihan Lahan & Pengukuran',
                        'amount' => 4500000,
                        'category' => 'Upah Tukang',
                        'transaction_date' => now()->subDays(28)->toDateString(),
                        'payment_method' => 'Tunai',
                        'vendor_name' => 'Mandor Pak Slamet',
                        'notes' => 'Borongan pembersihan semak dan pasang bowplank.',
                    ]);

                    Expense::create([
                        'user_id' => $user->id,
                        'stage_id' => $pondasi->id,
                        'title' => 'Panjar Borongan Pondasi Batu Kali',
                        'amount' => 15000000,
                        'category' => 'Bayar Panjar',
                        'transaction_date' => now()->subDays(20)->toDateString(),
                        'payment_method' => 'Transfer Bank',
                        'vendor_name' => 'CV Karya Mandiri',
                        'notes' => 'DP 30% pekerjaan galian dan pondasi.',
                    ]);

                    Expense::create([
                        'user_id' => $user->id,
                        'stage_id' => $pondasi->id,
                        'title' => 'Semen Tiga Roda 50 Sak & Pasir Lumajang',
                        'amount' => 8750000,
                        'category' => 'Material',
                        'transaction_date' => now()->subDays(12)->toDateString(),
                        'payment_method' => 'QRIS',
                        'vendor_name' => 'TB Maju Jaya',
                        'notes' => 'Pengiriman tahap 1 ke lokasi proyek.',
                    ]);

                    Expense::create([
                        'user_id' => $user->id,
                        'stage_id' => $pondasi->id,
                        'title' => 'Besi Beton 10mm & Begel 6mm',
                        'amount' => 11200000,
                        'category' => 'Material',
                        'transaction_date' => now()->subDays(6)->toDateString(),
                        'payment_method' => 'Transfer Bank',
                        'vendor_name' => 'Depo Besi Sentosa',
                        'notes' => 'Untuk sloof dan kolom praktis.',
                    ]);

                    Expense::create([
                        'user_id' => $user->id,
                        'stage_id' => $dinding->id,
                        'title' => 'Panjar Bata Ringan Hebel 15 Kubik',
                        'amount' => 6000000,
                        'category' => 'Bayar Panjar',
                        'transaction_date' => now()->subDays(2)->toDateString(),
                        'payment_method' => 'Transfer Bank',
                        'vendor_name' => 'Distributor Hebel Nusantara',
                        'notes' => 'Booking harga material dinding.',
                    ]);

                    ProgressLog::create([
                        'user_id' => $user->id,
                        'stage_id' => $lahan->id,
                        'log_date' => now()->subDays(26)->toDateString(),
                        'description' => 'Lahan sudah bersih, patok bowplank dan garis as bangunan telah terpasang sesuai gambar kerja.',
                        'photo_paths' => [],
                    ]);

                    ProgressLog::create([
                        'user_id' => $user->id,
                        'stage_id' => $pondasi->id,
                        'log_date' => now()->subDays(5)->toDateString(),
                        'description' => 'Pemasangan pondasi batu kali dan pengecoran sloof keliling sudah mencapai 80%.',
                        'photo_paths' => [],
                    ]);
                }
            }

            return $user;
        });

        Auth::login($user, true);
        $request->session()->regenerate();

        return redirect()->route('dashboard')->with('success', 'Masuk menggunakan akun Demo Lokal.');
    }

    public function logout(Request $request): RedirectResponse
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('login')->with('success', 'Anda telah keluar.');
    }
}

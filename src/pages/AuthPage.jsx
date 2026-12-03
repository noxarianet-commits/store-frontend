import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import LoginForm from '../components/auth/LoginForm';
import RegisterForm from '../components/auth/RegisterForm';
import { ArrowLeft, LogIn, UserPlus } from 'lucide-react';
import AnimatedBackground from '../components/AnimatedBackground';

function LoginIllustration() {
    return (
        <svg viewBox="0 0 280 210" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-56 h-auto mx-auto mb-4">
            {/* Soft Background Shape */}
            <path
                d="M42 128C28 90 54 44 98 34C142 24 198 32 226 68C254 104 242 162 198 176C154 190 56 166 42 128Z"
                fill="#EDE9FE"
            />
            {/* Ground Line */}
            <path d="M44 176H236" stroke="#CBD5E1" strokeWidth="1.5" strokeLinecap="round" />

            {/* Portal Screen / Card */}
            <rect x="112" y="48" width="110" height="128" rx="12" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.8" />
            <circle cx="167" cy="80" r="14" fill="#F5F3FF" stroke="#7C3AED" strokeWidth="1.6" />
            <circle cx="167" cy="76" r="4.5" fill="#7C3AED" />
            <path d="M158.5 87.5C158.5 84 162.3 82 167 82C171.7 82 175.5 84 175.5 87.5" stroke="#7C3AED" strokeWidth="1.8" strokeLinecap="round" />
            <rect x="130" y="106" width="74" height="12" rx="4" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="1.2" />
            <rect x="130" y="124" width="74" height="12" rx="4" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="1.2" />
            <rect x="130" y="144" width="74" height="16" rx="5" fill="#7C3AED" />
            <path d="M161 152H173" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />

            {/* Person Standing & Unlocking / Accessing Portal */}
            {/* Back Leg */}
            <path d="M84 128L76 171" stroke="#0F172A" strokeWidth="7" strokeLinecap="round" />
            <path d="M72 173H82" stroke="#0F172A" strokeWidth="5" strokeLinecap="round" />
            {/* Front Leg */}
            <path d="M95 128L102 171" stroke="#1E293B" strokeWidth="7" strokeLinecap="round" />
            <path d="M99 173H110" stroke="#0F172A" strokeWidth="5" strokeLinecap="round" />

            {/* Torso / Jacket */}
            <path
                d="M77 86C77 80 82 76 89 76C96 76 101 80 101 86L103 128H76L77 86Z"
                fill="#FFFFFF"
                stroke="#1E293B"
                strokeWidth="1.8"
            />
            {/* Inner Shirt Accent */}
            <path d="M86 77L89 96L92 77" fill="#7C3AED" />
            {/* Collar */}
            <path d="M82 76C84 80 94 80 96 76" stroke="#7C3AED" strokeWidth="3" strokeLinecap="round" />

            {/* Arm Reaching Toward Screen */}
            <path d="M98 85L122 104" stroke="#1E293B" strokeWidth="6" strokeLinecap="round" />
            <path d="M98 85L122 104" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
            <circle cx="123" cy="105" r="3.5" fill="#FDBA74" stroke="#1E293B" strokeWidth="1.4" />

            {/* Left Arm */}
            <path d="M78 86L68 112" stroke="#1E293B" strokeWidth="6" strokeLinecap="round" />
            <path d="M78 86L68 112" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
            <circle cx="67" cy="114" r="3.5" fill="#FDBA74" stroke="#1E293B" strokeWidth="1.4" />

            {/* Head & Hair */}
            <circle cx="89" cy="61" r="11" fill="#FDBA74" stroke="#1E293B" strokeWidth="1.8" />
            <path
                d="M78 59C78 52 83 48 90 48C96 48 100 52 100 57C96 55 86 55 78 59Z"
                fill="#0F172A"
            />

            {/* Floating Key / Verified Badge */}
            <circle cx="128" cy="64" r="11" fill="#7C3AED" />
            <path d="M123.5 64L126.5 67L132.5 61" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

function RegisterIllustration() {
    return (
        <svg viewBox="0 0 280 210" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-56 h-auto mx-auto mb-4">
            {/* Soft Background Blob */}
            <path
                d="M52 142C30 108 46 52 94 34C142 16 204 28 232 68C260 108 242 164 192 176C142 188 74 176 52 142Z"
                fill="#EDE9FE"
            />
            {/* Ground Line */}
            <path d="M40 176H240" stroke="#CBD5E1" strokeWidth="1.5" strokeLinecap="round" />

            {/* Decorative Sparkles & Accents */}
            <path d="M62 66V74M58 70H66" stroke="#7C3AED" strokeWidth="2" strokeLinecap="round" />
            <circle cx="222" cy="58" r="3" fill="#A78BFA" />
            <circle cx="52" cy="108" r="2.5" fill="#C4B5FD" />

            {/* Floating Welcome / New Member Card (Right) */}
            <rect x="148" y="42" width="84" height="58" rx="10" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.7" />
            <circle cx="170" cy="64" r="10" fill="#F5F3FF" stroke="#7C3AED" strokeWidth="1.5" />
            <circle cx="170" cy="61" r="3.2" fill="#7C3AED" />
            <path d="M164 69.5C164 67 166.7 65.5 170 65.5C173.3 65.5 176 67 176 69.5" stroke="#7C3AED" strokeWidth="1.5" strokeLinecap="round" />
            <rect x="186" y="57" width="34" height="5" rx="2.5" fill="#1E293B" fillOpacity="0.75" />
            <rect x="186" y="66" width="24" height="4" rx="2" fill="#CBD5E1" />
            <rect x="160" y="82" width="60" height="8" rx="4" fill="#EDE9FE" />
            <rect x="160" y="82" width="36" height="8" rx="4" fill="#7C3AED" />

            {/* Verified Green Plus Badge */}
            <circle cx="230" cy="44" r="11" fill="#10B981" stroke="#FFFFFF" strokeWidth="2" />
            <path d="M230 39.5V48.5M225.5 44H234.5" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />

            {/* Character Stepping Forward & Holding Laptop / Tablet */}
            {/* Back Leg (Stepping) */}
            <path d="M104 130L86 171" stroke="#0F172A" strokeWidth="7" strokeLinecap="round" />
            <path d="M79 173H89" stroke="#0F172A" strokeWidth="5" strokeLinecap="round" />
            {/* Front Leg */}
            <path d="M116 130L132 171" stroke="#1E293B" strokeWidth="7" strokeLinecap="round" />
            <path d="M129 173H140" stroke="#0F172A" strokeWidth="5" strokeLinecap="round" />

            {/* Torso / Jacket */}
            <path
                d="M96 86C96 80 101 76 109 76C117 76 122 80 122 86L123 130H96L96 86Z"
                fill="#7C3AED"
                stroke="#1E293B"
                strokeWidth="1.8"
            />
            {/* White Shirt Collar */}
            <path d="M103 76L109 88L115 76" fill="#FFFFFF" />

            {/* Left Arm (Waving / Greeting Upward) */}
            <path d="M97 86L76 68" stroke="#1E293B" strokeWidth="6" strokeLinecap="round" />
            <path d="M97 86L76 68" stroke="#7C3AED" strokeWidth="3" strokeLinecap="round" />
            <circle cx="74" cy="66" r="3.8" fill="#FDBA74" stroke="#1E293B" strokeWidth="1.4" />

            {/* Right Arm (Holding Tablet) */}
            <path d="M121 88L140 108" stroke="#1E293B" strokeWidth="6" strokeLinecap="round" />
            <path d="M121 88L140 108" stroke="#7C3AED" strokeWidth="3" strokeLinecap="round" />

            {/* Tablet Held in Hand */}
            <rect x="134" y="96" width="32" height="24" rx="4" transform="rotate(-12 134 96)" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.6" />
            <rect x="140" y="102" width="16" height="4" rx="2" transform="rotate(-12 140 102)" fill="#7C3AED" />
            <rect x="141" y="109" width="12" height="3" rx="1.5" transform="rotate(-12 141 109)" fill="#CBD5E1" />
            <circle cx="138" cy="109" r="3.3" fill="#FDBA74" stroke="#1E293B" strokeWidth="1.3" />

            {/* Head & Stylish Hair */}
            <circle cx="109" cy="60" r="11" fill="#FDBA74" stroke="#1E293B" strokeWidth="1.8" />
            <path
                d="M97 58C97 49 103 45 111 45C118 45 122 50 121 56C116 53 105 53 97 58Z"
                fill="#0F172A"
            />
            {/* Friendly Smile */}
            <path d="M107 64C108.5 65.5 111.5 65.5 113 64" stroke="#1E293B" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
    );
}

export default function AuthPage() {
    const [activeTab, setActiveTab] = useState('login');
    const { user, isLoading } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        if (user && !isLoading) {
            const from = location.state?.from?.pathname || '/dashboard';
            navigate(from, { replace: true });
        }
    }, [user, isLoading, navigate, location]);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#FAF9FF] flex items-center justify-center">
                <AnimatedBackground />
                <div className="w-10 h-10 border-3 border-purple-200 border-t-purple-600 rounded-full animate-spin relative z-10" />
            </div>
        );
    }

    return (
        <div className="min-h-screen w-full bg-white lg:grid lg:grid-cols-2 relative overflow-x-hidden select-none">
            {/* LEFT PANEL — Balanced 50% Visual Showcase (Desktop Only) */}
            <aside className="hidden lg:flex bg-[#F3F2FA] border-r border-slate-200/70 px-10 py-8 flex-col items-center justify-center min-h-screen">
                <div className="text-center max-w-xs mx-auto">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeTab}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={{ duration: 0.18 }}
                        >
                            {activeTab === 'login' ? <LoginIllustration /> : <RegisterIllustration />}

                            <h2 className="text-lg font-bold text-slate-900 tracking-tight mb-1">
                                {activeTab === 'login'
                                    ? 'Selamat datang di Noxarianet'
                                    : 'Bergabung dengan Noxarianet'}
                            </h2>
                            <p className="text-xs text-purple-700/80 leading-relaxed">
                                {activeTab === 'login'
                                    ? 'Masuk untuk transaksi yang lebih mudah.'
                                    : 'Daftar untuk layanan digital yang lebih praktis.'}
                            </p>
                        </motion.div>
                    </AnimatePresence>

                    <p className="mt-5 text-[11px] text-slate-400">
                        © 2026 Noxarianet
                    </p>
                </div>
            </aside>

            {/* RIGHT PANEL — Clean Form Area (Mobile Preserved + Desktop Compact) */}
            <main className="min-h-screen flex flex-col justify-center bg-white relative px-5 py-6 sm:px-8 lg:px-10">
                {/* Mobile Back to Home Button (Preserved) */}
                <div className="lg:hidden max-w-md mx-auto w-full mb-4">
                    <button
                        type="button"
                        onClick={() => navigate('/')}
                        className="group inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-50 hover:bg-purple-50 text-slate-600 hover:text-purple-700 text-xs font-semibold border border-slate-200 hover:border-purple-200 transition-all duration-200 cursor-pointer"
                    >
                        <ArrowLeft className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-1 text-purple-600" />
                        <span>Kembali ke Beranda</span>
                    </button>
                </div>

                <div className="w-full max-w-md lg:max-w-[340px] mx-auto my-auto">
                    {/* Brand Header */}
                    <div className="pb-3 text-center lg:text-left">
                        <div className="flex items-center justify-center lg:justify-between mb-3">
                            <Link to="/" className="inline-flex items-center gap-2 hover:opacity-90 transition-opacity">
                                <img src="/logo.png" alt="Noxarianet" className="w-7 h-7 rounded-lg object-contain shadow-sm shadow-purple-500/20" />
                                <span className="text-lg font-bold tracking-tight text-slate-900">
                                    Noxaria<span className="text-purple-600">net</span>
                                </span>
                            </Link>
                            <button
                                type="button"
                                onClick={() => navigate('/')}
                                className="hidden lg:inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-purple-50 text-slate-500 hover:text-purple-700 text-[11px] font-medium border border-slate-200/80 transition-colors cursor-pointer"
                            >
                                <ArrowLeft className="w-3 h-3" />
                                <span>Beranda</span>
                            </button>
                        </div>

                        <h1 className="text-lg lg:text-xl font-bold text-slate-900 tracking-tight">
                            {activeTab === 'login' ? 'Masuk' : 'Daftar'}
                        </h1>
                        {/* Mobile Subtitle */}
                        <p className="lg:hidden text-xs text-slate-500 mt-0.5">
                            {activeTab === 'login'
                                ? 'Masukkan email dan password akun Anda.'
                                : 'Isi data di bawah untuk membuat akun baru.'}
                        </p>
                        {/* Desktop Inline Switch Link */}
                        <p className="hidden lg:block text-xs text-slate-500 mt-1">
                            {activeTab === 'login' ? (
                                <>
                                    Belum punya akun?{' '}
                                    <button
                                        type="button"
                                        onClick={() => setActiveTab('register')}
                                        className="font-semibold text-purple-600 hover:text-purple-700 hover:underline cursor-pointer"
                                    >
                                        Daftar
                                    </button>
                                </>
                            ) : (
                                <>
                                    Sudah punya akun?{' '}
                                    <button
                                        type="button"
                                        onClick={() => setActiveTab('login')}
                                        className="font-semibold text-purple-600 hover:text-purple-700 hover:underline cursor-pointer"
                                    >
                                        Masuk
                                    </button>
                                </>
                            )}
                        </p>
                    </div>

                    {/* Tab Navigation (Mobile Only) */}
                    <div className="lg:hidden pt-1 pb-1">
                        <div className="bg-slate-100 p-1 rounded-xl flex gap-1 border border-slate-200/60">
                            <button
                                type="button"
                                onClick={() => setActiveTab('login')}
                                className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                                    activeTab === 'login'
                                        ? 'text-purple-700 shadow-2xs bg-white'
                                        : 'text-slate-500 hover:text-slate-700'
                                }`}
                            >
                                <LogIn className={`w-3.5 h-3.5 ${activeTab === 'login' ? 'text-purple-600' : 'text-slate-400'}`} />
                                <span>Masuk</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => setActiveTab('register')}
                                className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                                    activeTab === 'register'
                                        ? 'text-purple-700 shadow-2xs bg-white'
                                        : 'text-slate-500 hover:text-slate-700'
                                }`}
                            >
                                <UserPlus className={`w-3.5 h-3.5 ${activeTab === 'register' ? 'text-purple-600' : 'text-slate-400'}`} />
                                <span>Daftar</span>
                            </button>
                        </div>
                    </div>

                    {/* Form Area */}
                    <div className="pt-3 lg:[&_input]:py-2.5 lg:[&_input]:text-xs lg:[&_button[type=submit]]:py-2.5 lg:[&_button[type=submit]]:text-xs lg:[&_form]:space-y-3">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={activeTab}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -8 }}
                                transition={{ duration: 0.18 }}
                            >
                                {activeTab === 'login' ? (
                                    <LoginForm onSwitchToRegister={() => setActiveTab('register')} />
                                ) : (
                                    <RegisterForm onSwitchToLogin={() => setActiveTab('login')} />
                                )}
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </div>
            </main>
        </div>
    );
}

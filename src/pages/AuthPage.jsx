import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import LoginForm from '../components/auth/LoginForm';
import RegisterForm from '../components/auth/RegisterForm';
import { ArrowLeft, LogIn, UserPlus, Sparkles, Snowflake, MoonStar, Flag, Cpu, Ghost, Waves, Gem, Sun, Crown } from 'lucide-react';
import AnimatedBackground from '../components/AnimatedBackground';
import { useTheme } from '../contexts/ThemeContext';

const AUTH_BADGE_ICONS = {
    sparkles: Sparkles,
    snowflake: Snowflake,
    moon: MoonStar,
    flag: Flag,
    cpu: Cpu,
    ghost: Ghost,
    waves: Waves,
    gem: Gem,
    sun: Sun,
    crown: Crown,
};

function LoginIllustration() {
    return (
        <svg viewBox="0 0 300 220" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-64 h-auto mx-auto mb-4">
            {/* Soft Background Shape */}
            <ellipse cx="155" cy="122" rx="108" ry="82" fill="#EAE6FD" />
            <ellipse cx="145" cy="196" rx="92" ry="7" fill="#DDD6FE" />

            {/* Floating UI Card (Right) */}
            <g>
                <rect x="148" y="42" width="106" height="136" rx="16" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
                <circle cx="201" cy="82" r="18" fill="#F3E8FF" />
                <circle cx="201" cy="77" r="6" fill="#7C3AED" />
                <path d="M189 92C189 87 194 84 201 84C208 84 213 87 213 92" stroke="#7C3AED" strokeWidth="2.5" strokeLinecap="round" />
                <rect x="170" y="110" width="62" height="10" rx="5" fill="#F1F5F9" />
                <rect x="170" y="126" width="62" height="10" rx="5" fill="#F1F5F9" />
                <rect x="170" y="146" width="62" height="16" rx="8" fill="#7C3AED" />
                <circle cx="248" cy="48" r="13" fill="#6366F1" stroke="#FFFFFF" strokeWidth="2.5" />
                <path d="M242.5 48L246.5 52L254 44.5" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </g>

            {/* Character: Full-Proportioned Person with Jacket & Hair */}
            {/* Shoes */}
            <ellipse cx="86" cy="192" rx="11" ry="5" fill="#FFFFFF" stroke="#334155" strokeWidth="1.6" />
            <ellipse cx="116" cy="192" rx="11" ry="5" fill="#FFFFFF" stroke="#334155" strokeWidth="1.6" />
            {/* Jeans / Legs */}
            <path d="M84 134L81 189H93L98 144L106 189H118L114 134H84Z" fill="#1E293B" />
            {/* White Inner T-Shirt */}
            <rect x="88" y="84" width="22" height="52" rx="6" fill="#FFFFFF" />
            {/* Purple Varsity Jacket */}
            <path d="M77 88C77 81 83 77 91 77H107C115 77 121 81 121 88L124 136H106V88H92V136H75L77 88Z" fill="#7C3AED" />
            {/* Jacket Collar */}
            <path d="M89 77C93 82 105 82 109 77" stroke="#5B21B6" strokeWidth="2.5" strokeLinecap="round" />
            {/* Left Arm */}
            <path d="M79 86C72 95 70 112 73 125" stroke="#DDD6FE" strokeWidth="11" strokeLinecap="round" />
            <circle cx="74" cy="129" r="5" fill="#FDBA74" />
            {/* Right Arm Gesturing to UI Card */}
            <path d="M119 88C129 98 138 106 146 108" stroke="#DDD6FE" strokeWidth="11" strokeLinecap="round" />
            <circle cx="149" cy="109" r="5" fill="#FDBA74" />
            {/* Neck & Head */}
            <rect x="94" y="67" width="10" height="12" rx="4" fill="#FDBA74" />
            <circle cx="99" cy="56" r="15" fill="#FDBA74" />
            {/* Ears */}
            <circle cx="84" cy="57" r="3.2" fill="#F59E0B" fillOpacity="0.45" />
            <circle cx="114" cy="57" r="3.2" fill="#F59E0B" fillOpacity="0.45" />
            {/* Layered Wavy Dark Hair */}
            <path d="M83 54C82 42 90 35 101 35C111 35 117 42 115 53C112 48 106 46 98 47C91 48 86 50 83 54Z" fill="#1E293B" />
            <path d="M90 39C95 33 108 33 113 40" stroke="#334155" strokeWidth="2.5" strokeLinecap="round" />
            {/* Eyes, Eyebrows & Smile */}
            <circle cx="94" cy="56" r="1.7" fill="#0F172A" />
            <circle cx="105" cy="56" r="1.7" fill="#0F172A" />
            <path d="M91 52.5H96.5M102.5 52.5H108" stroke="#1E293B" strokeWidth="1.4" strokeLinecap="round" />
            <path d="M95 62C97.5 64.5 102 64.5 104 62" stroke="#9A3412" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
    );
}

function RegisterIllustration() {
    return (
        <svg viewBox="0 0 300 220" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-64 h-auto mx-auto mb-4">
            {/* Soft Background Shape */}
            <ellipse cx="150" cy="122" rx="108" ry="82" fill="#EAE6FD" />
            <ellipse cx="145" cy="196" rx="92" ry="7" fill="#DDD6FE" />

            {/* Floating Welcome Card (Left-Back) */}
            <rect x="46" y="46" width="96" height="68" rx="14" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
            <rect x="60" y="62" width="24" height="24" rx="8" fill="#F3E8FF" />
            <rect x="92" y="64" width="38" height="7" rx="3.5" fill="#CBD5E1" />
            <rect x="92" y="76" width="28" height="6" rx="3" fill="#E2E8F0" />
            <rect x="60" y="96" width="68" height="8" rx="4" fill="#7C3AED" fillOpacity="0.2" />
            <circle cx="140" cy="48" r="12" fill="#10B981" stroke="#FFFFFF" strokeWidth="2.5" />
            <path d="M140 43V53M135 48H145" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />

            {/* Character: Full-Proportioned Person in Purple Hoodie Waving & Holding Tablet */}
            {/* Shoes */}
            <ellipse cx="148" cy="192" rx="11" ry="5" fill="#FFFFFF" stroke="#334155" strokeWidth="1.6" />
            <ellipse cx="182" cy="192" rx="11" ry="5" fill="#FFFFFF" stroke="#334155" strokeWidth="1.6" />
            {/* Jeans */}
            <path d="M148 134L142 189H155L164 146L174 189H187L180 134H148Z" fill="#312E81" />
            {/* Purple Hoodie Torso */}
            <path d="M140 86C140 78 148 74 164 74C180 74 188 78 188 86L190 136H138L140 86Z" fill="#7C3AED" />
            {/* Hoodie Pocket & Strings */}
            <path d="M150 116H178L176 130H152L150 116Z" fill="#6D28D9" />
            <path d="M158 76V90M170 76V90" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
            {/* Left Arm Holding Tablet */}
            <path d="M142 88C134 98 135 110 144 114" stroke="#6D28D9" strokeWidth="11" strokeLinecap="round" />
            <rect x="142" y="100" width="32" height="24" rx="5" transform="rotate(-10 142 100)" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.5" />
            <circle cx="144" cy="114" r="4.8" fill="#FDBA74" />
            {/* Right Arm Waving */}
            <path d="M186 88C198 84 206 72 210 60" stroke="#7C3AED" strokeWidth="11" strokeLinecap="round" />
            <circle cx="212" cy="56" r="5.2" fill="#FDBA74" />
            {/* Neck & Head */}
            <rect x="159" y="64" width="10" height="12" rx="4" fill="#FDBA74" />
            <circle cx="164" cy="53" r="15" fill="#FDBA74" />
            {/* Hair */}
            <path d="M148 51C147 39 155 32 166 32C176 32 182 39 180 50C177 45 171 43 163 44C156 45 151 47 148 51Z" fill="#1E293B" />
            {/* Eyes & Smile */}
            <circle cx="159" cy="53" r="1.7" fill="#0F172A" />
            <circle cx="170" cy="53" r="1.7" fill="#0F172A" />
            <path d="M160 59C162.5 61.5 167 61.5 169 59" stroke="#9A3412" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
    );
}

export default function AuthPage() {
    const [activeTab, setActiveTab] = useState('login');
    const { user, isLoading } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const { theme } = useTheme();
    const { auth } = theme;
    const AuthBadgeIcon = auth.badge ? (AUTH_BADGE_ICONS[auth.badge.icon] || Sparkles) : null;

    useEffect(() => {
        if (user && !isLoading) {
            const from = location.state?.from?.pathname || '/dashboard';
            navigate(from, { replace: true });
        }
    }, [user, isLoading, navigate, location]);

    const [imgError, setImgError] = useState({ login: false, register: false });

    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#FAF9FF] flex items-center justify-center">
                <AnimatedBackground />
                <div className="w-10 h-10 border-3 border-purple-200 border-t-purple-600 rounded-full animate-spin relative z-10" />
            </div>
        );
    }

    return (
        <div className="min-h-screen w-full bg-transparent lg:bg-white lg:grid lg:grid-cols-2 relative overflow-x-hidden select-none">
            {/* LEFT PANEL — Balanced 50% Visual Showcase (Desktop Only) */}
            <aside className={`hidden lg:flex border-r border-purple-100/80 px-10 py-8 flex-col items-center justify-center min-h-screen relative overflow-hidden ${auth.panelClass}`}>
                <div className="text-center max-w-xs mx-auto relative z-10">
                    {auth.badge && AuthBadgeIcon && (
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-extrabold shadow-2xs mb-4 ${auth.badge.className}`}>
                            <AuthBadgeIcon size={12} className={auth.badge.iconClassName} />
                            <span>{auth.badge.text}</span>
                        </span>
                    )}
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeTab}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={{ duration: 0.18 }}
                        >
                            {activeTab === 'login' ? (
                                !imgError.login ? (
                                    <img
                                        src="/auth-login.jpg"
                                        alt="Ilustrasi Masuk Noxarianet"
                                        onError={() => setImgError((prev) => ({ ...prev, login: true }))}
                                        className="w-64 xl:w-72 h-auto mx-auto mb-4 rounded-3xl mix-blend-multiply select-none"
                                    />
                                ) : (
                                    <LoginIllustration />
                                )
                            ) : (
                                !imgError.register ? (
                                    <img
                                        src="/auth-register.jpg"
                                        alt="Ilustrasi Daftar Noxarianet"
                                        onError={() => setImgError((prev) => ({ ...prev, register: true }))}
                                        className="w-64 xl:w-72 h-auto mx-auto mb-4 rounded-3xl mix-blend-multiply select-none"
                                    />
                                ) : (
                                    <RegisterIllustration />
                                )
                            )}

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
                        © 2027 Noxarianet
                    </p>
                </div>
            </aside>

            {/* RIGHT PANEL — Clean Elevated Card on Mobile + Crisp Form on Desktop */}
            <main className="min-h-screen flex flex-col justify-center bg-transparent lg:bg-white relative px-4 py-6 sm:px-8 lg:px-10">
                {/* Mobile Back to Home Button */}
                <div className="lg:hidden max-w-md mx-auto w-full mb-3.5">
                    <button
                        type="button"
                        onClick={() => navigate('/')}
                        className="group inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 hover:bg-purple-50 text-slate-600 hover:text-purple-700 text-xs font-semibold border border-purple-100 hover:border-purple-200 shadow-2xs transition-all duration-200 cursor-pointer"
                    >
                        <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-x-0.5 text-purple-600" />
                        <span>Kembali ke Toko</span>
                    </button>
                </div>

                <div className="w-full max-w-md lg:max-w-[360px] mx-auto my-auto bg-white/95 backdrop-blur-md border border-purple-100/90 rounded-3xl p-5 sm:p-6 shadow-[0_14px_40px_-12px_rgba(124,58,237,0.14)] lg:bg-transparent lg:backdrop-blur-none lg:border-0 lg:rounded-none lg:p-0 lg:shadow-none">
                    {/* Brand Header */}
                    <div className="pb-3 text-center lg:text-left">
                        <div className="flex items-center justify-center lg:justify-between mb-3.5">
                            <Link to="/" className="inline-flex items-center gap-1 hover:opacity-90 transition-opacity">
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
                                <span>Toko</span>
                            </button>
                        </div>

                        <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">
                            {activeTab === 'login' ? 'Masuk ke Akun' : 'Buat Akun Baru'}
                        </h1>
                        {/* Mobile Subtitle */}
                        <p className="lg:hidden text-xs text-slate-500 mt-1">
                            {activeTab === 'login'
                                ? 'Masukkan email dan password akun Noxarianet Anda.'
                                : 'Isi data di bawah untuk mulai transaksi lebih cepat.'}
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

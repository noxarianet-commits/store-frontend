import {
  Award,
  Bell,
  Binary,
  Bug,
  CalendarDays,
  CandyCane,
  CircuitBoard,
  CloudMoon,
  Coins,
  Cpu,
  Flame,
  Flag,
  Gem,
  Ghost,
  Gift,
  Heart,
  Lamp,
  MoonStar,
  PartyPopper,
  Shield,
  Skull,
  Snowflake,
  Sparkles,
  Star,
  Terminal,
  TreePine,
  Zap,
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

const FIREWORKS = [
  { top: '14%', left: '10%', size: 132, color: '#F59E0B', secondary: '#7C3AED', duration: '4.2s', delay: '0s' },
  { top: '18%', left: '85%', size: 148, color: '#7C3AED', secondary: '#FBBF24', duration: '4.8s', delay: '1.1s' },
  { top: '46%', left: '7%', size: 112, color: '#EC4899', secondary: '#F59E0B', duration: '4.5s', delay: '2.2s' },
  { top: '66%', left: '89%', size: 138, color: '#0EA5E9', secondary: '#A855F7', duration: '5.0s', delay: '0.6s' },
  { top: '24%', left: '50%', size: 120, color: '#FBBF24', secondary: '#6366F1', duration: '4.6s', delay: '1.8s' },
  { top: '78%', left: '16%', size: 108, color: '#8B5CF6', secondary: '#F59E0B', duration: '5.2s', delay: '2.9s' },
];

const OUTER_RAYS = Array.from({ length: 12 }, (_, i) => i * 30);
const INNER_RAYS = Array.from({ length: 8 }, (_, i) => i * 45 + 22.5);

const NEW_YEAR_SPARKLES = [
  { left: '7%', size: 5, color: '#F59E0B', duration: '11s', delay: '0s' },
  { left: '15%', size: 4, color: '#8B5CF6', duration: '14s', delay: '1.5s' },
  { left: '24%', size: 6, color: '#FBBF24', duration: '12s', delay: '3s' },
  { left: '34%', size: 4, color: '#EC4899', duration: '15s', delay: '0.8s' },
  { left: '43%', size: 5, color: '#F59E0B', duration: '10.5s', delay: '2.2s' },
  { left: '54%', size: 4, color: '#7C3AED', duration: '13.5s', delay: '4s' },
  { left: '63%', size: 6, color: '#FBBF24', duration: '11.5s', delay: '1.1s' },
  { left: '72%', size: 4, color: '#38BDF8', duration: '14.5s', delay: '2.7s' },
  { left: '81%', size: 5, color: '#F59E0B', duration: '12.5s', delay: '0.4s' },
  { left: '90%', size: 4, color: '#8B5CF6', duration: '13s', delay: '3.5s' },
  { left: '95%', size: 5, color: '#FBBF24', duration: '11.8s', delay: '1.9s' },
];

const GOLD_SPARKLES = [
  { left: '6%', size: 5, color: '#F59E0B', duration: '11s', delay: '0.2s' },
  { left: '14%', size: 4, color: '#FBBF24', duration: '13.5s', delay: '1.8s' },
  { left: '23%', size: 6, color: '#F97316', duration: '12s', delay: '3.1s' },
  { left: '33%', size: 4, color: '#FDE68A', duration: '14.5s', delay: '0.9s' },
  { left: '44%', size: 5, color: '#F59E0B', duration: '10.8s', delay: '2.4s' },
  { left: '55%', size: 4, color: '#FBBF24', duration: '13s', delay: '3.9s' },
  { left: '64%', size: 6, color: '#FDE68A', duration: '11.6s', delay: '1.3s' },
  { left: '73%', size: 4, color: '#EF4444', duration: '14.2s', delay: '2.8s' },
  { left: '82%', size: 5, color: '#F59E0B', duration: '12.4s', delay: '0.5s' },
  { left: '91%', size: 4, color: '#FBBF24', duration: '13.2s', delay: '3.4s' },
];

const SNOWFLAKES = [
  { left: '4%', size: 8, duration: '10.5s', delay: '0s', opacity: 0.95 },
  { left: '9%', size: 5, duration: '13.5s', delay: '2.5s', opacity: 0.8 },
  { left: '14%', size: 9, duration: '11.5s', delay: '1.2s', opacity: 1 },
  { left: '19%', size: 6, duration: '15s', delay: '4s', opacity: 0.85 },
  { left: '25%', size: 8, duration: '10s', delay: '0.6s', opacity: 0.9 },
  { left: '30%', size: 10, duration: '12.5s', delay: '3.2s', opacity: 1 },
  { left: '36%', size: 5, duration: '15.5s', delay: '1.8s', opacity: 0.75 },
  { left: '42%', size: 8, duration: '11s', delay: '4.5s', opacity: 0.9 },
  { left: '48%', size: 6, duration: '14s', delay: '0.3s', opacity: 0.85 },
  { left: '53%', size: 9, duration: '12s', delay: '2.8s', opacity: 0.95 },
  { left: '59%', size: 5, duration: '14.5s', delay: '5.1s', opacity: 0.8 },
  { left: '64%', size: 10, duration: '9.8s', delay: '1.5s', opacity: 1 },
  { left: '70%', size: 6, duration: '13s', delay: '3.7s', opacity: 0.85 },
  { left: '75%', size: 8, duration: '10.8s', delay: '0.9s', opacity: 0.9 },
  { left: '81%', size: 5, duration: '15.5s', delay: '2.1s', opacity: 0.75 },
  { left: '86%', size: 9, duration: '11.5s', delay: '4.2s', opacity: 0.95 },
  { left: '91%', size: 6, duration: '13.5s', delay: '1.1s', opacity: 0.85 },
  { left: '96%', size: 8, duration: '10.5s', delay: '3.4s', opacity: 0.9 },
];

const ISLAMIC_LANTERNS = [
  { left: '4%', size: 40, duration: '6.2s', delay: '0s' },
  { left: '10%', size: 30, duration: '7.4s', delay: '1.2s' },
  { left: '17%', size: 46, duration: '6.8s', delay: '2.4s' },
  { left: '26%', size: 28, duration: '8.1s', delay: '0.6s' },
  { left: '74%', size: 30, duration: '7.7s', delay: '1.8s' },
  { left: '82%', size: 44, duration: '6.4s', delay: '0.3s' },
  { left: '90%', size: 32, duration: '7.9s', delay: '2.7s' },
  { left: '96%', size: 38, duration: '6.9s', delay: '1.1s' },
];

const IMLEK_LANTERNS = [
  { left: '5%', size: 42, duration: '6.6s', delay: '0.4s' },
  { left: '13%', size: 30, duration: '7.8s', delay: '1.6s' },
  { left: '22%', size: 36, duration: '7.1s', delay: '2.8s' },
  { left: '32%', size: 26, duration: '8.4s', delay: '0.9s' },
  { left: '68%', size: 28, duration: '8s', delay: '2s' },
  { left: '78%', size: 38, duration: '6.9s', delay: '0.6s' },
  { left: '87%', size: 30, duration: '7.6s', delay: '2.4s' },
  { left: '95%', size: 42, duration: '6.3s', delay: '1.2s' },
];

const LANTERN_PALETTES = {
  islamic: {
    body: '#059669',
    bodyLight: '#34D399',
    cap: '#D97706',
    accent: '#FBBF24',
    glow: 'rgba(245, 158, 11, 0.34)',
  },
  imlek: {
    body: '#DC2626',
    bodyLight: '#F87171',
    cap: '#B45309',
    accent: '#FBBF24',
    glow: 'rgba(239, 68, 68, 0.32)',
  },
};

const CONFETTI_COLORS = ['#DC2626', '#EF4444', '#F87171', '#FFFFFF', '#FECACA'];

// Posisi deterministik (tanpa Math.random) supaya tidak berubah tiap render.
const CONFETTI = Array.from({ length: 26 }, (_, i) => ({
  left: `${(i * 3.85 + 2) % 100}%`,
  width: 6 + (i % 3) * 2,
  height: 10 + (i % 4) * 3,
  color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
  radius: i % 5 === 0 ? '9999px' : '2px',
  duration: `${8 + (i % 5) * 1.4}s`,
  delay: `${(i % 7) * 0.9}s`,
}));

const NEON_COLORS = ['#06B6D4', '#8B5CF6', '#D946EF', '#3B82F6'];

const NEON_DOTS = Array.from({ length: 12 }, (_, i) => ({
  top: `${8 + ((i * 13) % 82)}%`,
  left: `${(i * 17 + 7) % 92}%`,
  size: 10 + (i % 4) * 5,
  color: NEON_COLORS[i % NEON_COLORS.length],
  duration: `${3.5 + (i % 5) * 0.8}s`,
  delay: `${(i % 6) * 0.5}s`,
}));

const BATS = [
  { top: '14%', left: '6%', size: 42, duration: '7s', delay: '0s' },
  { top: '30%', left: '84%', size: 34, duration: '8.4s', delay: '1.2s' },
  { top: '58%', left: '9%', size: 30, duration: '6.8s', delay: '2.1s' },
  { top: '72%', left: '78%', size: 44, duration: '9s', delay: '0.6s' },
  { top: '44%', left: '46%', size: 24, duration: '7.6s', delay: '2.8s' },
];

const BAUBLES = [
  { left: '4%', size: 34, color: '#DC2626', duration: '5.6s', delay: '0s' },
  { left: '14%', size: 26, color: '#F59E0B', duration: '6.4s', delay: '0.8s' },
  { left: '25%', size: 40, color: '#059669', duration: '6s', delay: '1.7s' },
  { left: '38%', size: 24, color: '#DC2626', duration: '7.2s', delay: '0.4s' },
  { left: '55%', size: 28, color: '#F59E0B', duration: '6.8s', delay: '2.2s' },
  { left: '68%', size: 38, color: '#DC2626', duration: '5.9s', delay: '1.1s' },
  { left: '81%', size: 26, color: '#059669', duration: '6.6s', delay: '2.8s' },
  { left: '93%', size: 34, color: '#F59E0B', duration: '7s', delay: '0.6s' },
];

const BOKEH = Array.from({ length: 10 }, (_, i) => ({
  top: `${10 + ((i * 17) % 72)}%`,
  left: `${(i * 23 + 5) % 92}%`,
  size: 42 + (i % 4) * 20,
  color: i % 2 === 0 ? 'rgba(251, 191, 36, 0.34)' : 'rgba(167, 139, 250, 0.28)',
  duration: `${7 + (i % 4) * 1.6}s`,
  delay: `${(i % 5) * 0.8}s`,
}));

const ISLAMIC_STARS = [
  { top: '16%', left: '34%', size: 14, color: '#F59E0B', duration: '4.2s', delay: '0.3s' },
  { top: '24%', left: '48%', size: 10, color: '#34D399', duration: '5.1s', delay: '1.4s' },
  { top: '36%', left: '62%', size: 16, color: '#FBBF24', duration: '4.7s', delay: '2.2s' },
  { top: '50%', left: '40%', size: 11, color: '#F59E0B', duration: '5.6s', delay: '0.9s' },
  { top: '62%', left: '54%', size: 13, color: '#34D399', duration: '4.4s', delay: '1.8s' },
  { top: '72%', left: '36%', size: 9, color: '#FBBF24', duration: '5.3s', delay: '2.7s' },
  { top: '30%', left: '44%', size: 8, color: '#FDE68A', duration: '4.9s', delay: '3.1s' },
  { top: '58%', left: '64%', size: 12, color: '#F59E0B', duration: '5.8s', delay: '0.5s' },
];

const BUNTING_FLAGS = Array.from({ length: 18 }, (_, i) => ({
  left: `${(i * 5.6) + 1}%`,
  color: i % 2 === 0 ? '#DC2626' : '#FFFFFF',
  duration: `${3.8 + (i % 4) * 0.5}s`,
  delay: `${(i % 5) * 0.25}s`,
}));

const PUMPKINS = [
  { left: '3%', size: 58, duration: '4.8s', delay: '0s' },
  { left: '19%', size: 34, duration: '5.4s', delay: '1.4s' },
  { left: '78%', size: 36, duration: '5.1s', delay: '0.8s' },
  { left: '90%', size: 62, duration: '5.6s', delay: '2s' },
];

// Posisi ikon dekoratif yang melayang di background (dipakai semua tema).
const ICON_LAYOUTS = [
  { top: '8%', left: '5%', size: 38, rotate: -12, opacity: 0.22, duration: '9.5s', delay: '0s' },
  { top: '16%', left: '88%', size: 34, rotate: 10, opacity: 0.2, duration: '11s', delay: '1.2s' },
  { top: '32%', left: '14%', size: 28, rotate: 14, opacity: 0.18, duration: '10.2s', delay: '2.4s' },
  { top: '46%', left: '84%', size: 42, rotate: -8, opacity: 0.2, duration: '12s', delay: '0.6s' },
  { top: '60%', left: '7%', size: 36, rotate: 8, opacity: 0.22, duration: '10.6s', delay: '3s' },
  { top: '72%', left: '90%', size: 30, rotate: -14, opacity: 0.2, duration: '11.4s', delay: '1.8s' },
  { top: '82%', left: '22%', size: 26, rotate: 12, opacity: 0.18, duration: '9.8s', delay: '2.1s' },
  { top: '10%', left: '58%', size: 24, rotate: -6, opacity: 0.16, duration: '10.9s', delay: '3.6s' },
  { top: '86%', left: '64%', size: 38, rotate: 6, opacity: 0.2, duration: '12.2s', delay: '0.9s' },
  { top: '40%', left: '48%', size: 22, rotate: -10, opacity: 0.14, duration: '9.9s', delay: '2.9s' },
];

// Kumpulan ikon latar khas per tema (mirip kembang api di tema Tahun Baru).
const THEME_BACKGROUND_ICONS = {
  default: [
    { Icon: Sparkles, color: '#7C3AED' },
    { Icon: Star, color: '#8B5CF6' },
    { Icon: Gem, color: '#A855F7' },
    { Icon: Heart, color: '#EC4899' },
  ],
  christmas: [
    { Icon: TreePine, color: '#059669' },
    { Icon: Gift, color: '#DC2626' },
    { Icon: CandyCane, color: '#E11D48' },
    { Icon: Bell, color: '#D97706' },
    { Icon: Snowflake, color: '#0284C7' },
    { Icon: Star, color: '#F59E0B' },
  ],
  newyear: [
    { Icon: PartyPopper, color: '#F59E0B' },
    { Icon: Sparkles, color: '#8B5CF6' },
    { Icon: Gift, color: '#EC4899' },
    { Icon: Star, color: '#6366F1' },
    { Icon: CalendarDays, color: '#FBBF24' },
  ],
  islamic: [
    { Icon: MoonStar, color: '#059669' },
    { Icon: Star, color: '#D97706' },
    { Icon: CloudMoon, color: '#0D9488' },
    { Icon: Sparkles, color: '#F59E0B' },
  ],
  nationalist: [
    { Icon: Flag, color: '#DC2626' },
    { Icon: Award, color: '#E11D48' },
    { Icon: Star, color: '#D97706' },
    { Icon: Shield, color: '#B91C1C' },
  ],
  imlek: [
    { Icon: Lamp, color: '#DC2626' },
    { Icon: Coins, color: '#D97706' },
    { Icon: Gift, color: '#EA580C' },
    { Icon: Sparkles, color: '#F59E0B' },
  ],
  cyber: [
    { Icon: Cpu, color: '#06B6D4' },
    { Icon: CircuitBoard, color: '#3B82F6' },
    { Icon: Binary, color: '#D946EF' },
    { Icon: Zap, color: '#8B5CF6' },
    { Icon: Terminal, color: '#0EA5E9' },
  ],
  halloween: [
    { Icon: Ghost, color: '#7C3AED' },
    { Icon: Skull, color: '#9333EA' },
    { Icon: Bug, color: '#EA580C' },
    { Icon: CloudMoon, color: '#F97316' },
    { Icon: Flame, color: '#EA580C' },
  ],
};

const LanternShape = ({ palette }) => (
  <svg viewBox="0 0 48 96" className="w-full h-auto overflow-visible" aria-hidden="true">
    <line x1="24" y1="0" x2="24" y2="16" stroke={palette.cap} strokeWidth="1.5" />
    <rect x="17" y="16" width="14" height="5" rx="2" fill={palette.cap} />
    <path
      d="M12 24C12 21 17 21 24 21C31 21 36 21 36 24L38 46C38 54 32 60 24 60C16 60 10 54 10 46L12 24Z"
      fill={palette.body}
      stroke={palette.accent}
      strokeWidth="1.6"
    />
    <path d="M24 21V60" stroke={palette.bodyLight} strokeWidth="1.2" opacity="0.55" />
    <rect x="18" y="60" width="12" height="4" rx="2" fill={palette.cap} />
    <line x1="24" y1="64" x2="24" y2="72" stroke={palette.accent} strokeWidth="1.2" />
    <path d="M21 72H27L25 82H23L21 72Z" fill={palette.accent} />
  </svg>
);

const BatShape = () => (
  <svg viewBox="0 0 64 32" className="w-full h-auto overflow-visible" aria-hidden="true">
    <path
      d="M32 9C30 4 25 2 20 2C22 5 21 8 19 10C15 6 10 5 4 7C8 9 9 13 8 16C14 16 19 14 23 11C23 17 27 21 32 23C37 21 41 17 41 11C45 14 50 16 56 16C55 13 56 9 60 7C54 5 49 6 45 10C43 8 42 5 44 2C39 2 34 4 32 9Z"
      fill="#312E81"
    />
  </svg>
);

const BaubleShape = ({ color }) => (
  <svg viewBox="0 0 40 92" className="w-full h-auto overflow-visible" aria-hidden="true">
    <line x1="20" y1="0" x2="20" y2="26" stroke="#B45309" strokeWidth="1.6" opacity="0.65" />
    <rect x="15" y="24" width="10" height="7" rx="2.5" fill="#D97706" />
    <circle cx="20" cy="53" r="17" fill={color} />
    <ellipse cx="14" cy="46" rx="4.5" ry="7" fill="#FFFFFF" opacity="0.28" />
    <circle cx="20" cy="40" r="3" fill="#FDE68A" opacity="0.55" />
  </svg>
);

const StarShape = ({ color }) => (
  <svg viewBox="0 0 24 24" className="w-full h-auto overflow-visible" aria-hidden="true">
    <path d="M12 0L14.8 9.2L24 12L14.8 14.8L12 24L9.2 14.8L0 12L9.2 9.2Z" fill={color} />
  </svg>
);

const PumpkinShape = () => (
  <svg viewBox="0 0 64 64" className="w-full h-auto overflow-visible" aria-hidden="true">
    <path d="M30 12C30 8 32 5 36 4" stroke="#15803D" strokeWidth="4" strokeLinecap="round" fill="none" />
    <ellipse cx="32" cy="38" rx="24" ry="20" fill="#F97316" />
    <ellipse cx="22" cy="38" rx="10" ry="18" fill="#FB923C" opacity="0.65" />
    <ellipse cx="42" cy="38" rx="10" ry="18" fill="#EA580C" opacity="0.45" />
    <path d="M21 34L28 39L21 39Z" fill="#4C1D95" />
    <path d="M43 34L36 39L43 39Z" fill="#4C1D95" />
    <path d="M20 46C25 51 39 51 44 46L40 45L37 48L32 45L27 48L24 45Z" fill="#4C1D95" />
  </svg>
);

const LanternLayer = ({ items, palette }) => (
  <>
    {items.map((item, idx) => (
      <div
        key={`lantern-${idx}`}
        className="nox-lantern"
        style={{
          left: item.left,
          width: `${item.size}px`,
          animationDuration: item.duration,
          animationDelay: item.delay,
          filter: `drop-shadow(0 0 8px ${palette.glow})`,
        }}
      >
        <LanternShape palette={palette} />
      </div>
    ))}
  </>
);

/**
 * AnimatedBackground — Latar dekoratif sesuai preset tema aktif.
 * Background & efek berasal dari ThemeContext (preset dipilih admin).
 */
const AnimatedBackground = () => {
  const { theme } = useTheme();
  const { background, effects } = theme;
  const has = (name) => effects.includes(name);
  const backgroundIcons = THEME_BACKGROUND_ICONS[theme.id] || [];

  return (
    <div
      className="fixed inset-0 w-full h-full pointer-events-none overflow-hidden z-[-10]"
      style={background}
    >
      {backgroundIcons.length > 0 && ICON_LAYOUTS.map((slot, idx) => {
        const { Icon, color } = backgroundIcons[idx % backgroundIcons.length];
        return (
          <span
            key={`bg-icon-${theme.id}-${idx}`}
            className="nox-bg-icon"
            style={{
              top: slot.top,
              left: slot.left,
              color,
              opacity: slot.opacity,
              '--nox-icon-rot': `${slot.rotate}deg`,
              animationDuration: slot.duration,
              animationDelay: slot.delay,
            }}
          >
            <Icon size={slot.size} strokeWidth={1.6} aria-hidden="true" />
          </span>
        );
      })}
      {has('snow') && SNOWFLAKES.map((flake, idx) => (
        <span
          key={`snow-${idx}`}
          className="nox-snowflake"
          style={{
            left: flake.left,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            opacity: flake.opacity,
            animationDuration: flake.duration,
            animationDelay: flake.delay,
          }}
        />
      ))}

      {has('fireworks') && FIREWORKS.map((fw, idx) => (
        <div
          key={`fw-${idx}`}
          className="nox-firework -translate-x-1/2 -translate-y-1/2"
          style={{
            top: fw.top,
            left: fw.left,
            width: `${fw.size}px`,
            height: `${fw.size}px`,
            animationDuration: fw.duration,
            animationDelay: fw.delay,
          }}
        >
          <svg viewBox="0 0 120 120" className="w-full h-full overflow-visible" aria-hidden="true">
            <circle cx="60" cy="60" r="8" fill={fw.secondary} opacity="0.35" />
            <circle cx="60" cy="60" r="3.5" fill="#FFFFFF" opacity="0.9" />

            {OUTER_RAYS.map((deg) => (
              <g key={`o-${deg}`} transform={`rotate(${deg} 60 60)`}>
                <line
                  x1="60"
                  y1="42"
                  x2="60"
                  y2="16"
                  stroke={fw.color}
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  opacity="0.85"
                />
                <circle cx="60" cy="11" r="2.6" fill={fw.color} />
              </g>
            ))}

            {INNER_RAYS.map((deg) => (
              <g key={`i-${deg}`} transform={`rotate(${deg} 60 60)`}>
                <line
                  x1="60"
                  y1="48"
                  x2="60"
                  y2="30"
                  stroke={fw.secondary}
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  opacity="0.8"
                />
                <circle cx="60" cy="26" r="2" fill={fw.secondary} />
              </g>
            ))}
          </svg>
        </div>
      ))}

      {has('sparkles') && NEW_YEAR_SPARKLES.map((sp, idx) => (
        <span
          key={`sp-${idx}`}
          className="nox-sparkle"
          style={{
            left: sp.left,
            width: `${sp.size}px`,
            height: `${sp.size}px`,
            backgroundColor: sp.color,
            boxShadow: `0 0 6px ${sp.color}`,
            animationDuration: sp.duration,
            animationDelay: sp.delay,
          }}
        />
      ))}

      {has('goldSparkles') && GOLD_SPARKLES.map((sp, idx) => (
        <span
          key={`gsp-${idx}`}
          className="nox-sparkle"
          style={{
            left: sp.left,
            width: `${sp.size}px`,
            height: `${sp.size}px`,
            backgroundColor: sp.color,
            boxShadow: `0 0 6px ${sp.color}`,
            animationDuration: sp.duration,
            animationDelay: sp.delay,
          }}
        />
      ))}

      {has('lanterns') && (
        <LanternLayer items={ISLAMIC_LANTERNS} palette={LANTERN_PALETTES.islamic} />
      )}

      {has('lampions') && (
        <LanternLayer items={IMLEK_LANTERNS} palette={LANTERN_PALETTES.imlek} />
      )}

      {has('confetti') && CONFETTI.map((piece, idx) => (
        <span
          key={`cf-${idx}`}
          className="nox-confetti"
          style={{
            left: piece.left,
            width: `${piece.width}px`,
            height: `${piece.height}px`,
            backgroundColor: piece.color,
            borderRadius: piece.radius,
            animationDuration: piece.duration,
            animationDelay: piece.delay,
          }}
        />
      ))}

      {has('neon') && NEON_DOTS.map((dot, idx) => (
        <span
          key={`neon-${idx}`}
          className="nox-neon-dot"
          style={{
            top: dot.top,
            left: dot.left,
            width: `${dot.size}px`,
            height: `${dot.size}px`,
            backgroundColor: dot.color,
            boxShadow: `0 0 18px ${dot.color}`,
            animationDuration: dot.duration,
            animationDelay: dot.delay,
          }}
        />
      ))}

      {has('bats') && BATS.map((bat, idx) => (
        <div
          key={`bat-${idx}`}
          className="nox-bat"
          style={{
            top: bat.top,
            left: bat.left,
            width: `${bat.size}px`,
            animationDuration: bat.duration,
            animationDelay: bat.delay,
          }}
        >
          <BatShape />
        </div>
      ))}

      {has('baubles') && BAUBLES.map((bauble, idx) => (
        <div
          key={`bauble-${idx}`}
          className="nox-bauble"
          style={{
            left: bauble.left,
            width: `${bauble.size}px`,
            animationDuration: bauble.duration,
            animationDelay: bauble.delay,
            filter: `drop-shadow(0 0 7px ${bauble.color}66)`,
          }}
        >
          <BaubleShape color={bauble.color} />
        </div>
      ))}

      {has('bokeh') && BOKEH.map((dot, idx) => (
        <span
          key={`bokeh-${idx}`}
          className="nox-bokeh"
          style={{
            top: dot.top,
            left: dot.left,
            width: `${dot.size}px`,
            height: `${dot.size}px`,
            background: `radial-gradient(circle, ${dot.color} 0%, transparent 70%)`,
            animationDuration: dot.duration,
            animationDelay: dot.delay,
          }}
        />
      ))}

      {has('stars') && ISLAMIC_STARS.map((star, idx) => (
        <span
          key={`star-${idx}`}
          className="nox-star"
          style={{
            top: star.top,
            left: star.left,
            width: `${star.size}px`,
            height: `${star.size}px`,
            animationDuration: star.duration,
            animationDelay: star.delay,
            filter: `drop-shadow(0 0 5px ${star.color})`,
          }}
        >
          <StarShape color={star.color} />
        </span>
      ))}

      {has('bunting') && (
        <div className="nox-bunting">
          {BUNTING_FLAGS.map((flag, idx) => (
            <span
              key={`bunting-${idx}`}
              className="nox-bunting-flag"
              style={{
                left: flag.left,
                backgroundColor: flag.color,
                animationDuration: flag.duration,
                animationDelay: flag.delay,
              }}
            />
          ))}
        </div>
      )}

      {has('scanlines') && <div className="nox-cyber-scan" />}

      {has('pumpkins') && PUMPKINS.map((pumpkin, idx) => (
        <div
          key={`pumpkin-${idx}`}
          className="nox-pumpkin"
          style={{
            left: pumpkin.left,
            width: `${pumpkin.size}px`,
            animationDuration: pumpkin.duration,
            animationDelay: pumpkin.delay,
          }}
        >
          <PumpkinShape />
        </div>
      ))}
    </div>
  );
};

export default AnimatedBackground;

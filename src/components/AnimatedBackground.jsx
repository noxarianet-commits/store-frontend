import React from 'react';
import { IS_CHRISTMAS, IS_NEW_YEAR } from '../utils/themeConfig';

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

/**
 * AnimatedBackground — Ultra-lightweight background with soft pastel glows.
 * Saat IS_CHRISTMAS aktif, menampilkan nuansa Winter Ice Blue + efek salju CSS ringan.
 */
const AnimatedBackground = () => {
  if (IS_CHRISTMAS) {
    return (
      <div
        className="fixed inset-0 w-full h-full pointer-events-none overflow-hidden z-[-10] bg-[#EFF6FF]"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(37, 99, 235, 0.045) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(37, 99, 235, 0.045) 1px, transparent 1px),
            radial-gradient(rgba(59, 130, 246, 0.06) 1.2px, transparent 1.2px),
            radial-gradient(circle at 12% 12%, rgba(254, 226, 226, 0.45) 0%, transparent 42%),
            radial-gradient(circle at 88% 85%, rgba(209, 250, 229, 0.45) 0%, transparent 46%),
            radial-gradient(circle at 55% 30%, rgba(186, 230, 253, 0.45) 0%, transparent 45%),
            linear-gradient(180deg, #E0F2FE 0%, #EFF6FF 48%, #F8FAFC 100%)
          `,
          backgroundSize: '45px 45px, 45px 45px, 24px 24px, 100% 100%, 100% 100%, 100% 100%, 100% 100%',
        }}
      >
        {SNOWFLAKES.map((flake, idx) => (
          <span
            key={idx}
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
      </div>
    );
  }

  if (IS_NEW_YEAR) {
    return (
      <div
        className="fixed inset-0 w-full h-full pointer-events-none overflow-hidden z-[-10] bg-[#FAF9FF]"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(124, 58, 237, 0.035) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(124, 58, 237, 0.035) 1px, transparent 1px),
            radial-gradient(rgba(245, 158, 11, 0.07) 1.2px, transparent 1.2px),
            radial-gradient(circle at 12% 14%, rgba(254, 243, 199, 0.65) 0%, transparent 42%),
            radial-gradient(circle at 88% 82%, rgba(233, 213, 255, 0.7) 0%, transparent 48%),
            radial-gradient(circle at 52% 28%, rgba(253, 230, 138, 0.35) 0%, transparent 40%)
          `,
          backgroundSize: '45px 45px, 45px 45px, 24px 24px, 100% 100%, 100% 100%, 100% 100%',
        }}
      >
        {/* Kembang Api SVG+CSS Ringan (Diam saat Scroll) */}
        {FIREWORKS.map((fw, idx) => (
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
              {/* Cahaya inti letusan */}
              <circle cx="60" cy="60" r="8" fill={fw.secondary} opacity="0.35" />
              <circle cx="60" cy="60" r="3.5" fill="#FFFFFF" opacity="0.9" />

              {/* Sinar luar + titik percikan utama */}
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

              {/* Cincin percikan dalam warna sekunder */}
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

        {/* Kilau Emas & Ungu Tahun Baru */}
        {NEW_YEAR_SPARKLES.map((sp, idx) => (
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
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 w-full h-full pointer-events-none overflow-hidden z-[-10] bg-[#FAF9FF]"
      style={{
        backgroundImage: `
          linear-gradient(to right, rgba(0, 0, 0, 0.03) 1px, transparent 1px),
          linear-gradient(to bottom, rgba(0, 0, 0, 0.03) 1px, transparent 1px),
          radial-gradient(rgba(124, 58, 237, 0.05) 1.2px, transparent 1.2px),
          radial-gradient(circle at 10% 10%, rgba(234, 226, 252, 0.7) 0%, transparent 45%),
          radial-gradient(circle at 90% 90%, rgba(229, 219, 255, 0.7) 0%, transparent 50%),
          radial-gradient(circle at 65% 40%, rgba(245, 230, 255, 0.6) 0%, transparent 35%)
        `,
        backgroundSize: '45px 45px, 45px 45px, 24px 24px, 100% 100%, 100% 100%, 100% 100%',
      }}
    />
  );
};

export default AnimatedBackground;

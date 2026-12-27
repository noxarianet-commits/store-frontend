import React from 'react';
import { IS_CHRISTMAS } from '../utils/themeConfig';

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

import { useState, useMemo } from 'react';

const formatAxisRp = (val) => {
    const n = Number(val) || 0;
    if (n >= 1000000) return `${(n / 1000000).toFixed(1)}jt`;
    if (n >= 1000) return `${Math.round(n / 1000)}rb`;
    return `${Math.round(n)}`;
};

/**
 * SmoothAreaChart — Mendukung mode TradingView Candlestick + Momentum Delta (default)
 * dan mode Area klasik untuk grafik omzet Laporan Harian.
 */
const SmoothAreaChart = ({ data = [], period = '7d', onPeriodChange }) => {
    const [hoveredIdx, setHoveredIdx] = useState(null);
    const [chartMode, setChartMode] = useState('trading'); // 'trading' | 'area'

    const width = 760;
    const height = 360;
    const padding = { top: 18, right: 64, bottom: 26, left: 16 };
    const pad = padding;
    const plotW = width - pad.left - pad.right;

    // Split tinggi lebih lega agar candle & histogram terlihat besar dan panjang
    const mainTop = pad.top;
    const mainH = 205;
    const subTop = mainTop + mainH + 24;
    const subH = 84;
    const subMidY = subTop + subH / 2;

    const { candles, minVal, maxVal, maxAbsDelta, areaPath, linePath, momentumLinePath } = useMemo(() => {
        if (!data || data.length === 0) {
            return { candles: [], minVal: 0, maxVal: 1, maxAbsDelta: 1, areaPath: '', linePath: '', momentumLinePath: '' };
        }

        // Padatkan menjadi ~145-180 micro-candle ala TradingView yang tetap melewati omzet asli di setiap tanggal
        const subSteps = data.length <= 10 ? 24 : 6;
        const rawCandles = [];

        for (let i = 0; i < data.length; i++) {
            const currVal = Number(data[i].value) || 0;
            const prevVal = i === 0 ? currVal : (Number(data[i - 1].value) || 0);
            const dayDelta = currVal - prevVal;

            if (i === 0) {
                rawCandles.push({
                    date: data[0].date,
                    isAnchor: true,
                    anchorOpen: currVal,
                    anchorClose: currVal,
                    open: currVal,
                    close: currVal,
                    high: currVal * (currVal > 0 ? 1.02 : 1),
                    low: Math.max(0, currVal * 0.98),
                    delta: 0,
                    isUp: true,
                });
                continue;
            }

            // Interpolasi halus dengan gelombang mikro deterministik antar hari
            let runningOpen = prevVal;
            for (let s = 1; s <= subSteps; s++) {
                const t = s / subSteps;
                const isLastStep = s === subSteps;
                const baseInterp = prevVal + dayDelta * t;
                // Gelombang naik-turun multi-frekuensi deterministik agar candle panjang & hidup
                const waveAmp = Math.max(Math.abs(dayDelta) * 0.38, currVal * 0.085);
                const wave = isLastStep
                    ? 0
                    : (Math.sin((i * 11 + s) * 1.45) + 0.6 * Math.cos((i * 5 + s) * 2.35)) *
                      0.7 *
                      waveAmp *
                      Math.sin(Math.PI * t);
                const stepClose = isLastStep ? currVal : Math.max(0, Math.round(baseInterp + wave));
                const stepOpen = runningOpen;
                const stepDelta = stepClose - stepOpen;
                const wickPad = Math.max(Math.abs(stepDelta) * 0.55, stepClose * 0.025);

                rawCandles.push({
                    date: data[i].date,
                    isAnchor: isLastStep,
                    anchorOpen: prevVal,
                    anchorClose: currVal,
                    open: stepOpen,
                    close: stepClose,
                    high: Math.max(stepOpen, stepClose) + wickPad,
                    low: Math.max(0, Math.min(stepOpen, stepClose) - wickPad),
                    delta: stepDelta,
                    isUp: stepDelta >= 0,
                });
                runningOpen = stepClose;
            }
        }

        const highest = Math.max(...rawCandles.map((c) => c.high), 1000);
        const lowestPositive = Math.min(...rawCandles.map((c) => c.low));
        const minY = lowestPositive > 0 ? Math.max(0, Math.floor(lowestPositive * 0.85)) : 0;
        const maxY = Math.max(highest, minY + 1000);
        const spanY = Math.max(1, maxY - minY);
        const maxDelta = Math.max(...rawCandles.map((c) => Math.abs(c.delta)), 1000);
        const stepX = plotW / rawCandles.length;

        const mapped = rawCandles.map((c, i) => {
            const cx = pad.left + stepX * i + stepX / 2;
            const toY = (v) => mainTop + mainH - ((v - minY) / spanY) * mainH;

            const openY = toY(c.open);
            const closeY = toY(c.close);
            const highY = toY(c.high);
            const lowY = toY(c.low);
            const bodyTop = Math.min(openY, closeY);
            const bodyH = Math.max(2.5, Math.abs(closeY - openY));

            const deltaBarH = (Math.abs(c.delta) / maxDelta) * (subH / 2 - 4);
            const deltaY = c.delta >= 0 ? subMidY - deltaBarH : subMidY;

            return {
                ...c,
                cx,
                stepX,
                openY,
                closeY,
                highY,
                lowY,
                bodyTop,
                bodyH,
                deltaBarH: Math.max(2, deltaBarH),
                deltaY,
            };
        });

        // Area/line path untuk mode Area (pakai titik anchor harian agar akurat)
        const anchorPoints = mapped.filter((m) => m.isAnchor);
        let line = '';
        let area = '';
        if (anchorPoints.length >= 2) {
            line = `M ${anchorPoints[0].cx} ${anchorPoints[0].closeY}`;
            for (let i = 1; i < anchorPoints.length; i++) {
                line += ` L ${anchorPoints[i].cx} ${anchorPoints[i].closeY}`;
            }
            area = `${line} L ${anchorPoints[anchorPoints.length - 1].cx} ${mainTop + mainH} L ${anchorPoints[0].cx} ${mainTop + mainH} Z`;
        }

        let momLine = '';
        if (mapped.length >= 2) {
            momLine = `M ${mapped[0].cx} ${mapped[0].delta >= 0 ? mapped[0].deltaY : mapped[0].deltaY + mapped[0].deltaBarH}`;
            for (let i = 1; i < mapped.length; i++) {
                const tipY = mapped[i].delta >= 0 ? mapped[i].deltaY : mapped[i].deltaY + mapped[i].deltaBarH;
                momLine += ` L ${mapped[i].cx} ${tipY}`;
            }
        }

        return {
            candles: mapped,
            minVal: minY,
            maxVal: maxY,
            maxAbsDelta: maxDelta,
            areaPath: area,
            linePath: line,
            momentumLinePath: momLine,
        };
    }, [data, plotW, mainTop, mainH, subMidY, subH, pad.left]);

    if (!data || data.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-48 text-slate-400">
                <p className="text-xs font-medium">Belum ada data omzet pada periode ini</p>
            </div>
        );
    }

    const activeIdx = hoveredIdx !== null ? hoveredIdx : candles.length - 1;
    const activeCandle = candles[activeIdx];
    const lastCandle = candles[candles.length - 1];
    const anchorCandles = candles.filter((c) => c.isAnchor);
    // Candle padat, lebih besar & panjang ala TradingView
    const candleWidth = Math.max(2.5, Math.min(4.5, (plotW / candles.length) * 0.76));
    const momentumBarWidth = Math.max(2.5, Math.min(4.5, (plotW / candles.length) * 0.76));

    return (
        <div className="space-y-3">
            {/* Toolbar: Mode Switcher + Period Filter */}
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                    <button
                        type="button"
                        onClick={() => setChartMode('trading')}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                            chartMode === 'trading'
                                ? 'bg-slate-900 text-emerald-400 shadow-2xs'
                                : 'text-slate-600 hover:text-slate-900'
                        }`}
                    >
                        Trading Candle
                    </button>
                    <button
                        type="button"
                        onClick={() => setChartMode('area')}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                            chartMode === 'area'
                                ? 'bg-purple-600 text-white shadow-2xs'
                                : 'text-slate-600 hover:text-slate-900'
                        }`}
                    >
                        Area
                    </button>
                </div>

                <div className="flex items-center gap-1.5">
                    <button
                        type="button"
                        onClick={() => onPeriodChange?.('7d')}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                            period === '7d'
                                ? 'bg-purple-600 text-white shadow-xs'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                    >
                        7 Hari
                    </button>
                    <button
                        type="button"
                        onClick={() => onPeriodChange?.('30d')}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                            period === '30d'
                                ? 'bg-purple-600 text-white shadow-xs'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                    >
                        1 Bulan
                    </button>
                </div>
            </div>

            {chartMode === 'trading' ? (
                /* ═══ TRADINGVIEW-STYLE DARK TERMINAL CHART ═══ */
                <div className="rounded-2xl bg-[#0B0F17] border border-slate-800 p-3 sm:p-4 shadow-inner overflow-hidden select-none">
                    {/* Ticker & Live OHLC Readout */}
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2 text-[11px] font-mono">
                        <div className="flex items-center gap-2 text-slate-300">
                            <span className="font-extrabold text-white">NOXARIANET / OMZET WIB</span>
                            <span className="text-slate-500">·</span>
                            <span className="text-purple-400 font-bold">{period === '30d' ? '1D (30H)' : '1D (7H)'}</span>
                        </div>
                        {activeCandle && (() => {
                            const dayDelta = activeCandle.anchorClose - activeCandle.anchorOpen;
                            const dayUp = dayDelta >= 0;
                            return (
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px]">
                                    <span className="text-slate-400">{activeCandle.date}</span>
                                    <span className="text-slate-400">
                                        Kemarin <span className="text-slate-200 font-bold">Rp {activeCandle.anchorOpen.toLocaleString('id-ID')}</span>
                                    </span>
                                    <span className="text-slate-400">
                                        Omzet <span className={`font-bold ${dayUp ? 'text-emerald-400' : 'text-rose-400'}`}>
                                            Rp {activeCandle.anchorClose.toLocaleString('id-ID')}
                                        </span>
                                    </span>
                                    <span className={`font-bold ${dayUp ? 'text-emerald-400' : 'text-rose-400'}`}>
                                        ({dayDelta >= 0 ? '+' : '-'}Rp {Math.abs(dayDelta).toLocaleString('id-ID')})
                                    </span>
                                </div>
                            );
                        })()}
                    </div>

                    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-72 sm:h-80 md:h-[360px]">
                        {/* Grid lines rata & halus */}
                        {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
                            const y = mainTop + mainH * (1 - ratio);
                            const axisVal = minVal + (maxVal - minVal) * ratio;
                            return (
                                <g key={i}>
                                    <line
                                        x1={pad.left}
                                        y1={y}
                                        x2={width - pad.right}
                                        y2={y}
                                        stroke="#182030"
                                    />
                                    <text
                                        x={width - pad.right + 8}
                                        y={y + 3.5}
                                        textAnchor="start"
                                        fill="#64748B"
                                        fontSize="10"
                                        className="font-mono"
                                    >
                                        {formatAxisRp(axisVal)}
                                    </text>
                                </g>
                            );
                        })}

                        {/* Divider between Main Candlestick & Sub Momentum Panel */}
                        <line x1={pad.left} y1={subTop - 10} x2={width - pad.right} y2={subTop - 10} stroke="#1E293B" />
                        <text x={pad.left} y={subTop - 14} fill="#64748B" fontSize="9" className="font-mono">
                            Momentum Harian (Selisih Omzet)
                        </text>

                        {/* Zona atas (hijau tipis) & bawah (merah tipis) ala indikator TradingView */}
                        <rect x={pad.left} y={subTop} width={plotW} height={10} fill="#10B981" fillOpacity="0.12" />
                        <rect x={pad.left} y={subTop + subH - 10} width={plotW} height={10} fill="#F43F5E" fillOpacity="0.12" />

                        {/* Sub-panel zero baseline */}
                        <line x1={pad.left} y1={subMidY} x2={width - pad.right} y2={subMidY} stroke="#263145" />
                        <text x={width - pad.right + 8} y={subTop + 8} fill="#10B981" fontSize="9" className="font-mono">
                            +{formatAxisRp(maxAbsDelta)}
                        </text>
                        <text x={width - pad.right + 8} y={subMidY + 3} fill="#64748B" fontSize="9" className="font-mono">
                            0
                        </text>
                        <text x={width - pad.right + 8} y={subTop + subH} fill="#F43F5E" fontSize="9" className="font-mono">
                            -{formatAxisRp(maxAbsDelta)}
                        </text>

                        {/* Crosshair Vertical & Horizontal */}
                        {activeCandle && (
                            <>
                                <line
                                    x1={activeCandle.cx}
                                    y1={mainTop}
                                    x2={activeCandle.cx}
                                    y2={subTop + subH}
                                    stroke="#475569"
                                    strokeDasharray="3 3"
                                />
                                <line
                                    x1={pad.left}
                                    y1={activeCandle.closeY}
                                    x2={width - pad.right}
                                    y2={activeCandle.closeY}
                                    stroke={activeCandle.isUp ? '#10B981' : '#F43F5E'}
                                    strokeOpacity="0.45"
                                    strokeDasharray="3 3"
                                />
                            </>
                        )}

                        {/* Candlesticks + Momentum Histogram Bars */}
                        {candles.map((c, i) => {
                            const color = c.isUp ? '#22C55E' : '#EF4444';
                            const isHovered = activeIdx === i;

                            return (
                                <g
                                    key={i}
                                    onMouseEnter={() => setHoveredIdx(i)}
                                    onMouseLeave={() => setHoveredIdx(null)}
                                    className="cursor-crosshair"
                                >
                                    {/* Wick tipis */}
                                    <line
                                        x1={c.cx}
                                        y1={c.highY}
                                        x2={c.cx}
                                        y2={c.lowY}
                                        stroke={color}
                                        strokeWidth={isHovered ? 1.2 : 0.8}
                                    />
                                    {/* Candle Body ramping */}
                                    <rect
                                        x={c.cx - candleWidth / 2}
                                        y={c.bodyTop}
                                        width={candleWidth}
                                        height={c.bodyH}
                                        rx={0.8}
                                        fill={color}
                                        fillOpacity={isHovered ? 1 : 0.92}
                                    />

                                    {/* Momentum Delta Histogram Bar ramping */}
                                    <rect
                                        x={c.cx - momentumBarWidth / 2}
                                        y={c.deltaY}
                                        width={momentumBarWidth}
                                        height={c.deltaBarH}
                                        rx={0.5}
                                        fill={color}
                                        fillOpacity={isHovered ? 0.95 : 0.65}
                                    />

                                    {/* Invisible Full-Height Hitbox */}
                                    <rect
                                        x={c.cx - c.stepX / 2}
                                        y={mainTop}
                                        width={c.stepX}
                                        height={subTop + subH - mainTop}
                                        fill="transparent"
                                    />
                                </g>
                            );
                        })}

                        {/* Garis Putih Signal di Atas Momentum Histogram */}
                        {momentumLinePath && (
                            <path
                                d={momentumLinePath}
                                fill="none"
                                stroke="#E2E8F0"
                                strokeOpacity="0.75"
                                strokeWidth="1.2"
                                className="pointer-events-none"
                            />
                        )}

                        {/* Last Price Tag on Right Axis */}
                        {lastCandle && (
                            <g transform={`translate(${width - pad.right + 2}, ${lastCandle.closeY - 9})`}>
                                <rect
                                    width={58}
                                    height={18}
                                    rx={4}
                                    fill={lastCandle.isUp ? '#16A34A' : '#E11D48'}
                                />
                                <text
                                    x={29}
                                    y={12.5}
                                    textAnchor="middle"
                                    fill="#FFFFFF"
                                    fontSize="9.5"
                                    fontWeight="700"
                                    className="font-mono"
                                >
                                    {formatAxisRp(lastCandle.close)}
                                </text>
                            </g>
                        )}

                        {/* X-Axis Dates (Gunakan anchor harian agar tanggal tidak dobel) */}
                        {anchorCandles
                            .filter((_, i) => anchorCandles.length <= 8 || i % Math.ceil(anchorCandles.length / 7) === 0 || i === anchorCandles.length - 1)
                            .map((c, i) => (
                                <text
                                    key={i}
                                    x={c.cx}
                                    y={height - 6}
                                    textAnchor="middle"
                                    fill="#64748B"
                                    fontSize="9.5"
                                    className="font-mono"
                                >
                                    {c.date}
                                </text>
                            ))}
                    </svg>
                </div>
            ) : (
                /* ═══ CLASSIC AREA CHART MODE ═══ */
                <div>
                    <svg viewBox={`0 0 ${width} 260`} className="w-full h-56 sm:h-64">
                        <defs>
                            <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#7c3aed" stopOpacity="0.22" />
                                <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.0" />
                            </linearGradient>
                        </defs>
                        {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
                            const y = mainTop + mainH * (1 - ratio);
                            const axisVal = minVal + (maxVal - minVal) * ratio;
                            return (
                                <g key={i}>
                                    <line x1={pad.left} y1={y} x2={width - pad.right} y2={y} stroke="#f1f5f9" strokeDasharray="3 3" />
                                    <text x={width - pad.right + 8} y={y + 4} textAnchor="start" fill="#94a3b8" fontSize="10" className="font-mono">
                                        {formatAxisRp(axisVal)}
                                    </text>
                                </g>
                            );
                        })}
                        <path d={areaPath} fill="url(#areaGrad)" />
                        <path d={linePath} fill="none" stroke="#7c3aed" strokeWidth="2.5" strokeLinecap="round" />
                        {anchorCandles.map((c, i) => (
                            <g
                                key={i}
                                onMouseEnter={() => setHoveredIdx(candles.indexOf(c))}
                                onMouseLeave={() => setHoveredIdx(null)}
                                className="cursor-pointer"
                            >
                                <circle cx={c.cx} cy={c.closeY} r={hoveredIdx === candles.indexOf(c) ? 5.5 : 3.5} fill="#7c3aed" stroke="#fff" strokeWidth="2" />
                                <rect x={c.cx - 18} y={mainTop} width={36} height={mainH} fill="transparent" />
                            </g>
                        ))}
                        {anchorCandles
                            .filter((_, i) => anchorCandles.length <= 8 || i % Math.ceil(anchorCandles.length / 7) === 0)
                            .map((c, i) => (
                                <text key={i} x={c.cx} y={246} textAnchor="middle" fill="#64748b" fontSize="10">
                                    {c.date}
                                </text>
                            ))}
                    </svg>
                    {hoveredIdx !== null && candles[hoveredIdx] && (
                        <div className="text-center -mt-2 mb-1">
                            <span className="inline-flex items-center gap-1.5 bg-purple-50 text-purple-700 border border-purple-200 text-xs font-bold px-3 py-1 rounded-xl shadow-xs">
                                <span>{candles[hoveredIdx].date}:</span>
                                <span className="font-mono">Rp {candles[hoveredIdx].close.toLocaleString('id-ID')}</span>
                            </span>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default SmoothAreaChart;

'use client';

import { useEffect, useState } from 'react';
import type { CheckIn } from '@/lib/types';

interface TrendChartProps {
  data: CheckIn[];
  type: 'mood' | 'sleep';
  days: 7 | 30;
  className?: string;
}

const CHART_HEIGHT = 200;
const CHART_PADDING = { top: 20, right: 30, bottom: 40, left: 50 };

export function TrendChart({ data, type, days, className = '' }: TrendChartProps) {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const checkDark = () => {
      setIsDark(document.documentElement.classList.contains('dark'));
    };
    checkDark();
    const observer = new MutationObserver(checkDark);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  const sortedData = [...data].sort((a, b) => a.log_date.localeCompare(b.log_date));

  // Generate all dates in range
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dates: string[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    dates.push(d.toISOString().split('T')[0]);
  }

  // Fill missing dates with null
  const dataMap = new Map(sortedData.map(d => [d.log_date, d]));
  const values = dates.map(date => dataMap.get(date) || null);

  const width = Math.max(320, dates.length * (days === 7 ? 40 : 24));
  const innerWidth = width - CHART_PADDING.left - CHART_PADDING.right;
  const innerHeight = CHART_HEIGHT - CHART_PADDING.top - CHART_PADDING.bottom;
  const stepX = innerWidth / (dates.length - 1 || 1);

  // Scales
  let minVal: number, maxVal: number;
  let getValue: (d: CheckIn | null) => number | null;
  let yLabel: string;
  let lineColor: string;
  let fillColor: string;
  let gridColor: string;
  let axisColor: string;
  let textColor: string;
  let pointFill: string;

  if (type === 'mood') {
    minVal = 0.5;
    maxVal = 5.5;
    getValue = (d) => d ? d.mood_score : null;
    yLabel = 'Mood (1-5)';
    lineColor = '#2563eb';
    fillColor = isDark ? 'rgba(59, 130, 246, 0.15)' : 'rgba(37, 99, 235, 0.1)';
  } else {
    minVal = -0.5;
    maxVal = 12.5;
    getValue = (d) => d ? d.sleep_duration_hours : null;
    yLabel = 'Sleep (hours)';
    lineColor = '#7c3aed';
    fillColor = isDark ? 'rgba(139, 92, 246, 0.15)' : 'rgba(124, 58, 237, 0.1)';
  }

  gridColor = isDark ? '#374151' : '#e5e7eb';
  axisColor = isDark ? '#6b7280' : '#9ca3af';
  textColor = isDark ? '#9ca3af' : '#6b7280';
  pointFill = isDark ? '#1f2937' : 'white';

  const yScale = (val: number) =>
    CHART_PADDING.top + innerHeight - ((val - minVal) / (maxVal - minVal)) * innerHeight;

  // Generate path
  const points = values.map((d, i) => {
    const val = getValue(d);
    if (val === null) return null;
    return { x: CHART_PADDING.left + i * stepX, y: yScale(val) };
  });

  // Build line path
  let pathD = '';
  let areaD = '';
  let lastPoint: { x: number; y: number } | null = null;

  points.forEach((p, i) => {
    if (!p) {
      lastPoint = null;
      return;
    }
    if (lastPoint === null) {
      pathD += `M ${p.x} ${p.y}`;
      areaD += `M ${p.x} ${CHART_HEIGHT - CHART_PADDING.bottom} L ${p.x} ${p.y}`;
    } else {
      const cpX = (lastPoint.x + p.x) / 2;
      pathD += ` C ${cpX} ${lastPoint.y} ${cpX} ${p.y} ${p.x} ${p.y}`;
      areaD += ` C ${cpX} ${lastPoint.y} ${cpX} ${p.y} ${p.x} ${p.y}`;
    }
    lastPoint = p;
  });

  // Close area path
  const lastValidPoint = [...points].reverse().find(p => p !== null);
  if (lastValidPoint) {
    areaD += ` L ${lastValidPoint.x} ${CHART_HEIGHT - CHART_PADDING.bottom} Z`;
  }

  // Y-axis ticks
  const yTicks = type === 'mood' ? [1, 2, 3, 4, 5] : [0, 3, 6, 9, 12];

  return (
    <div className={`w-full overflow-x-auto ${className}`}>
      <div className={`mb-2 text-sm font-medium ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{yLabel} — {days}-Day Trend</div>
      <svg
        width={width}
        height={CHART_HEIGHT}
        viewBox={`0 0 ${width} ${CHART_HEIGHT}`}
        className="block"
        role="img"
        aria-label={`${type} trend chart for past ${days} days`}
      >
        {/* Background grid */}
        <defs>
          <pattern id="grid" width={stepX} height={innerHeight / 4} patternUnits="userSpaceOnUse">
            <line x1={0} y1={0} x2={0} y2={innerHeight} stroke={gridColor} strokeWidth={0.5} />
            <line x1={0} y1={0} x2={width} y2={0} stroke={gridColor} strokeWidth={0.5} />
          </pattern>
        </defs>
        <rect
          x={CHART_PADDING.left}
          y={CHART_PADDING.top}
          width={innerWidth}
          height={innerHeight}
          fill="url(#grid)"
        />

        {/* Y-axis */}
        <g stroke={axisColor} strokeWidth={0.5} fontSize={11} fill={textColor} textAnchor="end">
          {yTicks.map(tick => {
            const y = yScale(tick);
            return (
              <g key={tick}>
                <line x1={CHART_PADDING.left} y1={y} x2={width - CHART_PADDING.right} y2={y} strokeDasharray="2,2" />
                <text x={CHART_PADDING.left - 8} y={y + 4}>{tick}</text>
              </g>
            );
          })}
        </g>

        {/* X-axis labels */}
        <g fontSize={11} fill={textColor} textAnchor="middle" dominantBaseline="hanging">
          {dates.map((date, i) => {
            if (days === 30 && i % 3 !== 0) return null;
            const d = new Date(date + 'T00:00:00');
            const label = days === 7
              ? d.toLocaleDateString('en-US', { weekday: 'short' })
              : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            return (
              <text key={date} x={CHART_PADDING.left + i * stepX} y={CHART_HEIGHT - CHART_PADDING.bottom + 8}>
                {label}
              </text>
            );
          })}
        </g>

        {/* Area fill */}
        {areaD && (
          <path d={areaD} fill={fillColor} stroke="none" />
        )}

        {/* Line */}
        {pathD && (
          <path
            d={pathD}
            fill="none"
            stroke={lineColor}
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Data points */}
        <g fill={pointFill} stroke={lineColor} strokeWidth={2}>
          {points.map((p, i) => {
            if (!p) return null;
            const d = values[i];
            const val = getValue(d);
            return (
              <g key={i}>
                <circle cx={p.x} cy={p.y} r={4} />
                <title>{dates[i]}: {val}</title>
              </g>
            );
          })}
        </g>

        {/* Sleep quality indicators (for sleep chart) */}
        {type === 'sleep' && points.map((p, i) => {
          if (!p) return null;
          const d = values[i];
          if (!d) return null;
          const quality = d.sleep_quality;
          const qualityColor = quality === 'Good' ? '#22c55e' : quality === 'Average' ? '#eab308' : '#ef4444';
          return (
            <circle
              key={i}
              cx={p.x}
              cy={p.y - 14}
              r={5}
              fill={qualityColor}
              stroke="white"
              strokeWidth={1.5}
            >
              <title>{dates[i]}: {quality} sleep</title>
            </circle>
          );
        })}
      </svg>
    </div>
  );
}
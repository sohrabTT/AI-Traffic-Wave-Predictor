import React, { useState } from 'react';
import { TrafficWave } from '../types/traffic';
import { LineChart, Info } from 'lucide-react';

interface TimeSpaceDiagramProps {
  wave: TrafficWave;
}

export const TimeSpaceDiagram: React.FC<TimeSpaceDiagramProps> = ({ wave }) => {
  const [hoveredPoint, setHoveredPoint] = useState<{ time: string; nodeName: string; queueM: number; speed: number; x: number; y: number } | null>(null);

  // Time-space grid definition
  const timeLabels = ['08:00', '08:05', '08:10', '08:15', '08:20', '08:25', '08:30', '08:35', '08:40', '08:45'];
  const nodesAxis = [
    { code: 'INT-024 (A)', nameFa: 'تقاطع همت - ستاری [مبدا]', distKm: 0.0, y: 70 },
    { code: 'INT-031 (B)', nameFa: 'تقاطع صیاد - رسالت', distKm: 0.6, y: 140 },
    { code: 'INT-045 (C)', nameFa: 'پل نصر - گیشا', distKm: 1.3, y: 210 },
    { code: 'INT-058 (D)', nameFa: 'چهارراه ولیعصر - انقلاب', distKm: 2.1, y: 280 },
    { code: 'INT-072 (E)', nameFa: 'میدان فردوسی - قرنی', distKm: 3.0, y: 350 }
  ];

  const svgWidth = 850;
  const svgHeight = 420;
  const margin = { top: 40, right: 180, bottom: 40, left: 60 };
  const graphWidth = svgWidth - margin.left - margin.right;
  const graphHeight = svgHeight - margin.top - margin.bottom;

  // Trajectory points on time-space plane
  // Shockwave starts at Node A at 08:15 and propagates backwards to Node E at 08:47
  const shockTrajectoryPoints = [
    { x: margin.left + (3 / 9) * graphWidth, y: nodesAxis[0].y, time: '08:15', node: nodesAxis[0], queueM: 385, speed: 16 },
    { x: margin.left + (4 / 9) * graphWidth, y: nodesAxis[1].y, time: '08:20', node: nodesAxis[1], queueM: 490, speed: 19 },
    { x: margin.left + (5.4 / 9) * graphWidth, y: nodesAxis[2].y, time: '08:27', node: nodesAxis[2], queueM: 610, speed: 21 },
    { x: margin.left + (7.2 / 9) * graphWidth, y: nodesAxis[3].y, time: '08:36', node: nodesAxis[3], queueM: 740, speed: 23 },
    { x: margin.left + (9.4 / 9) * graphWidth, y: nodesAxis[4].y, time: '08:47', node: nodesAxis[4], queueM: 880, speed: 25 }
  ];

  const shockPathD = shockTrajectoryPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

  // Congestion Polygon under shockwave
  const congestionPolyPoints = `
    ${shockTrajectoryPoints[0].x},${shockTrajectoryPoints[0].y}
    ${shockTrajectoryPoints[1].x},${shockTrajectoryPoints[1].y}
    ${shockTrajectoryPoints[2].x},${shockTrajectoryPoints[2].y}
    ${shockTrajectoryPoints[3].x},${shockTrajectoryPoints[3].y}
    ${shockTrajectoryPoints[4].x},${shockTrajectoryPoints[4].y}
    ${margin.left + graphWidth},${nodesAxis[4].y}
    ${margin.left + graphWidth},${nodesAxis[0].y}
  `;

  return (
    <div className="border border-neutral-800 bg-neutral-950 p-4 space-y-3 font-mono text-xs select-none">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-800 pb-2">
        <div className="flex items-center gap-2">
          <LineChart className="h-4 w-4 text-white" />
          <span className="font-bold text-white text-sm">نمودار فضایی-زمانی انتشار موج ترافیک (Time-Space Diagram)</span>
        </div>
        <div className="text-[11px] text-neutral-400 font-mono flex items-center gap-2">
          <span className="border border-neutral-700 bg-neutral-900 px-2 py-0.5 text-white">
            شیب موج شوک (Shock Speed): w = -14.2 km/h
          </span>
        </div>
      </div>

      <p className="text-[11px] font-vazir text-neutral-400">
        محور افقی زمان عبور و محور عمودی مکان تقاطع‌ها در امتداد کریدور شریانی است. خطوط سفید شیب بازگشت موج شوک ترافیکی (Back-propagating Shockwave) و ناحیه هاشورزده محدوده انباشت صف و افت سرعت را نشان می‌دهند.
      </p>

      {/* SVG Time-Space Canvas */}
      <div className="overflow-x-auto border border-neutral-800 bg-neutral-900/60 p-2 relative">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full max-w-4xl mx-auto h-auto min-w-[700px]"
        >
          <defs>
            <pattern id="time-space-hatch" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
              <line x1="0" y1="0" x2="0" y2="8" stroke="#ffffff" strokeWidth="1.2" opacity="0.25" />
            </pattern>
          </defs>

          {/* Grid Lines - Time (Vertical) */}
          {timeLabels.map((time, idx) => {
            const x = margin.left + (idx / (timeLabels.length - 1)) * graphWidth;
            return (
              <g key={`t_${time}`}>
                <line
                  x1={x}
                  y1={margin.top}
                  x2={x}
                  y2={margin.top + graphHeight}
                  stroke="#27272a"
                  strokeWidth={1}
                  strokeDasharray="2 3"
                />
                <text
                  x={x}
                  y={margin.top + graphHeight + 20}
                  textAnchor="middle"
                  fill="#a1a1aa"
                  fontSize={10}
                  fontFamily="JetBrains Mono"
                >
                  {time}
                </text>
              </g>
            );
          })}

          {/* Grid Lines - Nodes (Horizontal) */}
          {nodesAxis.map((node) => (
            <g key={node.code}>
              <line
                x1={margin.left}
                y1={node.y}
                x2={margin.left + graphWidth}
                y2={node.y}
                stroke="#3f3f46"
                strokeWidth={1}
              />
              {/* Left Y Axis Label */}
              <text
                x={margin.left - 10}
                y={node.y + 4}
                textAnchor="end"
                fill="#ffffff"
                fontSize={10}
                fontWeight="700"
                fontFamily="JetBrains Mono"
              >
                {node.code.split(' ')[0]}
              </text>
              {/* Right Y Axis Label (Persian Name & Distance) */}
              <text
                x={margin.left + graphWidth + 12}
                y={node.y + 4}
                textAnchor="start"
                fill="#a1a1aa"
                fontSize={10}
                fontFamily="Vazirmatn"
              >
                {node.nameFa} ({node.distKm} KM)
              </text>
            </g>
          ))}

          {/* Free Flow Vehicle Trajectories (Slanted subtle lines before shockwave) */}
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const startX = margin.left + (i * 0.15) * graphWidth;
            return (
              <line
                key={`ff_${i}`}
                x1={startX}
                y1={nodesAxis[0].y}
                x2={startX + 180}
                y2={nodesAxis[4].y}
                stroke="#52525b"
                strokeWidth={1}
                strokeDasharray="4 4"
                opacity={0.6}
              />
            );
          })}

          {/* Congested Queue Region (Monochrome Hatching) */}
          <polygon
            points={congestionPolyPoints}
            fill="url(#time-space-hatch)"
          />

          {/* Shockwave Front Boundary Path (Thick Solid / Dashed White Line) */}
          <path
            d={shockPathD}
            fill="none"
            stroke="#ffffff"
            strokeWidth={3.5}
          />

          {/* Shockwave Point Markers */}
          {shockTrajectoryPoints.map((pt, idx) => (
            <g
              key={`shock_pt_${idx}`}
              onMouseEnter={() => setHoveredPoint({
                time: pt.time,
                nodeName: pt.node.nameFa,
                queueM: pt.queueM,
                speed: pt.speed,
                x: pt.x,
                y: pt.y
              })}
              onMouseLeave={() => setHoveredPoint(null)}
              className="cursor-pointer"
            >
              <circle
                cx={pt.x}
                cy={pt.y}
                r={6}
                fill="#000000"
                stroke="#ffffff"
                strokeWidth={2.5}
              />
              <circle
                cx={pt.x}
                cy={pt.y}
                r={2}
                fill="#ffffff"
              />
              {/* Point Label */}
              <text
                x={pt.x + 8}
                y={pt.y - 8}
                fill="#ffffff"
                fontSize={9}
                fontWeight="bold"
                fontFamily="JetBrains Mono"
              >
                {pt.time} (Q: {pt.queueM}m)
              </text>
            </g>
          ))}

          {/* Trajectory Slope Marker Arrow & Equation */}
          <g transform={`translate(${margin.left + graphWidth * 0.55}, ${nodesAxis[2].y - 30})`}>
            <rect x="-60" y="-12" width="130" height="24" fill="#000000" stroke="#ffffff" strokeWidth="1" />
            <text x="5" y="4" textAnchor="middle" fill="#ffffff" fontSize={9} fontWeight="bold" fontFamily="JetBrains Mono">
              SHOCK SLOPE: w = Δq/Δk
            </text>
          </g>
        </svg>

        {/* Hover Tooltip */}
        {hoveredPoint && (
          <div
            className="absolute z-20 bg-black border border-white p-2 text-[11px] text-white font-mono pointer-events-none shadow-2xl"
            style={{ top: hoveredPoint.y - 60, left: hoveredPoint.x - 40 }}
          >
            <div className="font-bold border-b border-neutral-700 pb-1">{hoveredPoint.time} - {hoveredPoint.nodeName}</div>
            <div className="mt-1 flex justify-between gap-3 text-neutral-300">
              <span>طول صف پیش‌بینی‌شده:</span>
              <span className="font-bold text-white">{hoveredPoint.queueM} متر</span>
            </div>
            <div className="flex justify-between gap-3 text-neutral-300">
              <span>سرعت در جبهه موج:</span>
              <span className="font-bold text-white">{hoveredPoint.speed} km/h</span>
            </div>
          </div>
        )}
      </div>

      {/* Diagram Footer Mathematical Notes */}
      <div className="border-t border-neutral-800 pt-2 grid grid-cols-1 md:grid-cols-3 gap-2 text-[11px] font-mono text-neutral-400">
        <div>• معادله لایت‌هیل-ویتام-ریچاردز (LWR): w = (q₂ - q₁) / (k₂ - k₁)</div>
        <div>• چگالی اشباع جبهه موج: k = 142 veh/km/lane</div>
        <div>• سرعت انتشار برگشتی موج به سمت تقاطع E: -14.2 km/h</div>
      </div>
    </div>
  );
};

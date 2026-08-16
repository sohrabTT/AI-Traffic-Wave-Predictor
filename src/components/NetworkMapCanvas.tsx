import React, { useState, useRef, useEffect } from 'react';
import { IntersectionNode, RoadEdge, TrafficWave } from '../types/traffic';
import { ZoomIn, ZoomOut, Maximize2, Layers, AlertCircle, Zap } from 'lucide-react';

interface NetworkMapCanvasProps {
  nodes: IntersectionNode[];
  edges: RoadEdge[];
  waves: TrafficWave[];
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string) => void;
  onInjectShockAtNode: (nodeId: string) => void;
  activeShockNodeIds?: string[];
}

export const NetworkMapCanvas: React.FC<NetworkMapCanvasProps> = ({
  nodes,
  edges,
  waves,
  selectedNodeId,
  onSelectNode,
  onInjectShockAtNode,
  activeShockNodeIds = []
}) => {
  const [zoom, setZoom] = useState<number>(0.85);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 40, y: 30 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [hoveredNode, setHoveredNode] = useState<IntersectionNode | null>(null);
  const [mousePos, setMousePos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Layer Toggles
  const [showWaves, setShowWaves] = useState<boolean>(true);
  const [showQueues, setShowQueues] = useState<boolean>(true);
  const [showNodeCodes, setShowNodeCodes] = useState<boolean>(true);
  const [showFlowDirections, setShowFlowDirections] = useState<boolean>(true);
  const [isInjectMode, setIsInjectMode] = useState<boolean>(false);

  const containerRef = useRef<HTMLDivElement>(null);

  // Pan controls
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return; // Only left click
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      setPan({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      });
    }
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setMousePos({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const zoomFactor = e.deltaY < 0 ? 1.1 : 0.9;
    setZoom((prev) => Math.min(2.5, Math.max(0.4, prev * zoomFactor)));
  };

  const resetView = () => {
    setZoom(0.85);
    setPan({ x: 40, y: 30 });
  };

  // Build node lookup map
  const nodeMap = new Map<string, IntersectionNode>();
  nodes.forEach(n => nodeMap.set(n.id, n));

  // Active wave front nodes
  const waveFrontNodeSet = new Set<string>();
  waves.forEach(w => w.frontNodeIds.forEach(id => waveFrontNodeSet.add(id)));

  return (
    <div className="relative flex-1 h-full w-full bg-neutral-950 overflow-hidden flex flex-col select-none border border-neutral-800">
      {/* Map Control Toolbar */}
      <div className="absolute top-3 right-3 z-20 flex flex-wrap items-center gap-1.5 bg-neutral-900/90 border border-neutral-700 p-1.5 text-xs backdrop-blur-none">
        <button
          onClick={() => setZoom(prev => Math.min(2.5, prev * 1.2))}
          className="border border-neutral-700 bg-neutral-950 p-1.5 text-neutral-300 hover:text-white hover:bg-neutral-800"
          title="بزرگ‌نمایی (+)"
        >
          <ZoomIn className="h-3.5 w-3.5" />
        </button>
        <button
          onClick={() => setZoom(prev => Math.max(0.4, prev * 0.8))}
          className="border border-neutral-700 bg-neutral-950 p-1.5 text-neutral-300 hover:text-white hover:bg-neutral-800"
          title="کوچک‌نمایی (-)"
        >
          <ZoomOut className="h-3.5 w-3.5" />
        </button>
        <button
          onClick={resetView}
          className="border border-neutral-700 bg-neutral-950 p-1.5 text-neutral-300 hover:text-white hover:bg-neutral-800"
          title="تنظیم نمای پیش‌فرض"
        >
          <Maximize2 className="h-3.5 w-3.5" />
        </button>

        <div className="h-4 w-px bg-neutral-700 mx-1"></div>

        {/* Layer Toggles */}
        <button
          onClick={() => setShowWaves(!showWaves)}
          className={`px-2 py-1 border text-[11px] font-mono transition-colors ${
            showWaves ? 'border-white bg-white text-black font-semibold' : 'border-neutral-700 bg-neutral-950 text-neutral-400'
          }`}
        >
          موج‌های شوک
        </button>

        <button
          onClick={() => setShowQueues(!showQueues)}
          className={`px-2 py-1 border text-[11px] font-mono transition-colors ${
            showQueues ? 'border-neutral-400 bg-neutral-300 text-black font-medium' : 'border-neutral-700 bg-neutral-950 text-neutral-400'
          }`}
        >
          طول صف‌ها
        </button>

        <button
          onClick={() => setShowNodeCodes(!showNodeCodes)}
          className={`px-2 py-1 border text-[11px] font-mono transition-colors ${
            showNodeCodes ? 'border-neutral-400 bg-neutral-800 text-white' : 'border-neutral-700 bg-neutral-950 text-neutral-400'
          }`}
        >
          کد تقاطع
        </button>

        <div className="h-4 w-px bg-neutral-700 mx-1"></div>

        {/* Shock Injector Mode Button */}
        <button
          onClick={() => setIsInjectMode(!isInjectMode)}
          className={`flex items-center gap-1.5 px-2.5 py-1 border text-[11px] font-mono transition-all ${
            isInjectMode 
              ? 'border-white bg-neutral-100 text-black font-bold animate-pulse' 
              : 'border-neutral-600 bg-neutral-900 text-neutral-200 hover:bg-neutral-800'
          }`}
        >
          <Zap className="h-3.5 w-3.5" />
          <span>{isInjectMode ? 'حالت تزریق اختلال فعال است (یک تقاطع را انتخاب کنید)' : 'تزریق اختلال دستی'}</span>
        </button>
      </div>

      {/* Map Legend Overlay */}
      <div className="absolute bottom-3 right-3 z-20 bg-neutral-900/95 border border-neutral-700 p-2.5 text-[11px] font-mono text-neutral-300 pointer-events-none">
        <div className="font-bold border-b border-neutral-800 pb-1 mb-1.5 text-white flex items-center justify-between">
          <span>راهنمای فنی شبکه</span>
          <span className="text-[10px] text-neutral-400">MONOCHROME MAP</span>
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="w-4 h-0.5 bg-neutral-600"></div>
            <span>جریان آزاد (Free Flow / &gt;45 km/h)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-1 bg-neutral-300"></div>
            <span>جریان متراکم (Congested / 20-35 km/h)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-1.5 bg-white border border-black"></div>
            <span>موج شوک فعال (Shockwave Front / &lt;20 km/h)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 border-2 border-white bg-black"></div>
            <span>تقاطع مبدا موج (Origin Node)</span>
          </div>
        </div>
      </div>

      {/* Main Interactive SVG Vector Canvas */}
      <div
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
        className={`w-full h-full cursor-${isDragging ? 'grabbing' : isInjectMode ? 'crosshair' : 'grab'} bg-grid-tech`}
      >
        <svg
          className="w-full h-full"
          style={{ width: '100%', height: '100%' }}
        >
          <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
            {/* SVG Definitions for Markers & Hatches */}
            <defs>
              <pattern id="hatch-shock" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
                <line x1="0" y1="0" x2="0" y2="8" stroke="#ffffff" strokeWidth="2.5" />
              </pattern>
              <pattern id="hatch-congested" width="6" height="6" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
                <line x1="0" y1="0" x2="0" y2="6" stroke="#a1a1aa" strokeWidth="1.5" />
              </pattern>
              <marker id="arrow-free" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#71717a" />
              </marker>
              <marker id="arrow-wave" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#ffffff" />
              </marker>
            </defs>

            {/* Road Edges Layer */}
            {edges.map((edge) => {
              const u = nodeMap.get(edge.fromNodeId);
              const v = nodeMap.get(edge.toNodeId);
              if (!u || !v) return null;

              const isWaveFront = edge.status === 'WAVE_FRONT' || (waveFrontNodeSet.has(u.id) && waveFrontNodeSet.has(v.id));
              const isCongested = edge.status === 'CONGESTED' || u.avgSpeedKmH < 25;

              let strokeColor = '#3f3f46'; // Free flow default
              let strokeWidth = 1.5;
              let strokeDasharray = 'none';

              if (isWaveFront && showWaves) {
                strokeColor = '#ffffff';
                strokeWidth = 4.5;
                strokeDasharray = '6,3';
              } else if (isCongested) {
                strokeColor = '#a1a1aa';
                strokeWidth = 3;
              }

              // Compute mid-point for directional indicator
              const midX = (u.x + v.x) / 2;
              const midY = (u.y + v.y) / 2;

              return (
                <g key={edge.id}>
                  {/* Outer glow/highlight for wave fronts */}
                  {isWaveFront && showWaves && (
                    <line
                      x1={u.x}
                      y1={u.y}
                      x2={v.x}
                      y2={v.y}
                      stroke="#52525b"
                      strokeWidth={8}
                      opacity={0.4}
                    />
                  )}
                  {/* Main Road Line */}
                  <line
                    x1={u.x}
                    y1={u.y}
                    x2={v.x}
                    y2={v.y}
                    stroke={strokeColor}
                    strokeWidth={strokeWidth}
                    strokeDasharray={strokeDasharray}
                  />

                  {/* Flow Direction Chevron */}
                  {showFlowDirections && (
                    <circle
                      cx={midX}
                      cy={midY}
                      r={isWaveFront ? 2.5 : 1.5}
                      fill={isWaveFront ? '#ffffff' : '#71717a'}
                    />
                  )}
                </g>
              );
            })}

            {/* Wave Trajectory Propagation Corridors (Shock Propagation Overlay) */}
            {showWaves && waves.map((wave) => {
              const pts = wave.trajectory.map(t => nodeMap.get(t.nodeId)).filter(Boolean) as IntersectionNode[];
              if (pts.length < 2) return null;

              const pathD = pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

              return (
                <g key={`traj_${wave.id}`}>
                  <path
                    d={pathD}
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth={5}
                    strokeDasharray="8 4"
                    opacity={0.9}
                  />
                  {/* Directional Vector Annotation */}
                  {pts.map((p, i) => (
                    <circle
                      key={`pt_${i}`}
                      cx={p.x}
                      cy={p.y}
                      r={14 + (i * 3)}
                      fill="none"
                      stroke="#ffffff"
                      strokeWidth={1}
                      strokeDasharray="2 3"
                      opacity={0.7}
                    />
                  ))}
                </g>
              );
            })}

            {/* Intersection Nodes Layer */}
            {nodes.map((node) => {
              const isSelected = selectedNodeId === node.id;
              const isWaveOrigin = node.code === 'INT-024' || node.code === 'INT-062' || node.code === 'INT-077';
              const isCritical = node.status === 'CRITICAL_WAVE' || isWaveOrigin;
              const isElevated = node.status === 'ELEVATED';
              const isShocked = activeShockNodeIds.includes(node.id);

              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (isInjectMode) {
                      onInjectShockAtNode(node.id);
                      setIsInjectMode(false);
                    } else {
                      onSelectNode(node.id);
                    }
                  }}
                  onMouseEnter={() => setHoveredNode(node)}
                  onMouseLeave={() => setHoveredNode(null)}
                  className="cursor-pointer"
                >
                  {/* Concentric Shockwave Animation for Wave Origin */}
                  {isCritical && showWaves && (
                    <>
                      <circle
                        r={22}
                        fill="none"
                        stroke="#ffffff"
                        strokeWidth={1.5}
                        strokeDasharray="3 3"
                        className="animate-spin"
                        style={{ transformOrigin: '0 0', animationDuration: '8s' }}
                      />
                      <circle
                        r={16}
                        fill="none"
                        stroke="#a1a1aa"
                        strokeWidth={1}
                      />
                    </>
                  )}

                  {/* Shock Injection Marker */}
                  {isShocked && (
                    <circle
                      r={28}
                      fill="none"
                      stroke="#ffffff"
                      strokeWidth={2}
                      strokeDasharray="4 2"
                    />
                  )}

                  {/* Selection Ring */}
                  {isSelected && (
                    <rect
                      x={-14}
                      y={-14}
                      width={28}
                      height={28}
                      fill="none"
                      stroke="#ffffff"
                      strokeWidth={2}
                    />
                  )}

                  {/* Node Base Box */}
                  <rect
                    x={-8}
                    y={-8}
                    width={16}
                    height={16}
                    fill={isCritical ? '#ffffff' : isElevated ? '#52525b' : '#18181b'}
                    stroke={isCritical ? '#000000' : isSelected ? '#ffffff' : '#71717a'}
                    strokeWidth={isCritical ? 2 : 1}
                  />

                  {/* Center Signal Phase Dot */}
                  <circle
                    cx={0}
                    cy={0}
                    r={2.5}
                    fill={isCritical ? '#000000' : '#ffffff'}
                  />

                  {/* Queue Length Visual Bar Overlay */}
                  {showQueues && node.queueLengthM > 50 && (
                    <rect
                      x={10}
                      y={-Math.min(30, node.queueLengthM / 15)}
                      width={4}
                      height={Math.min(30, node.queueLengthM / 15)}
                      fill={isCritical ? '#ffffff' : '#a1a1aa'}
                    />
                  )}

                  {/* Node Code Label */}
                  {showNodeCodes && (
                    <text
                      x={0}
                      y={18}
                      textAnchor="middle"
                      fill={isSelected ? '#ffffff' : '#a1a1aa'}
                      fontSize={9}
                      fontFamily="JetBrains Mono"
                      fontWeight={isSelected || isCritical ? '700' : '400'}
                    >
                      {node.code}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {/* Floating Hover Card (Monochrome Precision Telemetry) */}
      {hoveredNode && (
        <div
          className="absolute z-30 pointer-events-none bg-neutral-950 border border-white p-2.5 text-xs text-neutral-200 shadow-2xl font-mono"
          style={{
            top: Math.min(window.innerHeight - 200, mousePos.y + 15),
            left: Math.min(window.innerWidth - 300, mousePos.x + 15),
            minWidth: '220px'
          }}
        >
          <div className="flex items-center justify-between border-b border-neutral-800 pb-1 mb-1.5">
            <span className="font-bold text-white text-sm">{hoveredNode.code}</span>
            <span className={`px-1 text-[10px] ${hoveredNode.status === 'CRITICAL_WAVE' ? 'bg-white text-black font-bold' : 'border border-neutral-700 text-neutral-400'}`}>
              {hoveredNode.status}
            </span>
          </div>
          <div className="text-[11px] text-neutral-300 font-vazir mb-1.5">{hoveredNode.nameFa}</div>
          <div className="space-y-1 text-[11px] border-t border-neutral-900 pt-1.5">
            <div className="flex justify-between">
              <span className="text-neutral-400">حجم جریان (Flow):</span>
              <span className="text-white font-bold">{hoveredNode.flowVehH.toLocaleString()} veh/h</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-400">سرعت متوسط:</span>
              <span className="text-white font-bold">{hoveredNode.avgSpeedKmH} km/h</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-400">طول صف انباشته:</span>
              <span className="text-white font-bold">{hoveredNode.queueLengthM} m</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-400">چرخه / فاز سبز:</span>
              <span className="text-white">{hoveredNode.cycleSec}s / {hoveredNode.greenSec}s</span>
            </div>
            <div className="flex justify-between border-t border-neutral-900 pt-1">
              <span className="text-neutral-400">احتمال وقوع موج:</span>
              <span className="text-white font-bold">{hoveredNode.waveRiskScore}%</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

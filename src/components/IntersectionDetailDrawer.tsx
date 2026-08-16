import React, { useState } from 'react';
import { IntersectionNode } from '../types/traffic';
import { X, Sliders, ArrowUpRight, ArrowDownLeft, Shield, Clock, Zap } from 'lucide-react';

interface IntersectionDetailDrawerProps {
  node: IntersectionNode | null;
  onClose: () => void;
  onApplyManualAdjustment: (nodeId: string, deltaCycle: number, deltaGreen: number) => void;
  onOptimizeNode: (nodeId: string) => void;
}

export const IntersectionDetailDrawer: React.FC<IntersectionDetailDrawerProps> = ({
  node,
  onClose,
  onApplyManualAdjustment,
  onOptimizeNode
}) => {
  const [cycleAdj, setCycleAdj] = useState<number>(0);
  const [greenAdj, setGreenAdj] = useState<number>(0);

  if (!node) return null;

  const handleApply = () => {
    onApplyManualAdjustment(node.id, cycleAdj, greenAdj);
  };

  const isCritical = node.status === 'CRITICAL_WAVE' || node.waveRiskScore > 75;

  return (
    <aside className="w-80 md:w-96 border-r border-neutral-800 bg-neutral-950 flex flex-col h-full z-20 select-none overflow-y-auto">
      {/* Header */}
      <div className="p-3 border-b border-neutral-800 flex items-center justify-between bg-neutral-900">
        <div className="flex items-center gap-2">
          <div className="border border-white bg-white text-black px-1.5 py-0.5 font-mono font-bold text-xs">
            {node.code}
          </div>
          <div>
            <h3 className="font-bold text-xs text-white">{node.nameFa}</h3>
            <span className="text-[10px] text-neutral-400 font-mono">{node.zoneFa}</span>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1 text-neutral-400 hover:text-white border border-neutral-700 bg-neutral-950"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Main Operational Metric Grid (as explicitly requested in prompt) */}
      <div className="p-3 space-y-3">
        <div className="grid grid-cols-2 gap-2 text-xs font-mono">
          {/* FLOW */}
          <div className="border border-neutral-800 bg-neutral-900/60 p-2">
            <span className="text-[10px] text-neutral-400 block tracking-wider">FLOW</span>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="text-lg font-bold text-white">{node.flowVehH.toLocaleString()}</span>
              <span className="text-[10px] text-neutral-400">veh/h</span>
            </div>
            <div className="text-[10px] text-neutral-400 mt-1">
              ظرفیت: {node.capacityVehH}
            </div>
          </div>

          {/* AVERAGE SPEED */}
          <div className="border border-neutral-800 bg-neutral-900/60 p-2">
            <span className="text-[10px] text-neutral-400 block tracking-wider">AVERAGE SPEED</span>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="text-lg font-bold text-white">{node.avgSpeedKmH}</span>
              <span className="text-[10px] text-neutral-400">km/h</span>
            </div>
            <div className="text-[10px] text-neutral-400 mt-1">
              افت سرعت: {Math.max(0, Math.round(node.historicalSpeedKmH - node.avgSpeedKmH))} km/h
            </div>
          </div>

          {/* QUEUE */}
          <div className="border border-neutral-800 bg-neutral-900/60 p-2">
            <span className="text-[10px] text-neutral-400 block tracking-wider">QUEUE</span>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="text-lg font-bold text-white">{node.queueLengthM}</span>
              <span className="text-[10px] text-neutral-400">m</span>
            </div>
            <div className="text-[10px] text-neutral-400 mt-1">
              تعداد خودرو در صف: ~{Math.round(node.queueLengthM / 6.5)}
            </div>
          </div>

          {/* CYCLE */}
          <div className="border border-neutral-800 bg-neutral-900/60 p-2">
            <span className="text-[10px] text-neutral-400 block tracking-wider">CYCLE</span>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="text-lg font-bold text-white">{node.cycleSec}</span>
              <span className="text-[10px] text-neutral-400">sec</span>
            </div>
            <div className="text-[10px] text-neutral-400 mt-1">
              زمان سبز: {node.greenSec}s
            </div>
          </div>

          {/* CURRENT PHASE */}
          <div className="border border-neutral-800 bg-neutral-900/60 p-2">
            <span className="text-[10px] text-neutral-400 block tracking-wider">CURRENT PHASE</span>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="text-lg font-bold text-white">{node.lastPhaseChangeSec}</span>
              <span className="text-[10px] text-neutral-400">sec</span>
            </div>
            <div className="text-[10px] text-neutral-400 mt-1">
              فاز فعال: {node.signalPhase}
            </div>
          </div>

          {/* PREDICTED CONGESTION */}
          <div className={`border p-2 ${isCritical ? 'border-white bg-neutral-900 text-white' : 'border-neutral-800 bg-neutral-900/60 text-neutral-300'}`}>
            <span className="text-[10px] text-neutral-400 block tracking-wider">PREDICTED CONGESTION</span>
            <div className="mt-1">
              <span className="text-sm font-bold tracking-widest">{isCritical ? 'HIGH / CRITICAL' : 'MODERATE / STABLE'}</span>
            </div>
            <div className="text-[10px] text-neutral-400 mt-1">
              ریسک موج: {node.waveRiskScore}%
            </div>
          </div>
        </div>

        {/* Phase Diagram Bar */}
        <div className="border border-neutral-800 p-2.5 bg-neutral-900/40">
          <div className="flex justify-between text-[11px] font-mono mb-1.5">
            <span className="text-neutral-300">تخصیص زمان چرخه چراغ (Cycle Split)</span>
            <span className="text-neutral-400">{node.cycleSec}s Total</span>
          </div>
          <div className="h-4 flex border border-neutral-700 overflow-hidden font-mono text-[9px] text-center leading-4 font-bold">
            <div className="bg-white text-black" style={{ width: `${(node.greenSec / node.cycleSec) * 100}%` }}>
              سبز ({node.greenSec}s)
            </div>
            <div className="bg-neutral-500 text-white" style={{ width: `${(node.yellowSec / node.cycleSec) * 100}%` }}>
              زرد
            </div>
            <div className="bg-neutral-800 text-neutral-300 flex-1">
              قرمز ({node.cycleSec - node.greenSec - node.yellowSec}s)
            </div>
          </div>
        </div>

        {/* Spatial Links (Upstream & Downstream) */}
        <div className="border border-neutral-800 p-2.5 space-y-2">
          <div className="text-[11px] font-bold text-neutral-200 border-b border-neutral-800 pb-1">
            پیوندهای شبکه و اتصال بالادست / پایین‌دست
          </div>
          <div className="space-y-1.5 text-[11px] font-mono">
            <div className="flex items-center justify-between text-neutral-300">
              <span className="flex items-center gap-1 text-neutral-400">
                <ArrowDownLeft className="h-3 w-3" />
                <span>تقاطع‌های بالادست (تغذیه جریان):</span>
              </span>
              <span className="text-white font-bold">{node.upstreamNodeIds.length} پیوند</span>
            </div>
            <div className="flex items-center justify-between text-neutral-300">
              <span className="flex items-center gap-1 text-neutral-400">
                <ArrowUpRight className="h-3 w-3" />
                <span>تقاطع‌های پایین‌دست (تخلیه جریان):</span>
              </span>
              <span className="text-white font-bold">{node.downstreamNodeIds.length} پیوند</span>
            </div>
            <div className="flex items-center justify-between text-neutral-300">
              <span className="text-neutral-400">تعداد خطوط عبوری رویکرد:</span>
              <span className="text-white">{node.lanes} خط عبور</span>
            </div>
            <div className="flex items-center justify-between text-neutral-300">
              <span className="text-neutral-400">سلامت حسگرهای لوپ القایی:</span>
              <span className="text-white">{node.detectorHealthPercent}%</span>
            </div>
          </div>
        </div>

        {/* Signal Timing Optimizer / Manual Adjustment Box */}
        <div className="border border-neutral-800 p-3 bg-neutral-900">
          <div className="flex items-center justify-between border-b border-neutral-800 pb-1.5 mb-2.5">
            <div className="flex items-center gap-1.5">
              <Sliders className="h-3.5 w-3.5 text-white" />
              <span className="font-bold text-xs text-white">تعدیل زمان‌بندی محلی چراغ</span>
            </div>
            <span className="text-[10px] font-mono text-neutral-400">ACTUATION</span>
          </div>

          {/* Adjust Green Split */}
          <div className="space-y-2 mb-3">
            <div className="flex justify-between text-[11px]">
              <span className="text-neutral-300">تغییر زمان فاز سبز:</span>
              <span className="font-mono text-white font-bold">{greenAdj > 0 ? `+${greenAdj}` : greenAdj} ثانیه</span>
            </div>
            <div className="flex gap-1">
              {[-10, -5, 0, +5, +10].map((val) => (
                <button
                  key={val}
                  onClick={() => setGreenAdj(val)}
                  className={`flex-1 py-1 text-[10px] font-mono border ${
                    greenAdj === val
                      ? 'border-white bg-white text-black font-bold'
                      : 'border-neutral-700 bg-neutral-950 text-neutral-300 hover:bg-neutral-800'
                  }`}
                >
                  {val > 0 ? `+${val}` : val}
                </button>
              ))}
            </div>
          </div>

          {/* Adjust Cycle Time */}
          <div className="space-y-2 mb-3">
            <div className="flex justify-between text-[11px]">
              <span className="text-neutral-300">تغییر طول کل چرخه (Cycle Time):</span>
              <span className="font-mono text-white font-bold">{cycleAdj > 0 ? `+${cycleAdj}` : cycleAdj} ثانیه</span>
            </div>
            <div className="flex gap-1">
              {[-15, -10, 0, +10, +15].map((val) => (
                <button
                  key={val}
                  onClick={() => setCycleAdj(val)}
                  className={`flex-1 py-1 text-[10px] font-mono border ${
                    cycleAdj === val
                      ? 'border-white bg-white text-black font-bold'
                      : 'border-neutral-700 bg-neutral-950 text-neutral-300 hover:bg-neutral-800'
                  }`}
                >
                  {val > 0 ? `+${val}` : val}
                </button>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-1.5 pt-1">
            <button
              onClick={handleApply}
              className="w-full py-1.5 border border-neutral-300 bg-neutral-200 text-black font-bold text-xs hover:bg-white transition-colors"
            >
              اعمال تغییرات زمان‌بندی به تقاطع
            </button>
            <button
              onClick={() => onOptimizeNode(node.id)}
              className="w-full py-1.5 border border-neutral-700 bg-neutral-950 text-white text-xs hover:bg-neutral-800 flex items-center justify-center gap-1.5"
            >
              <Zap className="h-3 w-3" />
              <span>محاسبه چرخه بهینه وبستر (Webster)</span>
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};

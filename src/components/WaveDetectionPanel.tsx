import React from 'react';
import { TrafficWave } from '../types/traffic';
import { Radio, AlertTriangle, ArrowRight, Compass, ShieldAlert, CheckCircle } from 'lucide-react';

interface WaveDetectionPanelProps {
  waves: TrafficWave[];
  selectedWaveId: string;
  onSelectWave: (waveId: string) => void;
  onFocusNode: (nodeId: string) => void;
}

export const WaveDetectionPanel: React.FC<WaveDetectionPanelProps> = ({
  waves,
  selectedWaveId,
  onSelectWave,
  onFocusNode
}) => {
  const currentWave = waves.find(w => w.id === selectedWaveId) || waves[0];

  return (
    <div className="flex-1 h-full overflow-y-auto p-4 space-y-4 bg-neutral-950 text-xs select-none">
      {/* Panel Title & Engineering Context */}
      <div className="border-b border-neutral-800 pb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-bold text-sm text-white flex items-center gap-2">
            <Radio className="h-4 w-4 text-white" />
            <span>سامانه پایش و شناسایی امواج شوک ترافیکی (Traffic Wave Detection)</span>
          </h2>
          <p className="text-[11px] text-neutral-400 font-mono mt-0.5">
            تحلیل فضایی-زمانی افت سرعت، تغییرات گرادیان جریان و انتقال امواج شوک به عقب (LWR Kinematic Wave Theory)
          </p>
        </div>
        <div className="flex items-center gap-2 font-mono">
          <span className="border border-neutral-700 bg-neutral-900 px-2 py-1 text-white font-bold">
            {waves.length} موج فعال
          </span>
        </div>
      </div>

      {/* Waves Selector Tabs (Strict Monochrome) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
        {waves.map((wave) => {
          const isSelected = wave.id === currentWave?.id;
          return (
            <button
              key={wave.id}
              onClick={() => onSelectWave(wave.id)}
              className={`p-3 text-right border transition-all ${
                isSelected
                  ? 'border-white bg-neutral-900 text-white'
                  : 'border-neutral-800 bg-neutral-950 text-neutral-400 hover:border-neutral-700'
              }`}
            >
              <div className="flex items-center justify-between font-mono">
                <span className="font-bold text-sm text-white">{wave.code}</span>
                <span className={`px-1.5 py-0.5 text-[10px] ${isSelected ? 'bg-white text-black font-bold' : 'border border-neutral-700 text-neutral-400'}`}>
                  {wave.probabilityPercent}% PROB
                </span>
              </div>
              <div className="mt-2 text-[11px] font-vazir text-neutral-300 line-clamp-1">
                {wave.originNameFa}
              </div>
              <div className="mt-2 grid grid-cols-2 gap-1 text-[10px] font-mono text-neutral-400 border-t border-neutral-800/80 pt-1.5">
                <div>طول: {wave.currentLengthKm} KM</div>
                <div>سرعت: {wave.propagationSpeedKmH} KM/H</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Wave Detailed Diagnostic Breakdown (as explicitly specified in prompt) */}
      {currentWave && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Wave Object Technical Metrics */}
          <div className="border border-neutral-800 bg-neutral-900 p-4 space-y-3 font-mono">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
              <span className="text-base font-bold text-white">{currentWave.code}</span>
              <span className="border border-white bg-white text-black px-2 py-0.5 font-bold text-[10px]">
                ACTIVE SHOCKWAVE
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="border-b border-neutral-800/60 pb-1.5">
                <span className="text-neutral-400 block text-[10px]">Origin (تقاطع مبدا)</span>
                <button
                  onClick={() => onFocusNode(currentWave.originNodeId)}
                  className="font-bold text-white font-vazir hover:underline text-right mt-0.5 block"
                >
                  {currentWave.originNameFa}
                </button>
              </div>

              <div className="border-b border-neutral-800/60 pb-1.5">
                <span className="text-neutral-400 block text-[10px]">Direction (جهت انتشار)</span>
                <span className="font-bold text-white font-vazir mt-0.5 block">{currentWave.directionFa}</span>
              </div>

              <div className="grid grid-cols-2 gap-2 border-b border-neutral-800/60 pb-1.5">
                <div>
                  <span className="text-neutral-400 block text-[10px]">Current Length</span>
                  <span className="text-sm font-bold text-white">{currentWave.currentLengthKm} KM</span>
                </div>
                <div>
                  <span className="text-neutral-400 block text-[10px]">Propagation Speed</span>
                  <span className="text-sm font-bold text-white">{currentWave.propagationSpeedKmH} KM/H</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 border-b border-neutral-800/60 pb-1.5">
                <div>
                  <span className="text-neutral-400 block text-[10px]">Probability</span>
                  <span className="text-sm font-bold text-white">{currentWave.probabilityPercent}%</span>
                </div>
                <div>
                  <span className="text-neutral-400 block text-[10px]">Estimated Arrival</span>
                  <span className="text-sm font-bold text-white">{currentWave.estimatedArrival}</span>
                </div>
              </div>

              <div className="pt-1">
                <span className="text-neutral-400 block text-[10px] mb-1">شدت موج شوک (Shock Intensity)</span>
                <div className="h-2 w-full bg-neutral-950 border border-neutral-700">
                  <div className="h-full bg-white" style={{ width: `${currentWave.intensity * 100}%` }}></div>
                </div>
              </div>
            </div>
          </div>

          {/* Root Cause Analysis Box (تحلیل علت ریشه‌ای) */}
          <div className="border border-neutral-800 bg-neutral-900 p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
              <span className="font-bold text-xs text-white">تحلیل علل ریشه‌ای (Root Cause Analysis)</span>
              <span className="text-[10px] font-mono text-neutral-400">DIAGNOSTIC ENGINE</span>
            </div>

            <p className="text-[11px] text-neutral-400 font-vazir">
              استخراج دلایل شکل‌گیری موج بر مبنای برهم‌کنش گرادیان زمانی جریان، ظرفیت رویکرد و پس‌زدگی صف:
            </p>

            <div className="space-y-2 font-vazir text-xs">
              {currentWave.rootCausesFa.map((cause, index) => (
                <div key={index} className="flex items-start gap-2.5 border border-neutral-800 bg-neutral-950 p-2.5">
                  <div className="border border-neutral-700 bg-neutral-900 w-5 h-5 flex items-center justify-center font-mono font-bold text-[11px] text-white shrink-0">
                    {index + 1}
                  </div>
                  <span className="text-neutral-200 leading-relaxed">{cause}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Shock Propagation Flow & Path Chain */}
          <div className="border border-neutral-800 bg-neutral-900 p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
              <span className="font-bold text-xs text-white">مسیر و زمان انتشار موج (Propagation Path)</span>
              <span className="text-[10px] font-mono text-neutral-400">TIME-DISTANCE</span>
            </div>

            <div className="space-y-2">
              {currentWave.trajectory.map((pt, idx) => (
                <div
                  key={idx}
                  onClick={() => onFocusNode(pt.nodeId)}
                  className="border border-neutral-800 bg-neutral-950 p-2 text-xs font-mono flex items-center justify-between hover:border-neutral-600 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-neutral-500 font-bold">{idx === 0 ? '●' : '↓'}</span>
                    <div>
                      <div className="font-vazir font-bold text-white text-[11px]">{pt.nodeNameFa}</div>
                      <div className="text-[10px] text-neutral-400">فاصله: {pt.distanceKm} KM | افت سرعت: -{pt.speedDropKmH} km/h</div>
                    </div>
                  </div>
                  <div className="text-left font-mono">
                    <div className="font-bold text-white">{pt.arrivalClockTime}</div>
                    <div className="text-[10px] text-neutral-400">صف: {pt.estimatedQueueM}m</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { WhatIfScenarioConfig, ShockPropagationTimelineStep, ShockEventType } from '../types/traffic';
import { TrafficWaveEngine } from '../services/waveEngine';
import { Sliders, Play, Pause, RotateCcw, AlertOctagon, CloudRain, Car, Zap, ShieldAlert } from 'lucide-react';

interface WhatIfSimulatorProps {
  onApplyScenario: (scenario: WhatIfScenarioConfig) => void;
  baseTotalQueueKm: number;
  baseAvgSpeedKmH: number;
  onHighlightShockNodes: (nodeIds: string[]) => void;
}

export const WhatIfSimulator: React.FC<WhatIfSimulatorProps> = ({
  onApplyScenario,
  baseTotalQueueKm,
  baseAvgSpeedKmH,
  onHighlightShockNodes
}) => {
  // Scenario Config State
  const [shockType, setShockType] = useState<ShockEventType>('LANE_CLOSURE');
  const [greenOffsetSec, setGreenOffsetSec] = useState<number>(0);
  const [flowMultiplier, setFlowMultiplier] = useState<number>(20);
  const [capacityMultiplier, setCapacityMultiplier] = useState<number>(-40);
  const [laneCount, setLaneCount] = useState<number>(2);
  const [startTime, setStartTime] = useState<string>('08:00');

  // Animation timeline state
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Compute timeline steps dynamically
  const scenarioConfig: WhatIfScenarioConfig = {
    id: 'custom_scenario',
    titleFa: 'سناریوی شبیه‌سازی انتشار شوک و تغییرات ظرفیت',
    shockType,
    greenSplitOffsetSec: greenOffsetSec,
    flowMultiplierPercent: flowMultiplier,
    capacityMultiplierPercent: capacityMultiplier,
    lanesOverride: laneCount,
    scenarioStartTime: startTime,
    descriptionFa: `سناریو با نوع اختلال ${shockType} و تغییر حجم ${flowMultiplier > 0 ? '+' : ''}${flowMultiplier}%`
  };

  const timelineSteps: ShockPropagationTimelineStep[] = TrafficWaveEngine.simulateShockPropagation(
    scenarioConfig,
    [],
    baseTotalQueueKm,
    baseAvgSpeedKmH
  );

  const activeStep = timelineSteps[currentStepIndex] || timelineSteps[0];

  // Auto-play animation timer
  useEffect(() => {
    let timer: any = null;
    if (isPlaying) {
      timer = setInterval(() => {
        setCurrentStepIndex((prev) => {
          if (prev >= timelineSteps.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 2500);
    }
    return () => clearInterval(timer);
  }, [isPlaying, timelineSteps.length]);

  // Sync affected nodes with parent map
  useEffect(() => {
    if (activeStep) {
      onHighlightShockNodes(activeStep.affectedNodeIds);
    }
  }, [activeStep, onHighlightShockNodes]);

  const handleRunSimulation = () => {
    setCurrentStepIndex(0);
    setIsPlaying(true);
    onApplyScenario(scenarioConfig);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentStepIndex(0);
    setGreenOffsetSec(0);
    setFlowMultiplier(0);
    setCapacityMultiplier(0);
    setShockType('NONE');
    onHighlightShockNodes([]);
  };

  return (
    <div className="flex-1 h-full overflow-y-auto p-4 space-y-4 bg-neutral-950 text-xs select-none">
      {/* Header */}
      <div className="border-b border-neutral-800 pb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-bold text-sm text-white flex items-center gap-2">
            <Sliders className="h-4 w-4 text-white" />
            <span>شبیه‌سازی سناریو و انتشار شوک ترافیکی (What-If Shock Simulation)</span>
          </h2>
          <p className="text-[11px] text-neutral-400 font-mono mt-0.5">
            آزمایش اثر انسداد خطوط، نوسان حجم تقاضا و تغییرات فاز چراغ‌ها بر نحوه گسترش موج ترافیک
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleRunSimulation}
            className="flex items-center gap-1.5 border border-white bg-white px-3 py-1 text-black font-bold hover:bg-neutral-200 transition-colors"
          >
            <Play className="h-3.5 w-3.5" />
            <span>اجرای شبیه‌سازی انتشار موج</span>
          </button>
          <button
            onClick={handleReset}
            className="border border-neutral-700 bg-neutral-900 p-1 text-neutral-400 hover:text-white"
            title="بازنشانی پارامترها"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Main Grid: Parameters on Left/Right & Shock Propagation Timeline on Right/Left */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Scenario Parameters Form (5 Cols) */}
        <div className="lg:col-span-5 border border-neutral-800 bg-neutral-900 p-4 space-y-4">
          <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
            <span className="font-bold text-xs text-white">تنظیمات سناریو و رخداد (Scenario Setup)</span>
            <span className="text-[10px] font-mono text-neutral-400">INPUT MATRIX</span>
          </div>

          {/* Shock Event Selector */}
          <div className="space-y-1.5">
            <label className="text-[11px] text-neutral-300 block font-bold">نوع رخداد یا شوک ترافیکی (Shock Type):</label>
            <div className="grid grid-cols-2 gap-1.5 font-mono text-[11px]">
              {[
                { id: 'LANE_CLOSURE', labelFa: 'بسته شدن Lane (-60%)', icon: AlertOctagon },
                { id: 'ACCIDENT', labelFa: 'تصادف شدید در محور', icon: Car },
                { id: 'HEAVY_RAIN', labelFa: 'باران شدید / لغزندگی', icon: CloudRain },
                { id: 'SURGE_FLOW', labelFa: 'افزایش ناگهانی Flow (+50%)', icon: Zap }
              ].map((ev) => {
                const Icon = ev.icon;
                const isSelected = shockType === ev.id;
                return (
                  <button
                    key={ev.id}
                    onClick={() => {
                      setShockType(ev.id as ShockEventType);
                      if (ev.id === 'LANE_CLOSURE') setCapacityMultiplier(-60);
                      if (ev.id === 'ACCIDENT') setCapacityMultiplier(-70);
                      if (ev.id === 'SURGE_FLOW') setFlowMultiplier(50);
                    }}
                    className={`flex items-center gap-1.5 p-2 text-right border transition-all ${
                      isSelected
                        ? 'border-white bg-neutral-950 text-white font-bold'
                        : 'border-neutral-800 bg-neutral-950 text-neutral-400 hover:border-neutral-700'
                    }`}
                  >
                    <Icon className="h-3 w-3 shrink-0" />
                    <span className="truncate">{ev.labelFa}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Slider 1: Green Split Time (±30 sec) */}
          <div className="space-y-1.5 border-t border-neutral-800 pt-3">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-neutral-300">زمان چراغ سبز (Green Split):</span>
              <span className="text-white font-bold">{greenOffsetSec > 0 ? `+${greenOffsetSec}` : greenOffsetSec} sec</span>
            </div>
            <input
              type="range"
              min="-30"
              max="30"
              step="5"
              value={greenOffsetSec}
              onChange={(e) => setGreenOffsetSec(parseInt(e.target.value, 10))}
              className="w-full accent-white cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-neutral-500 font-mono">
              <span>-30 sec</span>
              <span>0 (وضعیت فعلی)</span>
              <span>+30 sec</span>
            </div>
          </div>

          {/* Slider 2: Traffic Demand Multiplier (±50%) */}
          <div className="space-y-1.5 border-t border-neutral-800 pt-3">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-neutral-300">تعداد خودروها / جریان ورودی (Flow):</span>
              <span className="text-white font-bold">{flowMultiplier > 0 ? `+${flowMultiplier}` : flowMultiplier}%</span>
            </div>
            <input
              type="range"
              min="-50"
              max="50"
              step="5"
              value={flowMultiplier}
              onChange={(e) => setFlowMultiplier(parseInt(e.target.value, 10))}
              className="w-full accent-white cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-neutral-500 font-mono">
              <span>-50% (کاهش بار)</span>
              <span>0%</span>
              <span>+50% (ازدیاد تقاضا)</span>
            </div>
          </div>

          {/* Slider 3: Road Capacity (±20% to -60%) */}
          <div className="space-y-1.5 border-t border-neutral-800 pt-3">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-neutral-300">ظرفیت معبر (Road Capacity):</span>
              <span className="text-white font-bold">{capacityMultiplier > 0 ? `+${capacityMultiplier}` : capacityMultiplier}%</span>
            </div>
            <input
              type="range"
              min="-70"
              max="20"
              step="5"
              value={capacityMultiplier}
              onChange={(e) => setCapacityMultiplier(parseInt(e.target.value, 10))}
              className="w-full accent-white cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-neutral-500 font-mono">
              <span>-70% (انسداد شدید)</span>
              <span>0%</span>
              <span>+20%</span>
            </div>
          </div>

          {/* Lanes & Start Time */}
          <div className="grid grid-cols-2 gap-3 border-t border-neutral-800 pt-3 font-mono">
            <div>
              <label className="text-[11px] text-neutral-300 block mb-1">تعداد خطوط (Lanes):</label>
              <div className="flex gap-1">
                {[1, 2, 3, 4].map((l) => (
                  <button
                    key={l}
                    onClick={() => setLaneCount(l)}
                    className={`flex-1 py-1 border text-xs ${
                      laneCount === l
                        ? 'border-white bg-white text-black font-bold'
                        : 'border-neutral-700 bg-neutral-950 text-neutral-300'
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-[11px] text-neutral-300 block mb-1">زمان شروع سناریو:</label>
              <select
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-700 p-1 text-white text-xs"
              >
                <option value="07:30">07:30 (پیک صبحگاهی)</option>
                <option value="08:00">08:00 (اوج تراکم)</option>
                <option value="08:30">08:30 (تخلیه جریان)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Shock Propagation Animated Timeline (7 Cols) */}
        <div className="lg:col-span-7 border border-neutral-800 bg-neutral-900 p-4 space-y-4">
          <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-white" />
              <span className="font-bold text-xs text-white">انتشار شوک در طول زمان (Shock Propagation Timeline)</span>
            </div>
            {/* Play/Pause Timeline Controls */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="flex items-center gap-1 border border-neutral-700 bg-neutral-950 px-2 py-0.5 font-mono text-[11px] text-white hover:bg-neutral-800"
              >
                {isPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                <span>{isPlaying ? 'توقف انیمیشن' : 'پخش انیمیشن'}</span>
              </button>
            </div>
          </div>

          {/* Stepper Timeline Buttons (Minute 0, 5, 10, 20) */}
          <div className="grid grid-cols-4 gap-2 font-mono">
            {timelineSteps.map((step, idx) => {
              const isCurrent = currentStepIndex === idx;
              return (
                <button
                  key={step.minute}
                  onClick={() => {
                    setIsPlaying(false);
                    setCurrentStepIndex(idx);
                  }}
                  className={`p-2 border text-center transition-all ${
                    isCurrent
                      ? 'border-white bg-white text-black font-bold'
                      : 'border-neutral-800 bg-neutral-950 text-neutral-400 hover:border-neutral-700'
                  }`}
                >
                  <div className="text-[10px]">{step.timeLabel.split(' ')[0]} {step.timeLabel.split(' ')[1]}</div>
                  <div className="text-base font-bold mt-0.5">{step.affectedNodesCount}</div>
                  <div className="text-[9px]">تقاطع متأثر</div>
                </button>
              );
            })}
          </div>

          {/* Active Step Diagnostic Box */}
          {activeStep && (
            <div className="border border-neutral-800 bg-neutral-950 p-4 space-y-3 font-mono">
              <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
                <span className="font-bold text-white text-sm">{activeStep.timeLabel}</span>
                <span className="border border-neutral-700 bg-neutral-900 px-2 py-0.5 text-neutral-200 text-xs">
                  {activeStep.affectedNodesCount} گره درگیر موج
                </span>
              </div>

              {/* Progress Bar of Affected Area */}
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] text-neutral-400">
                  <span>گستره نفوذ موج در شبکه (Propagation Extent):</span>
                  <span className="text-white font-bold">{((activeStep.affectedNodesCount / 108) * 100).toFixed(1)}% از کل شبکه</span>
                </div>
                <div className="h-3 w-full bg-neutral-900 border border-neutral-700">
                  <div
                    className="h-full bg-white transition-all duration-500"
                    style={{ width: `${(activeStep.affectedNodesCount / 20) * 100}%` }}
                  ></div>
                </div>
              </div>

              {/* Key Impact Stats */}
              <div className="grid grid-cols-3 gap-2 border-y border-neutral-800 py-2 text-xs">
                <div>
                  <span className="text-neutral-400 block text-[10px]">طول صف کل</span>
                  <span className="text-base font-bold text-white">{activeStep.totalQueueKm} KM</span>
                </div>
                <div>
                  <span className="text-neutral-400 block text-[10px]">سرعت متوسط شبکه</span>
                  <span className="text-base font-bold text-white">{activeStep.avgSpeedKmH} km/h</span>
                </div>
                <div>
                  <span className="text-neutral-400 block text-[10px]">طول جبهه شوک</span>
                  <span className="text-base font-bold text-white">{activeStep.waveFrontLengthKm} KM</span>
                </div>
              </div>

              {/* Operational Description & Consequence */}
              <div className="space-y-1.5 font-vazir text-xs">
                <div className="text-neutral-300 leading-relaxed font-bold">
                  {activeStep.stateDescriptionFa}
                </div>
                <div className="text-neutral-400 text-[11px] leading-relaxed border-t border-neutral-900 pt-1.5">
                  {activeStep.phaseStatusFa}
                </div>
              </div>
            </div>
          )}

          {/* Mathematical Note */}
          <div className="text-[10px] font-mono text-neutral-500 border border-neutral-800/80 p-2 bg-neutral-950">
            • انتشار شوک بر اساس تئوری موج سینماتیک در مدل پیوسته هیدرودینامیکی LWR و الگوی پخش موج پس‌رونده در معابر متصل محاسبه می‌شود.
          </div>
        </div>
      </div>
    </div>
  );
};

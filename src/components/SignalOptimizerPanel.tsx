import React, { useState } from 'react';
import { SignalOptimizationResult, NetworkOptimizationComparison, OperationalRecommendation, IntersectionNode } from '../types/traffic';
import { Sliders, Zap, CheckCircle2, ArrowRight, Layers, FileSpreadsheet, RotateCcw } from 'lucide-react';

interface SignalOptimizerPanelProps {
  optimizationData: {
    nodeResults: SignalOptimizationResult[];
    networkComparison: NetworkOptimizationComparison;
    recommendations: OperationalRecommendation[];
  };
  onApplyOptimization: () => void;
  onSelectNode: (nodeId: string) => void;
}

export const SignalOptimizerPanel: React.FC<SignalOptimizerPanelProps> = ({
  optimizationData,
  onApplyOptimization,
  onSelectNode
}) => {
  const [selectedNodeIndex, setSelectedNodeIndex] = useState<number>(0);
  const [hasApplied, setHasApplied] = useState<boolean>(false);

  const { nodeResults, networkComparison, recommendations } = optimizationData;
  const activeResult = nodeResults[selectedNodeIndex] || nodeResults[0];

  const handleApply = () => {
    setHasApplied(true);
    onApplyOptimization();
  };

  return (
    <div className="flex-1 h-full overflow-y-auto p-4 space-y-4 bg-neutral-950 text-xs select-none">
      {/* Title */}
      <div className="border-b border-neutral-800 pb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-bold text-sm text-white flex items-center gap-2">
            <Zap className="h-4 w-4 text-white" />
            <span>بهینه‌سازی هماهنگ زمان‌بندی چراغ‌های راهنمایی (Signal Timing Optimizer)</span>
          </h2>
          <p className="text-[11px] text-neutral-400 font-mono mt-0.5">
            الگوریتم جستجوی محلی و کمینه‌سازی تابع هزینه تلفیقی (طول صف + زمان سفر + جریمه توقف + تغییرات فاز)
          </p>
        </div>
        <div className="flex items-center gap-2 font-mono">
          <button
            onClick={handleApply}
            disabled={hasApplied}
            className={`flex items-center gap-1.5 border px-3 py-1.5 font-bold transition-all ${
              hasApplied
                ? 'border-neutral-700 bg-neutral-900 text-neutral-400 cursor-not-allowed'
                : 'border-white bg-white text-black hover:bg-neutral-200 shadow-sm'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>{hasApplied ? 'برنامه بهینه اعمال شد' : 'اعمال زمان‌بندی بهینه به شبکه'}</span>
          </button>
        </div>
      </div>

      {/* Side-by-Side: Current vs Optimized Network Comparison Matrix (as explicitly in prompt) */}
      <div className="border border-neutral-800 bg-neutral-900 p-4 space-y-3 font-mono">
        <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
          <span className="font-bold text-xs text-white">مقایسه کلان عملکرد شبکه (CURRENT vs OPTIMIZED)</span>
          <span className="text-[10px] text-neutral-400">NETWORK COST FUNCTION</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs border-collapse">
            <thead>
              <tr className="border-b border-neutral-800 text-[11px] text-neutral-400">
                <th className="py-2 px-3 font-vazir">شاخص عملیاتی (Metric)</th>
                <th className="py-2 px-3">وضعیت فعلی (CURRENT)</th>
                <th className="py-2 px-3">وضعیت بهینه‌شده (OPTIMIZED)</th>
                <th className="py-2 px-3">میزان بهبود (Improvement)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/60 font-mono">
              {/* Queue */}
              <tr>
                <td className="py-2.5 px-3 font-vazir text-neutral-300">طول صف تجمعی شبکه (Queue)</td>
                <td className="py-2.5 px-3 text-neutral-300 font-bold">{networkComparison.currentTotalQueueKm} KM</td>
                <td className="py-2.5 px-3 text-white font-bold">{networkComparison.optimizedTotalQueueKm} KM</td>
                <td className="py-2.5 px-3 text-white font-bold">
                  -{(((networkComparison.currentTotalQueueKm - networkComparison.optimizedTotalQueueKm) / networkComparison.currentTotalQueueKm) * 100).toFixed(1)}%
                </td>
              </tr>
              {/* Avg Speed */}
              <tr>
                <td className="py-2.5 px-3 font-vazir text-neutral-300">متوسط سرعت شبکه (Avg Speed)</td>
                <td className="py-2.5 px-3 text-neutral-300 font-bold">{networkComparison.currentAvgSpeedKmH} km/h</td>
                <td className="py-2.5 px-3 text-white font-bold">{networkComparison.optimizedAvgSpeedKmH} km/h</td>
                <td className="py-2.5 px-3 text-white font-bold">
                  +{(((networkComparison.optimizedAvgSpeedKmH - networkComparison.currentAvgSpeedKmH) / networkComparison.currentAvgSpeedKmH) * 100).toFixed(1)}%
                </td>
              </tr>
              {/* Travel Time */}
              <tr>
                <td className="py-2.5 px-3 font-vazir text-neutral-300">متوسط زمان سفر در کریدور (Travel Time)</td>
                <td className="py-2.5 px-3 text-neutral-300 font-bold">{networkComparison.currentTravelTimeMin} min</td>
                <td className="py-2.5 px-3 text-white font-bold">{networkComparison.optimizedTravelTimeMin} min</td>
                <td className="py-2.5 px-3 text-white font-bold">
                  -{(((networkComparison.currentTravelTimeMin - networkComparison.optimizedTravelTimeMin) / networkComparison.currentTravelTimeMin) * 100).toFixed(1)}%
                </td>
              </tr>
              {/* Stops */}
              <tr>
                <td className="py-2.5 px-3 font-vazir text-neutral-300">تعداد توقف بر کیلومتر (Stops)</td>
                <td className="py-2.5 px-3 text-neutral-300 font-bold">{networkComparison.currentStopsPerKm}</td>
                <td className="py-2.5 px-3 text-white font-bold">{networkComparison.optimizedStopsPerKm}</td>
                <td className="py-2.5 px-3 text-white font-bold">
                  -{(((networkComparison.currentStopsPerKm - networkComparison.optimizedStopsPerKm) / networkComparison.currentStopsPerKm) * 100).toFixed(1)}%
                </td>
              </tr>
              {/* Wave Probability */}
              <tr>
                <td className="py-2.5 px-3 font-vazir text-neutral-300">احتمال وقوع موج بحرانی (Wave Probability)</td>
                <td className="py-2.5 px-3 text-neutral-300 font-bold">{networkComparison.currentWaveProbabilityPercent}%</td>
                <td className="py-2.5 px-3 text-white font-bold">{networkComparison.optimizedWaveProbabilityPercent}%</td>
                <td className="py-2.5 px-3 text-white font-bold">
                  -{(((networkComparison.currentWaveProbabilityPercent - networkComparison.optimizedWaveProbabilityPercent) / networkComparison.currentWaveProbabilityPercent) * 100).toFixed(1)}%
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Individual Node Signal Optimization Detail (as explicitly formatted in prompt) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Node Selector List */}
        <div className="border border-neutral-800 bg-neutral-900 p-4 space-y-3 font-mono">
          <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
            <span className="font-bold text-xs text-white">تقاطع‌های هدف بهینه‌سازی</span>
            <span className="text-[10px] text-neutral-400">{nodeResults.length} تقاطع</span>
          </div>

          <div className="space-y-2">
            {nodeResults.map((res, idx) => {
              const isSelected = selectedNodeIndex === idx;
              return (
                <button
                  key={res.nodeId}
                  onClick={() => setSelectedNodeIndex(idx)}
                  className={`w-full p-2.5 text-right border transition-all ${
                    isSelected
                      ? 'border-white bg-neutral-950 text-white'
                      : 'border-neutral-800 bg-neutral-950/60 text-neutral-400 hover:border-neutral-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-white">{res.nodeCode}</span>
                    <span className="text-[10px] font-mono border border-neutral-700 px-1 text-white">
                      -{res.queueReductionPercent}% صف
                    </span>
                  </div>
                  <div className="text-[11px] font-vazir text-neutral-300 mt-1">{res.nodeNameFa}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Current vs Optimized Signal Timing Detail Card (Exact Prompt Specification) */}
        {activeResult && (
          <div className="lg:col-span-2 border border-neutral-800 bg-neutral-900 p-4 space-y-4 font-mono">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
              <div>
                <span className="font-bold text-white text-sm">{activeResult.nodeCode}</span>
                <span className="text-neutral-400 font-vazir text-xs mr-2">{activeResult.nodeNameFa}</span>
              </div>
              <button
                onClick={() => onSelectNode(activeResult.nodeId)}
                className="border border-neutral-700 bg-neutral-950 px-2 py-1 text-[11px] text-neutral-300 hover:text-white"
              >
                نمایش روی نقشه
              </button>
            </div>

            {/* Current vs Optimized Metric Blocks */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* CURRENT */}
              <div className="border border-neutral-800 bg-neutral-950 p-3 space-y-2">
                <div className="flex items-center justify-between border-b border-neutral-800 pb-1 text-neutral-400 font-bold">
                  <span>CURRENT (وضعیت جاری)</span>
                  <span className="text-[10px]">BEFORE</span>
                </div>
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-neutral-400">Cycle:</span>
                    <span className="text-white font-bold">{activeResult.currentCycleSec} sec</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-400">Green:</span>
                    <span className="text-white font-bold">{activeResult.currentGreenSec} sec</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-400">Predicted Queue:</span>
                    <span className="text-white font-bold">{activeResult.currentQueueM} m</span>
                  </div>
                  <div className="flex justify-between border-t border-neutral-900 pt-1">
                    <span className="text-neutral-400">ریسک موج:</span>
                    <span className="text-white font-bold">{activeResult.waveRiskBefore}%</span>
                  </div>
                </div>
              </div>

              {/* OPTIMIZED */}
              <div className="border border-white bg-neutral-950 p-3 space-y-2">
                <div className="flex items-center justify-between border-b border-neutral-800 pb-1 text-white font-bold">
                  <span>OPTIMIZED (وضعیت بهینه‌شده)</span>
                  <span className="bg-white text-black px-1 text-[10px]">AFTER</span>
                </div>
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-neutral-400">Cycle:</span>
                    <span className="text-white font-bold">{activeResult.optimizedCycleSec} sec</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-400">Green:</span>
                    <span className="text-white font-bold">{activeResult.optimizedGreenSec} sec</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-400">Predicted Queue:</span>
                    <span className="text-white font-bold">{activeResult.predictedQueueM} m</span>
                  </div>
                  <div className="flex justify-between border-t border-neutral-900 pt-1">
                    <span className="text-neutral-400">ریسک موج بعد بهینه‌سازی:</span>
                    <span className="text-white font-bold">{activeResult.waveRiskAfter}%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* QUEUE REDUCTION BANNER (as in prompt) */}
            <div className="border border-neutral-700 bg-neutral-950 p-3 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-neutral-400 block">کاهش پیش‌بینی‌شده طول صف</span>
                <span className="font-bold text-lg text-white">QUEUE REDUCTION: {activeResult.queueReductionPercent}%</span>
              </div>
              <div className="text-right text-[11px] text-neutral-400 font-vazir">
                کاهش زمان انتظار خودروها به میزان ~۴۳ ثانیه در هر چرخه
              </div>
            </div>

            {/* Phase Timing Split Breakdown */}
            <div className="border border-neutral-800 p-3 bg-neutral-950 space-y-2">
              <div className="text-[11px] font-bold text-neutral-300">
                توزیع فازهای چرخه بهینه تقاطع:
              </div>
              <div className="space-y-1.5 font-vazir text-xs">
                {activeResult.phases.map((ph, idx) => (
                  <div key={idx} className="flex items-center justify-between border border-neutral-800 p-2 font-mono">
                    <span className="font-vazir text-neutral-300">{ph.phaseNameFa}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-neutral-400">{ph.currentSec}s → {ph.optimizedSec}s</span>
                      <span className="text-white font-bold bg-neutral-900 px-1.5 py-0.5 border border-neutral-700">
                        {ph.splitPercent}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Operational Decision Recommendations List */}
      <div className="border border-neutral-800 bg-neutral-900 p-4 space-y-3 font-mono">
        <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
          <span className="font-bold text-xs text-white">اقدامات عملیاتی پیشنهادی به اتاق کنترل (Operational Action Matrix)</span>
          <span className="text-[10px] text-neutral-400">DISPATCH READY</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 font-vazir">
          {recommendations.map((rec) => (
            <div key={rec.id} className="border border-neutral-800 bg-neutral-950 p-3 space-y-2">
              <div className="flex items-center justify-between font-mono">
                <span className="font-bold text-xs text-white">{rec.intersectionCode}</span>
                <span className="border border-white bg-white text-black px-1.5 py-0.2 text-[10px] font-bold">
                  {rec.priority}
                </span>
              </div>
              <div className="font-bold text-xs text-white">{rec.intersectionNameFa}</div>
              <div className="text-[11px] text-neutral-300 font-mono border-t border-neutral-800 pt-1.5 space-y-0.5">
                <div>Green Split: <span className="text-white font-bold">{rec.greenSplitChangeSec > 0 ? `+${rec.greenSplitChangeSec}` : rec.greenSplitChangeSec} sec</span></div>
                <div>Cycle Time: <span className="text-white font-bold">{rec.cycleChangeSec > 0 ? `+${rec.cycleChangeSec}` : rec.cycleChangeSec} sec</span></div>
                <div>Offset Wave: <span className="text-white font-bold">+{rec.offsetChangeSec} sec</span></div>
              </div>
              <div className="text-[10px] text-neutral-400 border-t border-neutral-800/60 pt-1 leading-relaxed">
                {rec.justificationFa}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

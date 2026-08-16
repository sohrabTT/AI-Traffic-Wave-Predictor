import React, { useState } from 'react';
import { AnomalyEvent, HistoricalComparisonPoint, TimelineEventItem } from '../types/traffic';
import { AlertCircle, History, Clock, TrendingDown, ArrowUpRight } from 'lucide-react';

interface AnomalyAndHistoryViewProps {
  anomalies: AnomalyEvent[];
  historyPoints: HistoricalComparisonPoint[];
  timeline: TimelineEventItem[];
  onSelectNodeByCode?: (nodeCode: string) => void;
}

export const AnomalyAndHistoryView: React.FC<AnomalyAndHistoryViewProps> = ({
  anomalies,
  historyPoints,
  timeline,
  onSelectNodeByCode
}) => {
  const [selectedHistoryTime, setSelectedHistoryTime] = useState<string>('08:15');

  const selectedHistPoint = historyPoints.find(p => p.timeClock === selectedHistoryTime) || historyPoints[5];

  return (
    <div className="flex-1 h-full overflow-y-auto p-4 space-y-4 bg-neutral-950 text-xs select-none">
      {/* Header */}
      <div className="border-b border-neutral-800 pb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-bold text-sm text-white flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-white" />
            <span>تشخیص ناهنجاری‌های ترافیکی و مقایسه تاریخی (Anomaly & Historical Baseline)</span>
          </h2>
          <p className="text-[11px] text-neutral-400 font-mono mt-0.5">
            الگوریتم Isolation Forest و تحلیل Z-Score برای کشف انحرافات شدید از الگوی پایه ترافیکی
          </p>
        </div>
      </div>

      {/* Main Grid: Anomalies, Historical Comparison, Event Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Anomalies List (Exact Prompt Specification) */}
        <div className="border border-neutral-800 bg-neutral-900 p-4 space-y-3 font-mono">
          <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
            <span className="font-bold text-xs text-white">ناهنجاری‌های آماری کشف‌شده (ANOMALY)</span>
            <span className="text-[10px] text-neutral-400">Z-SCORE &gt; 2.5</span>
          </div>

          <div className="space-y-3">
            {anomalies.map((anom) => (
              <div
                key={anom.id}
                onClick={() => onSelectNodeByCode?.(anom.nodeCode)}
                className="border border-neutral-800 bg-neutral-950 p-3 space-y-2 hover:border-neutral-600 cursor-pointer transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white text-xs">{anom.nodeCode}</span>
                  <span className="border border-neutral-700 bg-neutral-900 px-1 text-[10px] text-neutral-300 font-mono">
                    {anom.timestamp}
                  </span>
                </div>

                <div className="font-vazir text-neutral-200 text-xs font-bold">
                  {anom.nodeNameFa}
                </div>

                <div className="space-y-1 text-xs border-t border-neutral-800/80 pt-1.5">
                  <div className="flex justify-between">
                    <span className="text-neutral-400 font-mono">Expected Speed:</span>
                    <span className="text-white font-bold">{anom.expectedValue} km/h</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-400 font-mono">Observed:</span>
                    <span className="text-white font-bold">{anom.observedValue} km/h</span>
                  </div>
                  <div className="flex justify-between border-t border-neutral-900 pt-1">
                    <span className="text-neutral-400 font-mono">Deviation:</span>
                    <span className="text-white font-bold">{anom.deviationPercent > 0 ? `+${anom.deviationPercent}` : anom.deviationPercent}%</span>
                  </div>
                </div>

                <div className="text-[10px] font-vazir text-neutral-400 bg-neutral-900 p-1 border border-neutral-800">
                  {anom.typeFa} (Z={anom.zScore})
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Historical Comparison (Exact Prompt Specification) */}
        <div className="border border-neutral-800 bg-neutral-900 p-4 space-y-3 font-mono">
          <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
            <span className="font-bold text-xs text-white">مقایسه با الگوی پایه (Historical Baseline)</span>
            <span className="text-[10px] text-neutral-400">TODAY vs MONDAY</span>
          </div>

          <p className="text-[11px] font-vazir text-neutral-400">
            انتخاب بازه زمانی جهت سنجش نرخ انباشت صف نسبت به میانگین دوشنبه‌های گذشته:
          </p>

          {/* Time Selector Buttons */}
          <div className="grid grid-cols-5 gap-1 text-[10px]">
            {historyPoints.map((p) => (
              <button
                key={p.timeClock}
                onClick={() => setSelectedHistoryTime(p.timeClock)}
                className={`py-1 border text-center ${
                  selectedHistoryTime === p.timeClock
                    ? 'border-white bg-white text-black font-bold'
                    : 'border-neutral-800 bg-neutral-950 text-neutral-400'
                }`}
              >
                {p.timeClock}
              </button>
            ))}
          </div>

          {/* Highlight Comparison Box */}
          {selectedHistPoint && (
            <div className="border border-neutral-800 bg-neutral-950 p-3.5 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                {/* TODAY */}
                <div className="border border-neutral-800 bg-neutral-900 p-2.5 space-y-1">
                  <div className="text-[10px] text-neutral-400 font-bold">TODAY (امروز)</div>
                  <div className="text-[11px] text-neutral-300">{selectedHistPoint.timeClock}</div>
                  <div className="text-base font-bold text-white mt-1">Queue {selectedHistPoint.todayQueueKm} KM</div>
                  <div className="text-[10px] text-neutral-400">Speed: {selectedHistPoint.todayAvgSpeed} km/h</div>
                </div>

                {/* MONDAY BASELINE */}
                <div className="border border-neutral-800 bg-neutral-900 p-2.5 space-y-1">
                  <div className="text-[10px] text-neutral-400 font-bold">MONDAY (مبنای تاریخی)</div>
                  <div className="text-[11px] text-neutral-300">{selectedHistPoint.timeClock}</div>
                  <div className="text-base font-bold text-neutral-200 mt-1">Queue {selectedHistPoint.baselineMondayQueueKm} KM</div>
                  <div className="text-[10px] text-neutral-400">Speed: {selectedHistPoint.baselineMondayAvgSpeed} km/h</div>
                </div>
              </div>

              {/* Difference Banner */}
              <div className="border border-neutral-700 bg-neutral-900 p-2.5 flex items-center justify-between">
                <span className="text-neutral-300 font-bold">Difference (میزان انحراف):</span>
                <span className="text-base font-bold text-white font-mono">
                  {selectedHistPoint.differencePercent > 0 ? `+${selectedHistPoint.differencePercent}` : selectedHistPoint.differencePercent}%
                </span>
              </div>
            </div>
          )}

          {/* Historical Trend Table */}
          <div className="overflow-x-auto border border-neutral-800">
            <table className="w-full text-right text-[11px]">
              <thead className="bg-neutral-950 border-b border-neutral-800 text-neutral-400">
                <tr>
                  <th className="p-1.5">زمان</th>
                  <th className="p-1.5">امروز</th>
                  <th className="p-1.5">دوشنبه</th>
                  <th className="p-1.5">تفاوت</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800">
                {historyPoints.slice(3, 8).map((pt) => (
                  <tr key={pt.timeClock} className="hover:bg-neutral-900">
                    <td className="p-1.5 text-white font-bold">{pt.timeClock}</td>
                    <td className="p-1.5 text-neutral-300">{pt.todayQueueKm} km</td>
                    <td className="p-1.5 text-neutral-400">{pt.baselineMondayQueueKm} km</td>
                    <td className="p-1.5 text-white font-bold">{pt.differencePercent}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Event Timeline (Exact Prompt Specification) */}
        <div className="border border-neutral-800 bg-neutral-900 p-4 space-y-3 font-mono">
          <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-white" />
              <span className="font-bold text-xs text-white">خط زمانی وقایع ترافیکی (Event Timeline)</span>
            </div>
            <span className="text-[10px] text-neutral-400">AUDIT LOG</span>
          </div>

          <div className="space-y-2">
            {timeline.map((ev) => (
              <div
                key={ev.id}
                className="border border-neutral-800 bg-neutral-950 p-2.5 space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white text-xs">{ev.timeClock}</span>
                  <span className="border border-neutral-700 bg-neutral-900 px-1 text-[9px] text-neutral-300">
                    {ev.type}
                  </span>
                </div>
                <div className="font-vazir font-bold text-neutral-200 text-xs">
                  {ev.titleFa}
                </div>
                <div className="font-vazir text-[11px] text-neutral-400 leading-relaxed border-t border-neutral-900 pt-1">
                  {ev.detailFa}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

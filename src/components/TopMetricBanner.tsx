import React from 'react';
import { SystemStats } from '../types/traffic';

interface TopMetricBannerProps {
  stats: SystemStats;
  criticalNodesCount: number;
}

export const TopMetricBanner: React.FC<TopMetricBannerProps> = ({ stats, criticalNodesCount }) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-px border-b border-neutral-800 bg-neutral-800 text-xs">
      {/* Metric 1: Active Intersections */}
      <div className="bg-neutral-950 p-2.5 flex flex-col justify-between">
        <div className="flex items-center justify-between text-neutral-400">
          <span className="font-mono text-[11px]">تقاطع‌های فعال</span>
          <span className="font-mono text-[10px] text-neutral-500">100% ONLINE</span>
        </div>
        <div className="mt-1 flex items-baseline gap-1.5">
          <span className="font-mono text-2xl font-bold text-white">{stats.activeIntersections}</span>
          <span className="text-[10px] text-neutral-500">گره پایش</span>
        </div>
        <div className="mt-1 border-t border-neutral-900 pt-1 text-[10px] text-neutral-400 flex justify-between font-mono">
          <span>ظرفیت شبکه:</span>
          <span>{stats.throughputVehH.toLocaleString()} veh/h</span>
        </div>
      </div>

      {/* Metric 2: Forming Waves */}
      <div className="bg-neutral-950 p-2.5 flex flex-col justify-between">
        <div className="flex items-center justify-between text-neutral-400">
          <span className="font-mono text-[11px]">موج‌های در حال شکل‌گیری</span>
          <span className="font-mono text-[10px] border border-neutral-700 px-1 text-white">CRITICAL</span>
        </div>
        <div className="mt-1 flex items-baseline gap-1.5">
          <span className="font-mono text-2xl font-bold text-white">{stats.formingWavesCount}</span>
          <span className="text-[10px] text-neutral-400">موج شناسایی‌شده</span>
        </div>
        <div className="mt-1 border-t border-neutral-900 pt-1 text-[10px] text-neutral-400 flex justify-between font-mono">
          <span>نقاط بحرانی فعال:</span>
          <span className="font-bold text-white">{criticalNodesCount} گره</span>
        </div>
      </div>

      {/* Metric 3: Total Queue Length */}
      <div className="bg-neutral-950 p-2.5 flex flex-col justify-between">
        <div className="flex items-center justify-between text-neutral-400">
          <span className="font-mono text-[11px]">طول صف کل</span>
          <span className="font-mono text-[10px] text-neutral-400">SPATIAL QUEUE</span>
        </div>
        <div className="mt-1 flex items-baseline gap-1.5">
          <span className="font-mono text-2xl font-bold text-white">{stats.totalQueueLengthKm}</span>
          <span className="text-[11px] font-mono text-neutral-400">KM</span>
        </div>
        <div className="mt-1 border-t border-neutral-900 pt-1 text-[10px] text-neutral-400 flex justify-between font-mono">
          <span>نسبت به مبنا:</span>
          <span className="font-mono font-semibold text-white">+51.2%</span>
        </div>
      </div>

      {/* Metric 4: Average Network Speed */}
      <div className="bg-neutral-950 p-2.5 flex flex-col justify-between">
        <div className="flex items-center justify-between text-neutral-400">
          <span className="font-mono text-[11px]">متوسط سرعت شبکه</span>
          <span className="font-mono text-[10px] text-neutral-500">SPEED DROP</span>
        </div>
        <div className="mt-1 flex items-baseline gap-1.5">
          <span className="font-mono text-2xl font-bold text-white">{stats.averageSpeedKmH}</span>
          <span className="text-[11px] font-mono text-neutral-400">KM/H</span>
        </div>
        <div className="mt-1 border-t border-neutral-900 pt-1 text-[10px] text-neutral-400 flex justify-between font-mono">
          <span>سرعت اسمی آزاد:</span>
          <span>52.0 km/h</span>
        </div>
      </div>

      {/* Metric 5: Predicted Congestion Time */}
      <div className="bg-neutral-950 p-2.5 flex flex-col justify-between">
        <div className="flex items-center justify-between text-neutral-400">
          <span className="font-mono text-[11px]">پیش‌بینی وقوع موج بحرانی</span>
          <span className="font-mono text-[10px] border border-neutral-800 bg-neutral-900 px-1 text-neutral-300">LEAD TIME</span>
        </div>
        <div className="mt-1 flex items-baseline gap-1.5">
          <span className="font-mono text-2xl font-bold text-white">{stats.predictedCongestionTimeMin}</span>
          <span className="text-[10px] text-neutral-400">دقیقه</span>
        </div>
        <div className="mt-1 border-t border-neutral-900 pt-1 text-[10px] text-neutral-400 flex justify-between font-mono">
          <span>پنجره مداخله:</span>
          <span className="text-white font-bold">12 تا 18 دقیقه</span>
        </div>
      </div>

      {/* Metric 6: Network Criticality Index */}
      <div className="bg-neutral-950 p-2.5 flex flex-col justify-between">
        <div className="flex items-center justify-between text-neutral-400">
          <span className="font-mono text-[11px]">شاخص ریسک انسداد شبکه</span>
          <span className="font-mono text-[10px] text-neutral-500">INDEX</span>
        </div>
        <div className="mt-1 flex items-baseline gap-1.5">
          <span className="font-mono text-2xl font-bold text-white">{stats.networkCriticalityPercent}%</span>
          <span className="text-[10px] text-neutral-400">سطح هشدار</span>
        </div>
        <div className="mt-1 border-t border-neutral-900 pt-1 flex items-center gap-1.5">
          <div className="h-1.5 flex-1 bg-neutral-900 border border-neutral-800 overflow-hidden">
            <div className="h-full bg-white" style={{ width: `${stats.networkCriticalityPercent}%` }}></div>
          </div>
          <span className="text-[10px] font-mono text-neutral-400">ELEVATED</span>
        </div>
      </div>
    </div>
  );
};

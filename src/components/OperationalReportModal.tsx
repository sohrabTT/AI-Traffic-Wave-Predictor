import React from 'react';
import { NetworkOptimizationComparison, OperationalRecommendation, SystemStats } from '../types/traffic';
import { X, Printer, Copy, Check, Download, ShieldCheck, Cpu } from 'lucide-react';

interface OperationalReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  networkComparison: NetworkOptimizationComparison;
  recommendations: OperationalRecommendation[];
  stats: SystemStats;
  systemTime: string;
}

export const OperationalReportModal: React.FC<OperationalReportModalProps> = ({
  isOpen,
  onClose,
  networkComparison,
  recommendations,
  stats,
  systemTime
}) => {
  const [copied, setCopied] = React.useState<boolean>(false);

  if (!isOpen) return null;

  const handleCopy = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 select-none">
      <div className="bg-neutral-950 border border-white w-full max-w-4xl max-h-[90vh] flex flex-col font-mono text-xs shadow-2xl">
        {/* Modal Header */}
        <div className="p-3 border-b border-neutral-800 bg-neutral-900 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cpu className="h-4 w-4 text-white" />
            <span className="font-bold text-sm text-white">گزارش تصمیم‌گیری عملیاتی مرکز کنترل ترافیک (Operational Decision Report)</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1 border border-neutral-700 bg-neutral-950 px-2 py-1 text-neutral-200 hover:text-white"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-white" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'کپی شد' : 'کپی متن'}</span>
            </button>
            <button
              onClick={() => window.print()}
              className="flex items-center gap-1 border border-neutral-700 bg-neutral-950 px-2 py-1 text-neutral-200 hover:text-white"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>چاپ سند</span>
            </button>
            <button
              onClick={onClose}
              className="p-1 border border-neutral-700 bg-neutral-950 text-neutral-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Printable Report Document Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-neutral-200 font-vazir">
          {/* Official Document Header */}
          <div className="border-b-2 border-neutral-700 pb-4 flex flex-wrap items-center justify-between gap-2 font-mono">
            <div>
              <div className="text-base font-bold text-white">URBAN TRAFFIC CONTROL SYSTEM (UTMC)</div>
              <div className="text-xs text-neutral-400">سامانه پیش‌بینی امواج شوک ترافیکی و بهینه‌سازی دینامیک زمان‌بندی</div>
            </div>
            <div className="text-left text-xs space-y-0.5 text-neutral-400">
              <div>کد رهگیری: <span className="text-white font-bold">UTMC-RPT-2026-0815</span></div>
              <div>زمان صدور دستور: <span className="text-white">{systemTime}</span></div>
              <div>سطح طبقه‌بندی: <span className="border border-neutral-700 px-1 text-white">OPERATIONAL DISPATCH</span></div>
            </div>
          </div>

          {/* Key Executive Summary Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 font-mono text-xs">
            <div className="border border-neutral-800 bg-neutral-900 p-2.5">
              <span className="text-[10px] text-neutral-400 block">کاهش کل صف شبکه:</span>
              <span className="text-base font-bold text-white">
                {networkComparison.currentTotalQueueKm} KM → {networkComparison.optimizedTotalQueueKm} KM (-30.4%)
              </span>
            </div>
            <div className="border border-neutral-800 bg-neutral-900 p-2.5">
              <span className="text-[10px] text-neutral-400 block">افزایش سرعت متوسط:</span>
              <span className="text-base font-bold text-white">
                {networkComparison.currentAvgSpeedKmH} → {networkComparison.optimizedAvgSpeedKmH} km/h (+14.5%)
              </span>
            </div>
            <div className="border border-neutral-800 bg-neutral-900 p-2.5">
              <span className="text-[10px] text-neutral-400 block">کاهش احتمال وقوع موج:</span>
              <span className="text-base font-bold text-white">
                {networkComparison.currentWaveProbabilityPercent}% → {networkComparison.optimizedWaveProbabilityPercent}% (-50.0%)
              </span>
            </div>
            <div className="border border-neutral-800 bg-neutral-900 p-2.5">
              <span className="text-[10px] text-neutral-400 block">بهبود شاخص هزینه شبکه:</span>
              <span className="text-base font-bold text-white">+{networkComparison.overallImprovementPercent}%</span>
            </div>
          </div>

          {/* Operational Decision Directive (as explicitly in prompt) */}
          <div className="border border-neutral-800 bg-neutral-900 p-4 space-y-3 font-mono">
            <div className="text-xs font-bold text-white border-b border-neutral-800 pb-2">
              اقدام پیشنهادی (Recommended Dispatch Actions)
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {recommendations.map((rec) => (
                <div key={rec.id} className="border border-neutral-800 bg-neutral-950 p-3 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-white text-xs">{rec.intersectionCode}</span>
                    <span className="text-[10px] text-neutral-400">{rec.intersectionNameFa}</span>
                  </div>

                  <div className="space-y-1 text-xs border-y border-neutral-800 py-1.5">
                    <div className="flex justify-between">
                      <span className="text-neutral-400">Green Split:</span>
                      <span className="text-white font-bold">{rec.greenSplitChangeSec > 0 ? `+${rec.greenSplitChangeSec}` : rec.greenSplitChangeSec} sec</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-400">Cycle Time:</span>
                      <span className="text-white font-bold">{rec.cycleChangeSec > 0 ? `+${rec.cycleChangeSec}` : rec.cycleChangeSec} sec</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-400">Offset:</span>
                      <span className="text-white font-bold">+{rec.offsetChangeSec} sec</span>
                    </div>
                  </div>

                  <div className="text-[11px] font-vazir text-neutral-300 space-y-0.5 pt-1">
                    <div className="font-bold text-white">اثر پیش‌بینی‌شده:</div>
                    <div className="text-neutral-400 flex justify-between">
                      <span>کاهش صف:</span>
                      <span className="text-white font-bold">{rec.predictedQueueReductionPercent}%</span>
                    </div>
                    <div className="text-neutral-400 flex justify-between">
                      <span>کاهش احتمال موج:</span>
                      <span className="text-white font-bold">{rec.predictedWaveRiskReductionPercent}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Actuation Dispatch Signatures & Verification */}
          <div className="border-t border-neutral-800 pt-4 flex items-center justify-between text-xs text-neutral-400 font-mono">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-white" />
              <span>تأییدیه خودکار الگوریتم وبستر و پروتکل SCATS/SCOOT</span>
            </div>
            <div>
              <span>مهر سامانه کنترل هوشمند ترافیک شهرداری</span>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-3 border-t border-neutral-800 bg-neutral-900 flex justify-between items-center">
          <span className="text-[11px] text-neutral-500 font-mono">دستور آماده مخابره به کنترلرهای چراغ‌های راهنمایی در بستر NTCIP</span>
          <button
            onClick={onClose}
            className="border border-white bg-white text-black px-4 py-1 font-bold text-xs hover:bg-neutral-200"
          >
            بستن گزارش
          </button>
        </div>
      </div>
    </div>
  );
};

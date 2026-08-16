import React from 'react';
import { PredictionHorizon, FeatureImportanceItem, ModelMetrics } from '../types/traffic';
import { TrendingUp, BarChart2, ShieldCheck, Target } from 'lucide-react';

interface PredictionHorizonPanelProps {
  horizons: PredictionHorizon[];
  featureImportance: FeatureImportanceItem[];
  modelMetrics: ModelMetrics;
}

export const PredictionHorizonPanel: React.FC<PredictionHorizonPanelProps> = ({
  horizons,
  featureImportance,
  modelMetrics
}) => {
  return (
    <div className="flex-1 h-full overflow-y-auto p-4 space-y-4 bg-neutral-950 text-xs select-none">
      {/* Title */}
      <div className="border-b border-neutral-800 pb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-bold text-sm text-white flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-white" />
            <span>موتور پیش‌بینی زمانی امواج ترافیکی (Multi-Horizon Wave Prediction Engine)</span>
          </h2>
          <p className="text-[11px] text-neutral-400 font-mono mt-0.5">
            استخراج الگوهای سری زمانی ترافیک در افق‌های ۵، ۱۰، ۱۵ و ۳۰ دقیقه آینده بر پایه مدل‌های رگرسیون گرادیان بوستینگ و رولینگ فیچرها
          </p>
        </div>
        <div className="flex items-center gap-2 font-mono">
          <span className="border border-neutral-700 bg-neutral-900 px-2 py-1 text-white">
            دقت کلی مدل: {modelMetrics.accuracy}%
          </span>
        </div>
      </div>

      {/* 4 Multi-Horizon Prediction Cards (as explicitly formatted in prompt) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {horizons.map((h) => (
          <div
            key={h.horizonMin}
            className="border border-neutral-800 bg-neutral-900 p-3.5 space-y-2.5 font-mono"
          >
            <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
              <span className="font-bold text-base text-white">{h.horizonMin} MIN</span>
              <span className="border border-neutral-700 bg-neutral-950 px-1.5 py-0.5 text-[10px] text-neutral-300">
                PROJECTION
              </span>
            </div>

            <div>
              <span className="text-[11px] text-neutral-400 block">احتمال وقوع موج ترافیک</span>
              <div className="mt-1 flex items-baseline gap-1">
                <span className="text-2xl font-bold text-white tracking-wider">
                  {h.waveProbability}%
                </span>
              </div>
              <div className="text-[10px] text-neutral-500 mt-0.5">
                بازه اطمینان ۹۵٪: [{h.confidenceLow}% - {h.confidenceHigh}%]
              </div>
            </div>

            {/* Probability Progress Bar (Strict Monochrome) */}
            <div className="h-2 w-full bg-neutral-950 border border-neutral-800">
              <div
                className="h-full bg-white"
                style={{ width: `${h.waveProbability}%` }}
              ></div>
            </div>

            <div className="border-t border-neutral-800 pt-2 space-y-1 text-[11px]">
              <div className="flex justify-between">
                <span className="text-neutral-400">تقاطع‌های متأثر:</span>
                <span className="text-white font-bold">{h.affectedIntersectionsCount} گره</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-400">طول صف پیش‌بینی‌شده:</span>
                <span className="text-white font-bold">{h.projectedTotalQueueKm} KM</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-400">متوسط سرعت شبکه:</span>
                <span className="text-white font-bold">{h.expectedAvgSpeedKmH} km/h</span>
              </div>
            </div>

            <div className="text-[10px] font-vazir text-neutral-300 bg-neutral-950 p-1.5 border border-neutral-800/80 leading-relaxed">
              {h.networkRiskStateFa}
            </div>
          </div>
        ))}
      </div>

      {/* Feature Explainability & Model Evaluation Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Model Explainability / Feature Importance (SHAP / Tree Weights) */}
        <div className="border border-neutral-800 bg-neutral-900 p-4 space-y-3 font-mono">
          <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
            <div className="flex items-center gap-2">
              <BarChart2 className="h-4 w-4 text-white" />
              <span className="font-bold text-xs text-white">اهمیت ویژگی‌های زمانی (Feature Importance / SHAP)</span>
            </div>
            <span className="text-[10px] text-neutral-400">EXPLAINABILITY</span>
          </div>

          <p className="text-[11px] font-vazir text-neutral-400">
            وزن هر فاکتور در تصمیم‌گیری موتور هوش مصنوعی برای پیش‌بینی تشکیل موج شوک:
          </p>

          <div className="space-y-3 font-mono">
            {featureImportance.map((feat) => {
              const barsCount = Math.round(feat.importanceScore * 50);
              const barString = '█'.repeat(barsCount);
              return (
                <div key={feat.featureKey} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-white font-vazir text-[11px]">{feat.featureNameFa}</span>
                    <span className="text-neutral-400 font-mono font-bold">{(feat.importanceScore * 100).toFixed(0)}%</span>
                  </div>
                  {/* Monochromatic ASCII-style Solid Block Visualization */}
                  <div className="text-white tracking-tighter text-xs font-mono select-none overflow-hidden text-ellipsis whitespace-nowrap bg-neutral-950 p-1 border border-neutral-800">
                    {barString}
                  </div>
                  <div className="text-[10px] font-vazir text-neutral-500">
                    {feat.descriptionFa}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Model Evaluation Metrics Grid */}
        <div className="border border-neutral-800 bg-neutral-900 p-4 space-y-3 font-mono">
          <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-white" />
              <span className="font-bold text-xs text-white">ارزیابی صحت و اعتبارسنجی مدل (Model Evaluation)</span>
            </div>
            <span className="text-[10px] text-neutral-400">VALIDATION TEST</span>
          </div>

          <p className="text-[11px] font-vazir text-neutral-400">
            سنجش دقت مدل بر روی داده‌های آزمون مستقل (Ground Truth Verification):
          </p>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="border border-neutral-800 bg-neutral-950 p-2.5">
              <span className="text-[10px] text-neutral-400 block">Accuracy (صحت طبقه‌بندی)</span>
              <span className="text-lg font-bold text-white">{modelMetrics.accuracy}%</span>
            </div>

            <div className="border border-neutral-800 bg-neutral-950 p-2.5">
              <span className="text-[10px] text-neutral-400 block">F1-Score</span>
              <span className="text-lg font-bold text-white">{modelMetrics.f1Score}%</span>
            </div>

            <div className="border border-neutral-800 bg-neutral-950 p-2.5">
              <span className="text-[10px] text-neutral-400 block">Precision (دقت کشف موج)</span>
              <span className="text-lg font-bold text-white">{modelMetrics.precision}%</span>
            </div>

            <div className="border border-neutral-800 bg-neutral-950 p-2.5">
              <span className="text-[10px] text-neutral-400 block">Recall (حساسیت بازخوانی)</span>
              <span className="text-lg font-bold text-white">{modelMetrics.recall}%</span>
            </div>

            <div className="border border-neutral-800 bg-neutral-950 p-2.5">
              <span className="text-[10px] text-neutral-400 block">MAE (میانگین خطای سرعت)</span>
              <span className="text-lg font-bold text-white">{modelMetrics.maeSpeedKmH} km/h</span>
            </div>

            <div className="border border-neutral-800 bg-neutral-950 p-2.5">
              <span className="text-[10px] text-neutral-400 block">RMSE (جذر میانگین مربعات خطا)</span>
              <span className="text-lg font-bold text-white">{modelMetrics.rmseSpeedKmH} km/h</span>
            </div>
          </div>

          <div className="border-t border-neutral-800 pt-2 text-[11px] font-vazir text-neutral-400 space-y-1">
            <div className="flex justify-between font-mono">
              <span>ضریب تعیین (R² Score):</span>
              <span className="text-white font-bold">{modelMetrics.r2Score}</span>
            </div>
            <div className="flex justify-between font-mono">
              <span>میانگین خطای طول صف (MAE Queue):</span>
              <span className="text-white font-bold">{modelMetrics.maeQueueM} متر</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

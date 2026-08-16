import React from 'react';
import { Activity, Play, RefreshCw, FileText, Pause, ShieldAlert, Cpu } from 'lucide-react';

interface HeaderNavProps {
  currentStep: number;
  onStepChange: (step: number) => void;
  onRunFullDemo: () => void;
  onReset: () => void;
  onOpenReport: () => void;
  isSimulating: boolean;
  onToggleSimulation: () => void;
  simulationSpeed: number;
  onSpeedChange: (speed: number) => void;
  systemTime: string;
}

const STEPS = [
  { id: 1, labelFa: '۰۱ شبکه' },
  { id: 2, labelFa: '۰۲ داده' },
  { id: 3, labelFa: '۰۳ تشخیص' },
  { id: 4, labelFa: '۰۴ پیش‌بینی' },
  { id: 5, labelFa: '۰۵ شبیهسازی' },
  { id: 6, labelFa: '۰۶ بهینه‌سازی' },
  { id: 7, labelFa: '۰۷ گزارش' }
];

export const HeaderNav: React.FC<HeaderNavProps> = ({
  currentStep,
  onStepChange,
  onRunFullDemo,
  onReset,
  onOpenReport,
  isSimulating,
  onToggleSimulation,
  simulationSpeed,
  onSpeedChange,
  systemTime
}) => {
  return (
    <header className="border-b border-neutral-800 bg-neutral-950 px-4 py-2 text-xs select-none">
      {/* Top Utility Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-800/80 pb-2">
        {/* Brand & Technical Identifiers */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 border border-neutral-700 bg-neutral-900 px-2 py-1">
            <Cpu className="h-4 w-4 text-white" />
            <span className="font-mono font-bold tracking-wider text-white">AI TRAFFIC WAVE PREDICTOR</span>
          </div>
          <div className="hidden lg:flex items-center gap-2 text-neutral-400 font-mono text-[11px]">
            <span>UTMC / KINEMATIC WAVE ENGINE v4.2</span>
            <span className="text-neutral-700">|</span>
            <span className="text-neutral-300">اتاق فرمان و پایش امواج ترافیکی</span>
          </div>
        </div>

        {/* Real-time System Status & Clock */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 border border-neutral-800 px-2 py-1 font-mono text-[11px] text-neutral-300 bg-neutral-900">
            <span className="inline-block h-2 w-2 bg-neutral-100 animate-pulse"></span>
            <span>وضعیت: پایش فعال</span>
            <span className="text-neutral-600">|</span>
            <span>زمان سامانه:</span>
            <span className="font-bold text-white tracking-widest">{systemTime}</span>
          </div>

          {/* Action Tools */}
          <div className="flex items-center gap-2">
            <button
              onClick={onToggleSimulation}
              className={`flex items-center gap-1.5 border px-2.5 py-1 text-[11px] font-medium transition-all ${
                isSimulating 
                  ? 'border-neutral-400 bg-neutral-200 text-neutral-950' 
                  : 'border-neutral-700 bg-neutral-900 text-neutral-300 hover:bg-neutral-800'
              }`}
              title="توقف / ادامه شبیه‌سازی بلادرنگ جریان"
            >
              {isSimulating ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              <span>{isSimulating ? 'توقف پایش' : 'اجرای زنده'}</span>
            </button>

            <button
              onClick={() => onSpeedChange(simulationSpeed === 1 ? 2 : simulationSpeed === 2 ? 5 : 1)}
              className="border border-neutral-700 bg-neutral-900 px-2 py-1 font-mono text-[11px] text-neutral-300 hover:bg-neutral-800"
              title="تغییر سرعت شبیه‌سازی"
            >
              {simulationSpeed}x
            </button>

            <button
              onClick={onRunFullDemo}
              className="flex items-center gap-1.5 border border-white bg-white px-3 py-1 font-semibold text-neutral-950 hover:bg-neutral-200 transition-colors shadow-sm"
              title="اجرای زنجیره کامل از کشف تا بهینه‌سازی"
            >
              <Activity className="h-3.5 w-3.5" />
              <span>اجرای سناریوی نمونه</span>
            </button>

            <button
              onClick={onOpenReport}
              className="flex items-center gap-1.5 border border-neutral-700 bg-neutral-900 px-2.5 py-1 text-neutral-200 hover:bg-neutral-800"
            >
              <FileText className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">گزارش تصمیم</span>
            </button>

            <button
              onClick={onReset}
              className="border border-neutral-700 bg-neutral-900 p-1 text-neutral-400 hover:text-white hover:bg-neutral-800"
              title="تنظیم مجدد به وضعیت پایه"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Stepper Navigation Row */}
      <nav className="mt-2 flex items-center justify-between overflow-x-auto py-1">
        <div className="flex items-center gap-1 sm:gap-2">
          {STEPS.map((step) => {
            const isActive = currentStep === step.id;
            return (
              <button
                key={step.id}
                onClick={() => onStepChange(step.id)}
                className={`relative px-2.5 sm:px-3 py-1 font-mono text-[11px] sm:text-xs transition-all ${
                  isActive
                    ? 'border-b-2 border-white bg-neutral-900 text-white font-bold'
                    : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900/50'
                }`}
              >
                <span>{step.labelFa}</span>
              </button>
            );
          })}
        </div>

        <div className="hidden md:flex items-center gap-2 text-[11px] text-neutral-500 font-mono">
          <ShieldAlert className="h-3.5 w-3.5 text-neutral-400" />
          <span>پروتکل کنترل شوک موج ترافیکی (LWR Kinematic Shockwave Theory)</span>
        </div>
      </nav>
    </header>
  );
};

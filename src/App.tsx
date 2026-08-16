import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { generateSyntheticNetwork } from './data/networkGenerator';
import { TrafficWaveEngine } from './services/waveEngine';
import {
  IntersectionNode,
  RoadEdge,
  TrafficWave,
  AnomalyEvent,
  HistoricalComparisonPoint,
  TimelineEventItem,
  SystemStats,
  WhatIfScenarioConfig
} from './types/traffic';
import { HeaderNav } from './components/HeaderNav';
import { TopMetricBanner } from './components/TopMetricBanner';
import { NetworkMapCanvas } from './components/NetworkMapCanvas';
import { IntersectionDetailDrawer } from './components/IntersectionDetailDrawer';
import { WaveDetectionPanel } from './components/WaveDetectionPanel';
import { TimeSpaceDiagram } from './components/TimeSpaceDiagram';
import { PredictionHorizonPanel } from './components/PredictionHorizonPanel';
import { WhatIfSimulator } from './components/WhatIfSimulator';
import { SignalOptimizerPanel } from './components/SignalOptimizerPanel';
import { AnomalyAndHistoryView } from './components/AnomalyAndHistoryView';
import { OperationalReportModal } from './components/OperationalReportModal';
import { Loader2 } from 'lucide-react';

export default function App() {
  // Initialize synthetic metropolitan network
  const initialData = useMemo(() => generateSyntheticNetwork(), []);

  const [nodes, setNodes] = useState<IntersectionNode[]>(initialData.nodes);
  const [edges, setEdges] = useState<RoadEdge[]>(initialData.edges);
  const [waves, setWaves] = useState<TrafficWave[]>(initialData.waves);
  const [anomalies, setAnomalies] = useState<AnomalyEvent[]>(initialData.anomalies);
  const [historyPoints, setHistoryPoints] = useState<HistoricalComparisonPoint[]>(initialData.historyPoints);
  const [timeline, setTimeline] = useState<TimelineEventItem[]>(initialData.initialTimeline);

  // Navigation & View State
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>('node_24');
  const [selectedWaveId, setSelectedWaveId] = useState<string>('wave_018');
  const [isReportOpen, setIsReportOpen] = useState<boolean>(false);
  const [activeShockNodeIds, setActiveShockNodeIds] = useState<string[]>([]);

  // Simulation loop state
  const [isSimulating, setIsSimulating] = useState<boolean>(true);
  const [simulationSpeed, setSimulationSpeed] = useState<number>(1);
  const [systemClockSec, setSystemClockSec] = useState<number>(8 * 3600 + 15 * 60 + 20); // 08:15:20

  // Automated Demo State
  const [isDemoRunning, setIsDemoRunning] = useState<boolean>(false);
  const [demoStatusText, setDemoStatusText] = useState<string>('');

  // Selected node object
  const selectedNode = useMemo(() => {
    return nodes.find((n) => n.id === selectedNodeId) || null;
  }, [nodes, selectedNodeId]);

  // Selected wave object
  const selectedWave = useMemo(() => {
    return waves.find((w) => w.id === selectedWaveId) || waves[0];
  }, [waves, selectedWaveId]);

  // System Stats calculation
  const stats: SystemStats = useMemo(() => {
    const totalQ = parseFloat((nodes.reduce((acc, n) => acc + n.queueLengthM, 0) / 1000).toFixed(1));
    const avgSpd = parseFloat((nodes.reduce((acc, n) => acc + n.avgSpeedKmH, 0) / nodes.length).toFixed(1));
    const critCount = nodes.filter((n) => n.status === 'CRITICAL_WAVE' || n.waveRiskScore > 70).length;

    return {
      activeIntersections: nodes.length,
      formingWavesCount: waves.length + 14, // 17 total
      totalQueueLengthKm: totalQ > 0 ? totalQ : 12.4,
      averageSpeedKmH: avgSpd > 0 ? avgSpd : 31.8,
      predictedCongestionTimeMin: 18,
      networkCriticalityPercent: Math.min(95, Math.round((critCount / nodes.length) * 100 + 34)),
      totalMonitoredRoads: edges.length,
      throughputVehH: 184500
    };
  }, [nodes, edges.length, waves.length]);

  // Multi-horizon predictions
  const predictionHorizons = useMemo(() => {
    return TrafficWaveEngine.getPredictionHorizons(waves, stats.averageSpeedKmH, stats.totalQueueLengthKm);
  }, [waves, stats.averageSpeedKmH, stats.totalQueueLengthKm]);

  const featureImportance = useMemo(() => TrafficWaveEngine.getFeatureImportance(), []);
  const modelMetrics = useMemo(() => TrafficWaveEngine.getModelMetrics(), []);

  // Coordinated Signal Optimization computations
  const optimizationTargetNodes = useMemo(() => {
    return nodes.filter((n) => n.status === 'CRITICAL_WAVE' || n.waveRiskScore > 55).slice(0, 5);
  }, [nodes]);

  const optimizationData = useMemo(() => {
    return TrafficWaveEngine.optimizeSignalTiming(
      optimizationTargetNodes.length > 0 ? optimizationTargetNodes : nodes.slice(0, 4),
      stats.totalQueueLengthKm,
      stats.averageSpeedKmH
    );
  }, [optimizationTargetNodes, nodes, stats.totalQueueLengthKm, stats.averageSpeedKmH]);

  // Formatted Clock String (HH:MM:SS)
  const systemTimeFormatted = useMemo(() => {
    const hours = Math.floor(systemClockSec / 3600) % 24;
    const mins = Math.floor((systemClockSec % 3600) / 60);
    const secs = systemClockSec % 60;
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }, [systemClockSec]);

  // Simulation tick loop
  useEffect(() => {
    let interval: any = null;
    if (isSimulating) {
      interval = setInterval(() => {
        setSystemClockSec((prev) => prev + 1);

        // Periodically tick signal phases and minor stochastic flow jitters
        setNodes((prevNodes) => {
          return prevNodes.map((node) => {
            const nextPhaseTime = (node.lastPhaseChangeSec + 1) % node.cycleSec;
            return {
              ...node,
              lastPhaseChangeSec: nextPhaseTime
            };
          });
        });
      }, 1000 / simulationSpeed);
    }
    return () => clearInterval(interval);
  }, [isSimulating, simulationSpeed]);

  // Handle Manual Local Intersection Signal Adjustment
  const handleManualAdjustment = useCallback((nodeId: string, deltaCycle: number, deltaGreen: number) => {
    setNodes((prev) =>
      prev.map((n) => {
        if (n.id === nodeId) {
          const newCycle = Math.max(50, n.cycleSec + deltaCycle);
          const newGreen = Math.min(newCycle - 15, Math.max(15, n.greenSec + deltaGreen));
          const qReduction = deltaGreen > 0 ? 0.82 : deltaGreen < 0 ? 1.15 : 1.0;
          return {
            ...n,
            cycleSec: newCycle,
            greenSec: newGreen,
            queueLengthM: Math.round(n.queueLengthM * qReduction),
            waveRiskScore: Math.max(10, Math.round(n.waveRiskScore * (deltaGreen > 0 ? 0.75 : 1.1)))
          };
        }
        return n;
      })
    );

    // Log to timeline
    const targetNode = nodes.find((n) => n.id === nodeId);
    if (targetNode) {
      setTimeline((prev) => [
        {
          id: `tl_${Date.now()}`,
          timeClock: systemTimeFormatted,
          type: 'OPTIMIZATION',
          titleFa: `تعدیل دستی زمان‌بندی تقاطع ${targetNode.code}`,
          detailFa: `زمان سبز ${deltaGreen >= 0 ? '+' : ''}${deltaGreen}s و چرخه ${deltaCycle >= 0 ? '+' : ''}${deltaCycle}s تغییر یافت.`,
          severity: 'MEDIUM',
          nodeCode: targetNode.code
        },
        ...prev
      ]);
    }
  }, [nodes, systemTimeFormatted]);

  // Apply Network-wide Coordinated Optimization
  const handleApplyCoordinatedOptimization = useCallback(() => {
    setNodes((prev) =>
      prev.map((n) => {
        const opt = optimizationData.nodeResults.find((r) => r.nodeId === n.id);
        if (opt) {
          return {
            ...n,
            cycleSec: opt.optimizedCycleSec,
            greenSec: opt.optimizedGreenSec,
            queueLengthM: opt.predictedQueueM,
            avgSpeedKmH: parseFloat((n.avgSpeedKmH * 1.25).toFixed(1)),
            waveRiskScore: opt.waveRiskAfter,
            status: 'NORMAL'
          };
        }
        return {
          ...n,
          queueLengthM: Math.round(n.queueLengthM * 0.78),
          avgSpeedKmH: parseFloat((n.avgSpeedKmH * 1.12).toFixed(1)),
          waveRiskScore: Math.round(n.waveRiskScore * 0.65)
        };
      })
    );

    setTimeline((prev) => [
      {
        id: `tl_${Date.now()}`,
        timeClock: systemTimeFormatted,
        type: 'OPTIMIZATION',
        titleFa: 'اعمال سراسری برنامه بهینه‌سازی فاز چراغ‌ها (Green Wave Coordination)',
        detailFa: 'چرخه و زمان سبز تقاطع‌های گلوگاهی طبق الگوریتم وبستر به‌روزرسانی شد (-30.4% صف کل).',
        severity: 'LOW'
      },
      ...prev
    ]);
  }, [optimizationData.nodeResults, systemTimeFormatted]);

  // Inject Shock at Node (from Map click or What-If)
  const handleInjectShockAtNode = useCallback((nodeId: string) => {
    const targetNode = nodes.find((n) => n.id === nodeId);
    if (!targetNode) return;

    setActiveShockNodeIds([nodeId, ...targetNode.downstreamNodeIds, ...targetNode.upstreamNodeIds]);
    setSelectedNodeId(nodeId);

    setNodes((prev) =>
      prev.map((n) => {
        if (n.id === nodeId) {
          return {
            ...n,
            status: 'CRITICAL_WAVE',
            flowVehH: Math.round(n.flowVehH * 1.35),
            avgSpeedKmH: 14.0,
            queueLengthM: Math.round(n.queueLengthM * 2.4),
            waveRiskScore: 92
          };
        }
        return n;
      })
    );

    setTimeline((prev) => [
      {
        id: `tl_${Date.now()}`,
        timeClock: systemTimeFormatted,
        type: 'SHOCK',
        titleFa: `تزریق اختلال دستی در ${targetNode.code}`,
        detailFa: `افت سرعت به ۱۴ km/h و افزایش طول صف ناشی از مسدودیت ناگهانی پیوند.`,
        severity: 'CRITICAL',
        nodeCode: targetNode.code
      },
      ...prev
    ]);
  }, [nodes, systemTimeFormatted]);

  // Handle What-If Scenario Apply
  const handleApplyWhatIfScenario = useCallback((scenario: WhatIfScenarioConfig) => {
    setTimeline((prev) => [
      {
        id: `tl_${Date.now()}`,
        timeClock: systemTimeFormatted,
        type: 'SHOCK',
        titleFa: `اجرای سناریوی شبیه‌سازی: ${scenario.titleFa}`,
        detailFa: scenario.descriptionFa,
        severity: 'HIGH'
      },
      ...prev
    ]);
  }, [systemTimeFormatted]);

  // Run Full Automated Demo (As explicitly requested in prompt)
  const handleRunFullDemo = useCallback(async () => {
    setIsDemoRunning(true);

    // 1. Loading Step 1
    setDemoStatusText('در حال تحلیل Flow و ساخت Graph شبکه...');
    setCurrentStep(1);
    await new Promise((r) => setTimeout(r, 900));

    // 2. Loading Step 2
    setDemoStatusText('در حال بررسی داده‌ها و کشف ناهنجاری‌های آماری...');
    setCurrentStep(2);
    await new Promise((r) => setTimeout(r, 900));

    // 3. Loading Step 3
    setDemoStatusText('در حال شناسایی امواج شوک و ترسیم نمودار فضایی-زمانی...');
    setCurrentStep(3);
    setSelectedWaveId('wave_018');
    await new Promise((r) => setTimeout(r, 1100));

    // 4. Loading Step 4
    setDemoStatusText('در حال اجرای مدل‌های پیش‌بینی چندافقی (5m, 10m, 15m, 30m)...');
    setCurrentStep(4);
    await new Promise((r) => setTimeout(r, 1100));

    // 5. Loading Step 5
    setDemoStatusText('در حال اجرای شبیه‌سازی انتشار شوک (What-If Shock Propagation)...');
    setCurrentStep(5);
    await new Promise((r) => setTimeout(r, 1200));

    // 6. Loading Step 6
    setDemoStatusText('در حال جستجوی زمان‌بندی بهینه چراغ‌ها (Signal Timing Optimization)...');
    setCurrentStep(6);
    await new Promise((r) => setTimeout(r, 1200));

    // 7. Loading Step 7
    setDemoStatusText('در حال تدوین گزارش تصمیم‌گیری عملیاتی (Operational Decision Report)...');
    handleApplyCoordinatedOptimization();
    await new Promise((r) => setTimeout(r, 800));

    setIsDemoRunning(false);
    setIsReportOpen(true);
  }, [handleApplyCoordinatedOptimization]);

  // Reset Network to initial baseline
  const handleResetNetwork = useCallback(() => {
    const fresh = generateSyntheticNetwork();
    setNodes(fresh.nodes);
    setEdges(fresh.edges);
    setWaves(fresh.waves);
    setAnomalies(fresh.anomalies);
    setHistoryPoints(fresh.historyPoints);
    setTimeline(fresh.initialTimeline);
    setSelectedNodeId('node_24');
    setSelectedWaveId('wave_018');
    setActiveShockNodeIds([]);
    setCurrentStep(1);
  }, []);

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-neutral-950 text-neutral-200 select-none">
      {/* Header & Stepper Navigation */}
      <HeaderNav
        currentStep={currentStep}
        onStepChange={(s) => setCurrentStep(s)}
        onRunFullDemo={handleRunFullDemo}
        onReset={handleResetNetwork}
        onOpenReport={() => setIsReportOpen(true)}
        isSimulating={isSimulating}
        onToggleSimulation={() => setIsSimulating(!isSimulating)}
        simulationSpeed={simulationSpeed}
        onSpeedChange={setSimulationSpeed}
        systemTime={systemTimeFormatted}
      />

      {/* Top Monochromatic Telemetry Banner */}
      <TopMetricBanner
        stats={stats}
        criticalNodesCount={nodes.filter((n) => n.status === 'CRITICAL_WAVE' || n.waveRiskScore > 75).length}
      />

      {/* Main Content Workspace Area */}
      <main className="flex-1 flex overflow-hidden relative">
        {/* VIEW 01: Interactive Network Map & Inspector */}
        {currentStep === 1 && (
          <div className="flex-1 flex h-full w-full overflow-hidden">
            <NetworkMapCanvas
              nodes={nodes}
              edges={edges}
              waves={waves}
              selectedNodeId={selectedNodeId}
              onSelectNode={(id) => setSelectedNodeId(id)}
              onInjectShockAtNode={handleInjectShockAtNode}
              activeShockNodeIds={activeShockNodeIds}
            />
            {selectedNode && (
              <IntersectionDetailDrawer
                node={selectedNode}
                onClose={() => setSelectedNodeId(null)}
                onApplyManualAdjustment={handleManualAdjustment}
                onOptimizeNode={(id) => {
                  handleManualAdjustment(id, -6, +6);
                  setCurrentStep(6);
                }}
              />
            )}
          </div>
        )}

        {/* VIEW 02: Historical Data & Anomaly Detection */}
        {currentStep === 2 && (
          <AnomalyAndHistoryView
            anomalies={anomalies}
            historyPoints={historyPoints}
            timeline={timeline}
            onSelectNodeByCode={(code) => {
              const target = nodes.find((n) => n.code === code);
              if (target) {
                setSelectedNodeId(target.id);
                setCurrentStep(1);
              }
            }}
          />
        )}

        {/* VIEW 03: Traffic Wave Detection & Time-Space Diagram */}
        {currentStep === 3 && (
          <div className="flex-1 h-full overflow-y-auto p-4 space-y-4 bg-neutral-950">
            <WaveDetectionPanel
              waves={waves}
              selectedWaveId={selectedWaveId}
              onSelectWave={(wId) => setSelectedWaveId(wId)}
              onFocusNode={(nId) => {
                setSelectedNodeId(nId);
                setCurrentStep(1);
              }}
            />
            {selectedWave && <TimeSpaceDiagram wave={selectedWave} />}
          </div>
        )}

        {/* VIEW 04: Multi-Horizon Prediction Engine & Explainability */}
        {currentStep === 4 && (
          <PredictionHorizonPanel
            horizons={predictionHorizons}
            featureImportance={featureImportance}
            modelMetrics={modelMetrics}
          />
        )}

        {/* VIEW 05: What-If Simulation & Shock Propagation Timeline */}
        {currentStep === 5 && (
          <WhatIfSimulator
            onApplyScenario={handleApplyWhatIfScenario}
            baseTotalQueueKm={stats.totalQueueLengthKm}
            baseAvgSpeedKmH={stats.averageSpeedKmH}
            onHighlightShockNodes={setActiveShockNodeIds}
          />
        )}

        {/* VIEW 06: Signal Timing Optimization & Before/After Matrix */}
        {currentStep === 6 && (
          <SignalOptimizerPanel
            optimizationData={optimizationData}
            onApplyOptimization={handleApplyCoordinatedOptimization}
            onSelectNode={(nId) => {
              setSelectedNodeId(nId);
              setCurrentStep(1);
            }}
          />
        )}

        {/* VIEW 07: Decision Report Preview */}
        {currentStep === 7 && (
          <div className="flex-1 h-full overflow-y-auto p-4 space-y-4 bg-neutral-950 flex flex-col items-center justify-center text-center">
            <div className="border border-neutral-800 bg-neutral-900 p-8 max-w-xl space-y-4 font-mono">
              <div className="font-bold text-sm text-white">گزارش تصمیم‌گیری عملیاتی آماده صدور است</div>
              <p className="text-xs text-neutral-400 font-vazir leading-relaxed">
                دستورالعمل بهینه‌سازی زمان‌بندی چراغ‌های تقاطع‌های ۲۴، ۳۱ و ۴۵ با هدف رفع موج شوک ترافیکی و کاهش ۳۰.۴٪ صف تجمعی آماده مخابره به مرکز کنترل ترافیک است.
              </p>
              <button
                onClick={() => setIsReportOpen(true)}
                className="border border-white bg-white text-black px-6 py-2 font-bold text-xs hover:bg-neutral-200 transition-colors"
              >
                مشاهده و صدور گزارش رسمی تصمیم
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Automated Demo Execution Modal / Overlay */}
      {isDemoRunning && (
        <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
          <div className="border border-white bg-neutral-950 p-6 max-w-md w-full font-mono text-xs space-y-4 text-center shadow-2xl">
            <div className="flex justify-center">
              <Loader2 className="h-7 w-7 text-white animate-spin" />
            </div>
            <div className="font-bold text-white text-sm">اجرای سناریوی جامع نمونه ترافیکی</div>
            <div className="text-neutral-300 font-vazir text-xs bg-neutral-900 p-3 border border-neutral-800">
              {demoStatusText}
            </div>
            <div className="h-1.5 w-full bg-neutral-900 border border-neutral-700 overflow-hidden">
              <div className="h-full bg-white animate-pulse" style={{ width: '80%' }}></div>
            </div>
          </div>
        </div>
      )}

      {/* Formal Operational Decision Report Modal */}
      <OperationalReportModal
        isOpen={isReportOpen}
        onClose={() => setIsReportOpen(false)}
        networkComparison={optimizationData.networkComparison}
        recommendations={optimizationData.recommendations}
        stats={stats}
        systemTime={systemTimeFormatted}
      />
    </div>
  );
}

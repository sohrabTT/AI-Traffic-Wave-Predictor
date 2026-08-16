export type NodeStatus = 'NORMAL' | 'ELEVATED' | 'CRITICAL_WAVE' | 'JAM';
export type EdgeStatus = 'FREE' | 'CONGESTED' | 'WAVE_FRONT' | 'BLOCKED';

export interface IntersectionNode {
  id: string;
  code: string;
  nameFa: string;
  x: number;
  y: number;
  flowVehH: number;
  avgSpeedKmH: number;
  queueLengthM: number;
  capacityVehH: number;
  densityVehKm: number;
  signalPhase: 'PHASE_A' | 'PHASE_B' | 'PHASE_C' | 'PHASE_D';
  cycleSec: number;
  greenSec: number;
  yellowSec: number;
  allRedSec: number;
  lanes: number;
  zoneFa: string;
  coordinates: [number, number]; // [lat, lng] approx or grid coords
  upstreamNodeIds: string[];
  downstreamNodeIds: string[];
  status: NodeStatus;
  waveRiskScore: number; // 0 to 100
  historicalSpeedKmH: number;
  lastPhaseChangeSec: number;
  detectorHealthPercent: number;
}

export interface RoadEdge {
  id: string;
  code: string;
  nameFa: string;
  fromNodeId: string;
  toNodeId: string;
  lengthM: number;
  speedLimitKmH: number;
  capacityVehH: number;
  currentFlowVehH: number;
  currentDensityVehKm: number;
  currentSpeedKmH: number;
  travelTimeSec: number;
  lanes: number;
  status: EdgeStatus;
  isBlocked?: boolean;
}

export interface TrajectoryPoint {
  nodeId: string;
  nodeNameFa: string;
  timeOffsetMin: number;
  distanceKm: number;
  estimatedQueueM: number;
  speedDropKmH: number;
  arrivalClockTime: string;
}

export interface TrafficWave {
  id: string;
  code: string;
  originNodeId: string;
  originNameFa: string;
  directionFa: string;
  currentLengthKm: number;
  propagationSpeedKmH: number; // e.g. -14 km/h backwards shockwave
  probabilityPercent: number;
  estimatedArrival: string;
  trajectory: TrajectoryPoint[];
  rootCausesFa: string[];
  intensity: number; // 0.0 to 1.0
  frontNodeIds: string[];
  affectedLanes: number;
  startTime: string;
}

export interface PredictionHorizon {
  horizonMin: 5 | 10 | 15 | 30;
  waveProbability: number;
  confidenceLow: number;
  confidenceHigh: number;
  affectedIntersectionsCount: number;
  projectedTotalQueueKm: number;
  expectedAvgSpeedKmH: number;
  networkRiskStateFa: string;
}

export interface FeatureImportanceItem {
  featureKey: string;
  featureNameFa: string;
  importanceScore: number; // 0 to 1
  category: 'FLOW' | 'QUEUE' | 'SPATIAL' | 'SIGNAL' | 'TEMPORAL';
  descriptionFa: string;
}

export interface ModelMetrics {
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  maeSpeedKmH: number;
  rmseSpeedKmH: number;
  maeQueueM: number;
  r2Score: number;
}

export type ShockEventType = 'NONE' | 'LANE_CLOSURE' | 'ACCIDENT' | 'HEAVY_RAIN' | 'SURGE_FLOW' | 'SIGNAL_FAILURE';

export interface WhatIfScenarioConfig {
  id: string;
  titleFa: string;
  shockType: ShockEventType;
  targetRoadId?: string;
  targetNodeId?: string;
  greenSplitOffsetSec: number; // -30 to +30
  flowMultiplierPercent: number; // -50% to +50%
  capacityMultiplierPercent: number; // -50% to +20%
  lanesOverride?: number;
  scenarioStartTime: string;
  descriptionFa: string;
}

export interface ShockPropagationTimelineStep {
  minute: number;
  timeLabel: string;
  affectedNodesCount: number;
  affectedNodeIds: string[];
  avgSpeedKmH: number;
  totalQueueKm: number;
  waveFrontLengthKm: number;
  stateDescriptionFa: string;
  phaseStatusFa: string;
}

export interface SignalOptimizationResult {
  nodeId: string;
  nodeCode: string;
  nodeNameFa: string;
  currentCycleSec: number;
  currentGreenSec: number;
  currentQueueM: number;
  optimizedCycleSec: number;
  optimizedGreenSec: number;
  predictedQueueM: number;
  queueReductionPercent: number;
  waveRiskBefore: number;
  waveRiskAfter: number;
  phases: {
    phaseNameFa: string;
    currentSec: number;
    optimizedSec: number;
    splitPercent: number;
  }[];
  coordinationOffsetSec: number;
  status: 'IMPROVED' | 'OPTIMAL' | 'UNCHANGED';
}

export interface NetworkOptimizationComparison {
  currentTotalQueueKm: number;
  optimizedTotalQueueKm: number;
  currentAvgSpeedKmH: number;
  optimizedAvgSpeedKmH: number;
  currentTravelTimeMin: number;
  optimizedTravelTimeMin: number;
  currentStopsPerKm: number;
  optimizedStopsPerKm: number;
  currentWaveProbabilityPercent: number;
  optimizedWaveProbabilityPercent: number;
  currentNetworkCost: number;
  optimizedNetworkCost: number;
  overallImprovementPercent: number;
}

export interface OperationalRecommendation {
  id: string;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  intersectionCode: string;
  intersectionNameFa: string;
  actionTypeFa: string;
  greenSplitChangeSec: number;
  cycleChangeSec: number;
  offsetChangeSec: number;
  predictedQueueReductionPercent: number;
  predictedWaveRiskReductionPercent: number;
  justificationFa: string;
  affectedCorridorFa: string;
  timeToActMin: number;
}

export interface AnomalyEvent {
  id: string;
  timestamp: string;
  nodeCode: string;
  nodeNameFa: string;
  metricNameFa: string;
  expectedValue: number;
  observedValue: number;
  deviationPercent: number;
  zScore: number;
  typeFa: string;
  severity: 'MODERATE' | 'SEVERE' | 'CRITICAL';
  status: 'DETECTED' | 'INVESTIGATING' | 'RESOLVED';
}

export interface HistoricalComparisonPoint {
  timeClock: string;
  todayQueueKm: number;
  baselineMondayQueueKm: number;
  todayAvgSpeed: number;
  baselineMondayAvgSpeed: number;
  differencePercent: number;
}

export interface TimelineEventItem {
  id: string;
  timeClock: string;
  type: 'DETECTION' | 'PREDICTION' | 'SHOCK' | 'OPTIMIZATION' | 'ANOMALY' | 'DISPERSION';
  titleFa: string;
  detailFa: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  nodeCode?: string;
}

export interface SystemStats {
  activeIntersections: number;
  formingWavesCount: number;
  totalQueueLengthKm: number;
  averageSpeedKmH: number;
  predictedCongestionTimeMin: number;
  networkCriticalityPercent: number;
  totalMonitoredRoads: number;
  throughputVehH: number;
}

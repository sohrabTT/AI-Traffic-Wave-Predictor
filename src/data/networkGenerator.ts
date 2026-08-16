import { IntersectionNode, RoadEdge, TrafficWave, AnomalyEvent, HistoricalComparisonPoint, TimelineEventItem } from '../types/traffic';

// Iranian Urban Junction Names / Arterial Corridors for Realistic Operational Context
const DISTRICT_NAMES_FA = [
  'شمالی - چمران / ولیعصر',
  'مرکزی - انقلاب / آزادی',
  'شرقی - رسالت / صیاد',
  'غربی - همت / ستاری',
  'جنوبی - نواب / بعثت',
  'شریانی - مدرس / حقانی',
  'حلقه‌ای - یادگار امام',
  'منطقه تجاری - مطهری / بهشتی'
];

const CORRIDOR_JUNCTION_NAMES = [
  'تقاطع میرداماد - ولیعصر',
  'تقاطع حقانی - مدرس',
  'میدان ونک - ملاصدرا',
  'چهارراه ولیعصر - انقلاب',
  'تقاطع همت - ستاری',
  'پل نصر - گیشا',
  'تقاطع چمران - جلال آل احمد',
  'میدان تجریش - شریعتی',
  'تقاطع صیاد - رسالت',
  'تقاطع یادگار امام - آزادی',
  'میدان صنعت - پاک‌نژاد',
  'تقاطع نیایش - کردستان',
  'میدان فردوسی - سپهبد قرنی',
  'تقاطع حکیم - اشرفی اصفهانی',
  'چهارراه کالج - حافظ',
  'تقاطع صدر - قیطریه',
  'تقاطع نواب - قزوین',
  'پل رسالت - سیدخندان',
  'تقاطع چمران - باقرخان',
  'میدان رسالت - هنگام',
  'تقاطع مطهری - میرزای شیرازی',
  'تقاطع بهشتی - سهروردی',
  'تقاطع آزادگان - تندگویان',
  'میدان آرژانتین - الوند',
  'تقاطع همت - شریعتی',
  'میدان شهدا - پیروزی',
  'تقاطع یادگار امام - دادمان',
  'تقاطع آبشناسان - جنت‌آباد',
  'تقاطع بسیج - محلاتی',
  'تقاطع بابایی - هنگام'
];

export function generateSyntheticNetwork(): {
  nodes: IntersectionNode[];
  edges: RoadEdge[];
  waves: TrafficWave[];
  anomalies: AnomalyEvent[];
  historyPoints: HistoricalComparisonPoint[];
  initialTimeline: TimelineEventItem[];
} {
  const nodes: IntersectionNode[] = [];
  const edges: RoadEdge[] = [];

  // Generate 108 nodes arranged across a structured arterial grid + ring highways + radial corridors
  const cols = 12;
  const rows = 9;
  const spacingX = 140;
  const spacingY = 110;
  const originX = 60;
  const originY = 50;

  let nodeIndex = 1;
  const gridMap: { [key: string]: string } = {};

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const id = `node_${nodeIndex}`;
      const code = `INT-${nodeIndex.toString().padStart(3, '0')}`;
      gridMap[`${r}_${c}`] = id;

      // Slight natural organic jitter so it looks like real surveyed urban geometry
      const jitterX = ((nodeIndex * 17) % 24) - 12;
      const jitterY = ((nodeIndex * 23) % 20) - 10;
      const x = originX + c * spacingX + jitterX;
      const y = originY + r * spacingY + jitterY;

      // Determine corridor / zone
      const zoneIdx = (r * 2 + c) % DISTRICT_NAMES_FA.length;
      const zoneFa = DISTRICT_NAMES_FA[zoneIdx];
      const nameFa = CORRIDOR_JUNCTION_NAMES[(nodeIndex - 1) % CORRIDOR_JUNCTION_NAMES.length] + ` [گلوگاه ${nodeIndex}]`;

      // Base characteristics
      const isArterialHub = (r === 3 || r === 5 || c === 4 || c === 8);
      const isCriticalBottleneck = (nodeIndex === 24 || nodeIndex === 31 || nodeIndex === 45 || nodeIndex === 62 || nodeIndex === 77);

      let flowVehH = isArterialHub ? 2200 + ((nodeIndex * 37) % 650) : 1100 + ((nodeIndex * 29) % 500);
      let avgSpeedKmH = isArterialHub ? 24 + ((nodeIndex * 11) % 18) : 38 + ((nodeIndex * 7) % 22);
      let queueLengthM = isArterialHub ? 140 + ((nodeIndex * 19) % 180) : 30 + ((nodeIndex * 13) % 70);
      let status: IntersectionNode['status'] = 'NORMAL';
      let waveRisk = isArterialHub ? 45 + ((nodeIndex * 7) % 35) : 15 + ((nodeIndex * 5) % 25);

      if (isCriticalBottleneck) {
        flowVehH = 2950;
        avgSpeedKmH = 16.5;
        queueLengthM = 385;
        status = 'CRITICAL_WAVE';
        waveRisk = 88;
      } else if (waveRisk > 60) {
        status = 'ELEVATED';
      }

      const cycleSec = isArterialHub ? 110 : 80;
      const greenSec = isArterialHub ? 48 : 36;
      const lanes = isArterialHub ? 4 : 3;

      nodes.push({
        id,
        code,
        nameFa,
        x,
        y,
        flowVehH,
        avgSpeedKmH,
        queueLengthM,
        capacityVehH: lanes * 850,
        densityVehKm: Math.round(flowVehH / Math.max(avgSpeedKmH, 10)),
        signalPhase: (['PHASE_A', 'PHASE_B', 'PHASE_C', 'PHASE_D'] as const)[nodeIndex % 4],
        cycleSec,
        greenSec,
        yellowSec: 4,
        allRedSec: 2,
        lanes,
        zoneFa,
        coordinates: [35.6892 + (r * 0.012), 51.3890 + (c * 0.015)],
        upstreamNodeIds: [],
        downstreamNodeIds: [],
        status,
        waveRiskScore: waveRisk,
        historicalSpeedKmH: avgSpeedKmH + (isCriticalBottleneck ? 15 : 4),
        lastPhaseChangeSec: (nodeIndex * 13) % 45,
        detectorHealthPercent: 96 + (nodeIndex % 5),
      });

      nodeIndex++;
    }
  }

  // Generate 270+ directional Road Edges connecting adjacent & diagonal intersections
  let edgeIndex = 1;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const uId = gridMap[`${r}_${c}`];
      if (!uId) continue;
      const uNode = nodes.find(n => n.id === uId)!;

      // Horizontal connection (East - West)
      if (c + 1 < cols) {
        const vId = gridMap[`${r}_${c + 1}`];
        if (vId) {
          const vNode = nodes.find(n => n.id === vId)!;
          const distM = Math.round(Math.hypot(uNode.x - vNode.x, uNode.y - vNode.y) * 4.2);
          const isBottleneckSegment = (uNode.code === 'INT-024' || vNode.code === 'INT-024' || uNode.code === 'INT-031');

          // Edge Eastbound
          edges.push({
            id: `edge_${edgeIndex++}`,
            code: `LNK-${edgeIndex.toString().padStart(4, '0')}`,
            nameFa: `محور ${uNode.nameFa.split(' ')[1] || 'شریانی'} به ${vNode.nameFa.split(' ')[1] || 'مرکزی'} (شرقی)`,
            fromNodeId: uId,
            toNodeId: vId,
            lengthM: distM,
            speedLimitKmH: 60,
            capacityVehH: uNode.lanes * 800,
            currentFlowVehH: Math.round(uNode.flowVehH * 0.9),
            currentDensityVehKm: Math.round(uNode.densityVehKm * 0.95),
            currentSpeedKmH: isBottleneckSegment ? 18 : uNode.avgSpeedKmH,
            travelTimeSec: Math.round((distM / 1000) / (Math.max(uNode.avgSpeedKmH, 12) / 3600)),
            lanes: uNode.lanes,
            status: isBottleneckSegment ? 'WAVE_FRONT' : (uNode.status === 'ELEVATED' ? 'CONGESTED' : 'FREE')
          });
          uNode.downstreamNodeIds.push(vId);
          vNode.upstreamNodeIds.push(uId);

          // Edge Westbound
          edges.push({
            id: `edge_${edgeIndex++}`,
            code: `LNK-${edgeIndex.toString().padStart(4, '0')}`,
            nameFa: `محور ${vNode.nameFa.split(' ')[1] || 'مرکزی'} به ${uNode.nameFa.split(' ')[1] || 'شریانی'} (غربی)`,
            fromNodeId: vId,
            toNodeId: uId,
            lengthM: distM,
            speedLimitKmH: 60,
            capacityVehH: vNode.lanes * 800,
            currentFlowVehH: Math.round(vNode.flowVehH * 0.85),
            currentDensityVehKm: Math.round(vNode.densityVehKm * 0.88),
            currentSpeedKmH: vNode.avgSpeedKmH,
            travelTimeSec: Math.round((distM / 1000) / (Math.max(vNode.avgSpeedKmH, 12) / 3600)),
            lanes: vNode.lanes,
            status: vNode.status === 'CRITICAL_WAVE' ? 'CONGESTED' : 'FREE'
          });
          vNode.downstreamNodeIds.push(uId);
          uNode.upstreamNodeIds.push(vId);
        }
      }

      // Vertical connection (North - South)
      if (r + 1 < rows) {
        const vId = gridMap[`${r + 1}_${c}`];
        if (vId) {
          const vNode = nodes.find(n => n.id === vId)!;
          const distM = Math.round(Math.hypot(uNode.x - vNode.x, uNode.y - vNode.y) * 4.6);
          const isNorthSouthWaveCorridor = (c === 4 || c === 8);

          // Edge Southbound
          edges.push({
            id: `edge_${edgeIndex++}`,
            code: `LNK-${edgeIndex.toString().padStart(4, '0')}`,
            nameFa: `بزرگراه شریانی ${uNode.code} → ${vNode.code} (جنوب‌رو)`,
            fromNodeId: uId,
            toNodeId: vId,
            lengthM: distM,
            speedLimitKmH: 70,
            capacityVehH: uNode.lanes * 850,
            currentFlowVehH: isNorthSouthWaveCorridor ? 2600 : Math.round(uNode.flowVehH * 0.8),
            currentDensityVehKm: isNorthSouthWaveCorridor ? 72 : Math.round(uNode.densityVehKm * 0.82),
            currentSpeedKmH: isNorthSouthWaveCorridor ? 21 : uNode.avgSpeedKmH,
            travelTimeSec: Math.round((distM / 1000) / (Math.max(isNorthSouthWaveCorridor ? 21 : uNode.avgSpeedKmH, 12) / 3600)),
            lanes: uNode.lanes,
            status: isNorthSouthWaveCorridor && uNode.status === 'CRITICAL_WAVE' ? 'WAVE_FRONT' : 'FREE'
          });
          uNode.downstreamNodeIds.push(vId);
          vNode.upstreamNodeIds.push(uId);

          // Edge Northbound
          edges.push({
            id: `edge_${edgeIndex++}`,
            code: `LNK-${edgeIndex.toString().padStart(4, '0')}`,
            nameFa: `بزرگراه شریانی ${vNode.code} → ${uNode.code} (شمال‌رو)`,
            fromNodeId: vId,
            toNodeId: uId,
            lengthM: distM,
            speedLimitKmH: 70,
            capacityVehH: vNode.lanes * 850,
            currentFlowVehH: Math.round(vNode.flowVehH * 0.75),
            currentDensityVehKm: Math.round(vNode.densityVehKm * 0.78),
            currentSpeedKmH: vNode.avgSpeedKmH,
            travelTimeSec: Math.round((distM / 1000) / (Math.max(vNode.avgSpeedKmH, 12) / 3600)),
            lanes: vNode.lanes,
            status: 'FREE'
          });
          vNode.downstreamNodeIds.push(uId);
          uNode.upstreamNodeIds.push(vId);
        }
      }

      // Add select diagonal links for expressway bypasses
      if (r + 1 < rows && c + 1 < cols && (r + c) % 3 === 0) {
        const vId = gridMap[`${r + 1}_${c + 1}`];
        if (vId) {
          const vNode = nodes.find(n => n.id === vId)!;
          const distM = Math.round(Math.hypot(uNode.x - vNode.x, uNode.y - vNode.y) * 4.0);
          edges.push({
            id: `edge_${edgeIndex++}`,
            code: `LNK-${edgeIndex.toString().padStart(4, '0')}`,
            nameFa: `مسیر کنارگذر سریع ${uNode.code} ↗ ${vNode.code}`,
            fromNodeId: uId,
            toNodeId: vId,
            lengthM: distM,
            speedLimitKmH: 80,
            capacityVehH: 3200,
            currentFlowVehH: 1850,
            currentDensityVehKm: 42,
            currentSpeedKmH: 48,
            travelTimeSec: Math.round((distM / 1000) / (48 / 3600)),
            lanes: 3,
            status: 'FREE'
          });
          uNode.downstreamNodeIds.push(vId);
          vNode.upstreamNodeIds.push(uId);
        }
      }
    }
  }

  // Pre-seed Realistic Identified Traffic Waves based on kinematic wave physics
  const waves: TrafficWave[] = [
    {
      id: 'wave_018',
      code: 'WAVE #018',
      originNodeId: 'node_24',
      originNameFa: 'تقاطع همت - ستاری [گلوگاه 24]',
      directionFa: 'شمال → جنوب (انتشار به عقب / Shockwave)',
      currentLengthKm: 1.8,
      propagationSpeedKmH: 14.2, // Propagation speed of back-propagating shock
      probabilityPercent: 82,
      estimatedArrival: '08:47',
      startTime: '08:15',
      intensity: 0.85,
      frontNodeIds: ['node_24', 'node_31', 'node_45', 'node_58'],
      affectedLanes: 3,
      rootCausesFa: [
        'افزایش ۱۸٪ جریان ورودی (Flow Surge) در رمپ غربی',
        'افت ناگهانی سرعت متوسط در تقاطع ۲۷ به زیر ۱۶ کیلومتر بر ساعت',
        'عدم تطابق زمان چرخه (Cycle Time) تقاطع ۲۴ با ظرفیت تخلیه',
        'انتقال پس‌زدگی صف به لینک شریانی ۲۴ ← ۳۱ (Spillback Effect)'
      ],
      trajectory: [
        { nodeId: 'node_24', nodeNameFa: 'تقاطع همت - ستاری (مبدا موج)', timeOffsetMin: 0, distanceKm: 0.0, estimatedQueueM: 385, speedDropKmH: 26, arrivalClockTime: '08:15' },
        { nodeId: 'node_31', nodeNameFa: 'تقاطع صیاد - رسالت', timeOffsetMin: 5, distanceKm: 0.6, estimatedQueueM: 490, speedDropKmH: 22, arrivalClockTime: '08:20' },
        { nodeId: 'node_45', nodeNameFa: 'پل نصر - گیشا', timeOffsetMin: 12, distanceKm: 1.3, estimatedQueueM: 610, speedDropKmH: 19, arrivalClockTime: '08:27' },
        { nodeId: 'node_58', nodeNameFa: 'چهارراه ولیعصر - انقلاب', timeOffsetMin: 21, distanceKm: 2.1, estimatedQueueM: 740, speedDropKmH: 17, arrivalClockTime: '08:36' },
        { nodeId: 'node_72', nodeNameFa: 'میدان فردوسی - سپهبد قرنی', timeOffsetMin: 32, distanceKm: 3.0, estimatedQueueM: 880, speedDropKmH: 15, arrivalClockTime: '08:47' }
      ]
    },
    {
      id: 'wave_022',
      code: 'WAVE #022',
      originNodeId: 'node_62',
      originNameFa: 'میدان رسالت - هنگام [گلوگاه 62]',
      directionFa: 'شرق → غرب (موج تراکم سینوسی)',
      currentLengthKm: 1.2,
      propagationSpeedKmH: 11.5,
      probabilityPercent: 68,
      estimatedArrival: '08:52',
      startTime: '08:22',
      intensity: 0.65,
      frontNodeIds: ['node_62', 'node_61', 'node_60'],
      affectedLanes: 3,
      rootCausesFa: [
        'کاهش تخلیه چراغ سبز در فاز اصلی تقاطع ۶۲ به میزان ۹ ثانیه',
        'تراکم متقاطع ناشی از تغییر خطوط مکرر در ورودی زیرگذر',
        'نرخ رشد صف فراتر از ۱.۸ متر بر ثانیه'
      ],
      trajectory: [
        { nodeId: 'node_62', nodeNameFa: 'میدان رسالت (مبدا)', timeOffsetMin: 0, distanceKm: 0.0, estimatedQueueM: 290, speedDropKmH: 18, arrivalClockTime: '08:22' },
        { nodeId: 'node_61', nodeNameFa: 'تقاطع باقرخان', timeOffsetMin: 8, distanceKm: 0.7, estimatedQueueM: 390, speedDropKmH: 15, arrivalClockTime: '08:30' },
        { nodeId: 'node_60', nodeNameFa: 'میدان صنعت', timeOffsetMin: 18, distanceKm: 1.5, estimatedQueueM: 520, speedDropKmH: 13, arrivalClockTime: '08:40' }
      ]
    },
    {
      id: 'wave_009',
      code: 'WAVE #009',
      originNodeId: 'node_77',
      originNameFa: 'تقاطع چمران - جلال آل احمد [گلوگاه 77]',
      directionFa: 'جنوب → شمال (موج پیش‌رونده شیفت صبح)',
      currentLengthKm: 0.9,
      propagationSpeedKmH: 9.8,
      probabilityPercent: 54,
      estimatedArrival: '08:58',
      startTime: '08:28',
      intensity: 0.52,
      frontNodeIds: ['node_77', 'node_65'],
      affectedLanes: 2,
      rootCausesFa: [
        'نوسان جریان ترافیکی با شیب ورود بالای ۲۴۰ خودرو در ۵ دقیقه',
        'عدم تطابق موج سبز با تقاطع بالادست'
      ],
      trajectory: [
        { nodeId: 'node_77', nodeNameFa: 'چمران - جلال (مبدا)', timeOffsetMin: 0, distanceKm: 0.0, estimatedQueueM: 220, speedDropKmH: 14, arrivalClockTime: '08:28' },
        { nodeId: 'node_65', nodeNameFa: 'پل نصر شمالی', timeOffsetMin: 10, distanceKm: 0.9, estimatedQueueM: 340, speedDropKmH: 12, arrivalClockTime: '08:38' }
      ]
    }
  ];

  // Anomalies detected across time series
  const anomalies: AnomalyEvent[] = [
    {
      id: 'anom_1',
      timestamp: '08:14:20',
      nodeCode: 'INT-031',
      nodeNameFa: 'تقاطع صیاد - رسالت',
      metricNameFa: 'سرعت متوسط پیوند',
      expectedValue: 42.0,
      observedValue: 21.0,
      deviationPercent: -50.0,
      zScore: 3.42,
      typeFa: 'افت شدید سرعت (Speed Breakdown)',
      severity: 'CRITICAL',
      status: 'DETECTED'
    },
    {
      id: 'anom_2',
      timestamp: '08:08:15',
      nodeCode: 'INT-024',
      nodeNameFa: 'تقاطع همت - ستاری',
      metricNameFa: 'نرخ انباشت صف (Queue Surge)',
      expectedValue: 110,
      observedValue: 385,
      deviationPercent: +250.0,
      zScore: 4.18,
      typeFa: 'انباشت غیرعادی صف قبل از تغییر فاز',
      severity: 'CRITICAL',
      status: 'DETECTED'
    },
    {
      id: 'anom_3',
      timestamp: '07:56:40',
      nodeCode: 'INT-077',
      nodeNameFa: 'تقاطع چمران - جلال آل احمد',
      metricNameFa: 'چگالی موضعی (Density)',
      expectedValue: 38,
      observedValue: 74,
      deviationPercent: +94.7,
      zScore: 2.85,
      typeFa: 'افزایش ناگهانی چگالی خودروها',
      severity: 'SEVERE',
      status: 'INVESTIGATING'
    },
    {
      id: 'anom_4',
      timestamp: '07:45:10',
      nodeCode: 'INT-062',
      nodeNameFa: 'میدان رسالت - هنگام',
      metricNameFa: 'زمان سفر پیوند (Travel Time)',
      expectedValue: 85,
      observedValue: 172,
      deviationPercent: +102.3,
      zScore: 2.95,
      typeFa: 'تاخیر مضاعف در تخلیه فاز B',
      severity: 'SEVERE',
      status: 'DETECTED'
    }
  ];

  // Historical Monday Baseline comparison points across the rush hour
  const historyPoints: HistoricalComparisonPoint[] = [
    { timeClock: '07:00', todayQueueKm: 2.1, baselineMondayQueueKm: 1.9, todayAvgSpeed: 44.5, baselineMondayAvgSpeed: 45.2, differencePercent: +10.5 },
    { timeClock: '07:15', todayQueueKm: 3.4, baselineMondayQueueKm: 2.6, todayAvgSpeed: 41.2, baselineMondayAvgSpeed: 43.1, differencePercent: +30.7 },
    { timeClock: '07:30', todayQueueKm: 5.2, baselineMondayQueueKm: 3.8, todayAvgSpeed: 38.0, baselineMondayAvgSpeed: 40.5, differencePercent: +36.8 },
    { timeClock: '07:45', todayQueueKm: 7.6, baselineMondayQueueKm: 5.1, todayAvgSpeed: 35.1, baselineMondayAvgSpeed: 38.2, differencePercent: +49.0 },
    { timeClock: '08:00', todayQueueKm: 10.1, baselineMondayQueueKm: 6.8, todayAvgSpeed: 33.4, baselineMondayAvgSpeed: 36.9, differencePercent: +48.5 },
    { timeClock: '08:15', todayQueueKm: 12.4, baselineMondayQueueKm: 8.2, todayAvgSpeed: 31.8, baselineMondayAvgSpeed: 35.4, differencePercent: +51.2 },
    { timeClock: '08:30', todayQueueKm: 14.8, baselineMondayQueueKm: 9.4, todayAvgSpeed: 29.2, baselineMondayAvgSpeed: 34.0, differencePercent: +57.4 },
    { timeClock: '08:45', todayQueueKm: 13.9, baselineMondayQueueKm: 9.1, todayAvgSpeed: 30.5, baselineMondayAvgSpeed: 34.6, differencePercent: +52.7 },
    { timeClock: '09:00', todayQueueKm: 11.2, baselineMondayQueueKm: 7.9, todayAvgSpeed: 33.0, baselineMondayAvgSpeed: 36.2, differencePercent: +41.7 }
  ];

  // Initial event timeline
  const initialTimeline: TimelineEventItem[] = [
    { id: 'tl_1', timeClock: '08:01:10', type: 'DETECTION', titleFa: 'افزایش جریان در ورودی غربی', detailFa: 'حجم ورودی تقاطع ۲۴ از مرز ۲۴۰۰ خودرو بر ساعت عبور کرد (+18%).', severity: 'LOW', nodeCode: 'INT-024' },
    { id: 'tl_2', timeClock: '08:04:30', type: 'DETECTION', titleFa: 'شتاب رشد صف در تقاطع ۲۴', detailFa: 'طول صف از ۱۸۰ متر به ۳۸۵ متر رسید؛ افت سرعت به ۱۶.۵ کیلومتر بر ساعت.', severity: 'MEDIUM', nodeCode: 'INT-024' },
    { id: 'tl_3', timeClock: '08:07:15', type: 'PREDICTION', titleFa: 'تشخیص الگوی موج شوک (Wave #018)', detailFa: 'موج شوک پس‌رونده با سرعت ۱۴.۲ کیلومتر بر ساعت و احتمال وقوع ۸۲٪ ثبت شد.', severity: 'HIGH', nodeCode: 'INT-024' },
    { id: 'tl_4', timeClock: '08:10:00', type: 'PREDICTION', titleFa: 'مدل‌سازی مسیر انتشار موج', detailFa: 'انتشار موج به سمت تقاطع ۳۱ (صیاد-رسالت) و ۴۵ (پل نصر) در ۱۲ دقیقه آینده تأیید شد.', severity: 'CRITICAL', nodeCode: 'INT-031' },
    { id: 'tl_5', timeClock: '08:12:45', type: 'OPTIMIZATION', titleFa: 'تولید برنامه بهینه‌سازی فاز چراغ‌ها', detailFa: 'افزایش ۵ ثانیه زمان سبز تقاطع ۲۴ و کاهش ۳ ثانیه تقاطع ۳۱ آماده اعمال عملیاتی است.', severity: 'HIGH', nodeCode: 'INT-024' }
  ];

  return { nodes, edges, waves, anomalies, historyPoints, initialTimeline };
}

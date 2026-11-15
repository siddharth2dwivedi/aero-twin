import { TelemetryData, KeyframeData, MatchedFeaturePair, PipelineStageInfo, AIAnnotation } from '../types';

// Total flight duration: 48 seconds, sampled at 1 Hz (49 waypoints)
export const FLIGHT_WAYPOINTS: TelemetryData[] = Array.from({ length: 49 }, (_, i) => {
  const t = i / 48; // 0 to 1
  // Flight path: smooth lawnmower/inspection perimeter loop over a 120m x 80m facility
  const angle = t * Math.PI * 2.5;
  const radiusX = 35 + Math.sin(t * Math.PI * 4) * 12;
  const radiusZ = 24 + Math.cos(t * Math.PI * 3) * 8;
  
  const x = Math.sin(angle) * radiusX;
  const z = Math.cos(angle) * radiusZ;
  // Altitude starts at 22m, climbs to 28m, descends slightly to 25m
  const altitude = 22 + Math.sin(t * Math.PI) * 7.5 + Math.sin(t * 12) * 0.4;
  
  // Calculate heading based on path tangent
  const nextT = Math.min(1, t + 0.02);
  const nextAngle = nextT * Math.PI * 2.5;
  const nextX = Math.sin(nextAngle) * (35 + Math.sin(nextT * Math.PI * 4) * 12);
  const nextZ = Math.cos(nextAngle) * (24 + Math.cos(nextT * Math.PI * 3) * 8);
  const dx = nextX - x;
  const dz = nextZ - z;
  const headingRad = Math.atan2(dx, dz);
  let headingDeg = (headingRad * 180) / Math.PI;
  if (headingDeg < 0) headingDeg += 360;

  // IMU roll (banks into turn) and pitch (nose down when accelerating)
  const roll = -Math.sin(angle * 2) * 5.2; // Bank angle
  const pitch = -2.8 + Math.cos(t * 8) * 1.5; // Slight forward tilt
  const yaw = headingDeg;

  // Ground speed ~ 4.2 m/s with natural variations
  const groundSpeed = 3.9 + Math.sin(t * 10) * 0.6;
  const satellites = 28 + (i % 4);

  // Timecode format mm:ss.ms
  const seconds = i;
  const minutes = Math.floor(seconds / 60);
  const remSec = (seconds % 60).toString().padStart(2, '0');
  const frac = ((i * 17) % 99).toString().padStart(2, '0');
  const videoTimecode = `00:${minutes.toString().padStart(2, '0')}:${remSec}.${frac}`;

  return {
    timestamp: i,
    altitude: parseFloat(altitude.toFixed(2)),
    groundSpeed: parseFloat(groundSpeed.toFixed(2)),
    heading: parseFloat(headingDeg.toFixed(1)),
    gpsFix: i > 2 ? 'RTK-Fixed' : '3D GPS',
    satellites,
    roll: parseFloat(roll.toFixed(1)),
    pitch: parseFloat(pitch.toFixed(1)),
    yaw: parseFloat(yaw.toFixed(1)),
    position: [parseFloat(x.toFixed(2)), parseFloat((altitude * 0.4).toFixed(2)), parseFloat(z.toFixed(2))],
    cameraOrientation: [-45 + Math.sin(t * 6) * 4, yaw, roll * 0.5], // Camera tilted down ~45 deg
    videoTimecode
  };
});

// Keyframes extracted from the video stream
export const MOCK_KEYFRAMES: KeyframeData[] = [
  {
    id: 'KF-001',
    frameIndex: 12,
    timestamp: 0.5,
    status: 'rejected',
    rejectionReason: 'Motion blur: 182 < 300 threshold',
    sharpness: 182,
    overlapPercent: 32,
    angularSpeed: 18.4,
    pose: { position: [-34.2, 9.1, 24.1], rotation: [-45, 12, -2], focalLengthMm: 24, sensorWidthMm: 35.9 },
    matchedFeaturesCount: 310,
    previewColor: '#94A3B8',
    description: 'Takeoff acceleration phase'
  },
  {
    id: 'KF-002',
    frameIndex: 38,
    timestamp: 1.6,
    status: 'selected',
    sharpness: 542,
    overlapPercent: 68,
    angularSpeed: 2.1,
    pose: { position: [-28.5, 9.4, 21.0], rotation: [-45, 24, -1], focalLengthMm: 24, sensorWidthMm: 35.9 },
    matchedFeaturesCount: 2480,
    previewColor: '#0284c7',
    description: 'Substation Perimeter Wall Entry'
  },
  {
    id: 'KF-003',
    frameIndex: 56,
    timestamp: 2.3,
    status: 'rejected',
    rejectionReason: 'Redundant overlap: 94.8% with KF-002',
    sharpness: 510,
    overlapPercent: 94.8,
    angularSpeed: 1.2,
    pose: { position: [-27.1, 9.5, 20.2], rotation: [-45, 26, 0], focalLengthMm: 24, sensorWidthMm: 35.9 },
    matchedFeaturesCount: 2600,
    previewColor: '#94A3B8',
    description: 'Near-duplicate hover frame'
  },
  {
    id: 'KF-004',
    frameIndex: 82,
    timestamp: 3.4,
    status: 'selected',
    sharpness: 618,
    overlapPercent: 72.4,
    angularSpeed: 3.2,
    pose: { position: [-19.8, 9.9, 15.4], rotation: [-46, 38, -3], focalLengthMm: 24, sensorWidthMm: 35.9 },
    matchedFeaturesCount: 3120,
    previewColor: '#0284c7',
    description: 'Transformer Bay 1 Overhead'
  },
  {
    id: 'KF-005',
    frameIndex: 110,
    timestamp: 4.6,
    status: 'selected',
    sharpness: 590,
    overlapPercent: 71.0,
    angularSpeed: 2.8,
    pose: { position: [-10.2, 10.4, 8.8], rotation: [-44, 52, -2], focalLengthMm: 24, sensorWidthMm: 35.9 },
    matchedFeaturesCount: 2940,
    previewColor: '#0284c7',
    description: 'Central Control Building Roof'
  },
  {
    id: 'KF-006',
    frameIndex: 135,
    timestamp: 5.6,
    status: 'rejected',
    rejectionReason: 'Excessive yaw rate: 26.5 deg/s',
    sharpness: 240,
    overlapPercent: 54,
    angularSpeed: 26.5,
    pose: { position: [-3.4, 10.8, 3.2], rotation: [-42, 78, -9], focalLengthMm: 24, sensorWidthMm: 35.9 },
    matchedFeaturesCount: 420,
    previewColor: '#94A3B8',
    description: 'Sharp waypoint turn frame'
  },
  {
    id: 'KF-007',
    frameIndex: 160,
    timestamp: 6.7,
    status: 'selected',
    sharpness: 635,
    overlapPercent: 69.5,
    angularSpeed: 3.0,
    pose: { position: [4.8, 11.2, -2.1], rotation: [-45, 95, -2], focalLengthMm: 24, sensorWidthMm: 35.9 },
    matchedFeaturesCount: 3410,
    previewColor: '#0284c7',
    description: 'Containment Embankment East'
  },
  {
    id: 'KF-008',
    frameIndex: 192,
    timestamp: 8.0,
    status: 'selected',
    sharpness: 574,
    overlapPercent: 73.2,
    angularSpeed: 2.4,
    pose: { position: [14.6, 11.5, -9.4], rotation: [-47, 112, 1], focalLengthMm: 24, sensorWidthMm: 35.9 },
    matchedFeaturesCount: 2890,
    previewColor: '#0284c7',
    description: 'Drainage Channel Outfall'
  },
  {
    id: 'KF-009',
    frameIndex: 218,
    timestamp: 9.1,
    status: 'rejected',
    rejectionReason: 'Sun glare / dynamic vehicle reflection',
    sharpness: 295,
    overlapPercent: 70.1,
    angularSpeed: 3.5,
    pose: { position: [22.1, 11.7, -15.8], rotation: [-46, 126, 2], focalLengthMm: 24, sensorWidthMm: 35.9 },
    matchedFeaturesCount: 680,
    previewColor: '#94A3B8',
    description: 'Water surface specular reflection'
  },
  {
    id: 'KF-010',
    frameIndex: 244,
    timestamp: 10.2,
    status: 'selected',
    sharpness: 660,
    overlapPercent: 70.8,
    angularSpeed: 2.2,
    pose: { position: [28.9, 11.8, -21.4], rotation: [-45, 142, 2], focalLengthMm: 24, sensorWidthMm: 35.9 },
    matchedFeaturesCount: 3650,
    previewColor: '#0284c7',
    description: 'Switchyard Gantry Array'
  },
  {
    id: 'KF-011',
    frameIndex: 275,
    timestamp: 11.5,
    status: 'selected',
    sharpness: 605,
    overlapPercent: 68.2,
    angularSpeed: 2.7,
    pose: { position: [33.4, 11.9, -15.2], rotation: [-46, 168, 3], focalLengthMm: 24, sensorWidthMm: 35.9 },
    matchedFeaturesCount: 3220,
    previewColor: '#0284c7',
    description: 'Storage Yard & Civil Depot'
  },
  {
    id: 'KF-012',
    frameIndex: 304,
    timestamp: 12.7,
    status: 'selected',
    sharpness: 642,
    overlapPercent: 72.0,
    angularSpeed: 2.0,
    pose: { position: [31.2, 11.7, -5.6], rotation: [-45, 194, 2], focalLengthMm: 24, sensorWidthMm: 35.9 },
    matchedFeaturesCount: 3580,
    previewColor: '#0284c7',
    description: 'Access Road & Culvert Crossing'
  }
];

// Matched feature keypoints between neighbouring frames KF-004 and KF-005 (Stage 4)
export const MOCK_FEATURE_MATCHES: MatchedFeaturePair[] = [
  { id: 1, ptA: [24, 32], ptB: [28, 30], confidence: 0.98 },
  { id: 2, ptA: [35, 28], ptB: [39, 26], confidence: 0.95 },
  { id: 3, ptA: [48, 42], ptB: [52, 40], confidence: 0.92 },
  { id: 4, ptA: [62, 38], ptB: [67, 35], confidence: 0.96 },
  { id: 5, ptA: [78, 45], ptB: [82, 43], confidence: 0.91 },
  { id: 6, ptA: [30, 65], ptB: [34, 62], confidence: 0.94 },
  { id: 7, ptA: [45, 72], ptB: [49, 70], confidence: 0.97 },
  { id: 8, ptA: [68, 68], ptB: [72, 65], confidence: 0.93 },
  { id: 9, ptA: [82, 80], ptB: [85, 78], confidence: 0.89 },
  { id: 10, ptA: [18, 55], ptB: [22, 53], confidence: 0.95 },
  { id: 11, ptA: [55, 52], ptB: [59, 50], confidence: 0.99 },
  { id: 12, ptA: [40, 85], ptB: [44, 83], confidence: 0.90 }
];

// 8 Pipeline Stages
export const PIPELINE_STAGES: PipelineStageInfo[] = [
  {
    id: 1,
    name: 'Input Collection & Sync',
    shortDesc: 'Drone 4K video, RTK-Fixed GNSS trajectory, and 6-DOF IMU stream aligned.',
    status: 'completed',
    duration: '1.2s',
    metrics: { 'Resolution': '3840x2160 @ 30fps', 'GNSS Fix': 'RTK-Fixed (98.4%)', 'IMU Drift': '< 0.04 deg/s' }
  },
  {
    id: 2,
    name: 'Video Decoding & Prep',
    shortDesc: 'Lens radial distortion calibration and color balance normalized via OpenCV/FFmpeg.',
    status: 'completed',
    duration: '3.4s',
    metrics: { 'Frames Decoded': 1440, 'Radial k1': '-0.0412', 'Decoded Bitrate': '92 Mbps' }
  },
  {
    id: 3,
    name: 'Adaptive Keyframe Selection',
    shortDesc: 'Blur filtering, Laplacian sharpness scoring, and overlap thresholding.',
    status: 'completed',
    duration: '2.8s',
    metrics: { 'Candidate Frames': 1440, 'Selected Keyframes': 342, 'Rejection Rate': '76.2%' }
  },
  {
    id: 4,
    name: 'Feature Detection & Matching',
    shortDesc: 'SuperPoint/SIFT descriptor matching across overlapping pairs.',
    status: 'completed',
    duration: '6.5s',
    metrics: { 'Total Keypoints': '1.24M', 'Matched Inliers': '482,150', 'Epipolar Inlier Ratio': '93.7%' }
  },
  {
    id: 5,
    name: 'Structure-from-Motion (SfM)',
    shortDesc: 'Camera poses triangulated and sparse 3D point cloud reconstructed.',
    status: 'completed',
    duration: '8.1s',
    metrics: { 'Registered Cameras': '342 / 342', 'Sparse Points': '184,200', 'Scene Radius': '145m' }
  },
  {
    id: 6,
    name: 'Sensor Fusion & Bundle Adjustment',
    shortDesc: 'Joint non-linear optimization of camera poses, 3D points, and RTK coordinates.',
    status: 'completed',
    duration: '5.2s',
    metrics: { 'Initial Reproj. Error': '1.84 px', 'Final Reproj. Error': '0.62 px', 'RMSE Reduction': '66.3%' }
  },
  {
    id: 7,
    name: 'Dense Multi-View Reconstruction',
    shortDesc: 'Depth map fusion, Poisson surface meshing, and high-res texture projection.',
    status: 'completed',
    duration: '14.8s',
    metrics: { 'Dense Point Count': '6,842,000', 'Mesh Triangles': '1,280,400', 'Texture Res': '8192x8192' }
  },
  {
    id: 8,
    name: 'Quality & Georeference Verification',
    shortDesc: 'Confidence heatmap analysis, shadow/specular flagging, and coordinate verification.',
    status: 'completed',
    duration: '2.1s',
    metrics: { 'Mean Confidence': '94.2%', 'Low-Conf Zones': 2, 'Absolute Georef Error': '2.4 cm' }
  }
];

// AI Flags / Defects on the model with 3D positions for Fly-To animations
export const AI_INSPECTION_FLAGS: AIAnnotation[] = [
  {
    id: 'FLAG-01',
    title: 'Containment Wall Shear Fracture',
    type: 'damage',
    severity: 'high',
    position: [6.2, 2.1, -1.8],
    description: 'Longitudinal structural fracture detected along reinforced flood containment wall.',
    measurements: 'Length: 4.82m | Aperture: 14mm | Depth: ~42mm',
    confidence: 0.94
  },
  {
    id: 'FLAG-02',
    title: 'Substation Gantry Roof Slope Variance',
    type: 'anomaly',
    severity: 'medium',
    position: [-10.5, 4.2, 9.1],
    description: 'Local roof deflection exceeding 6% design tolerance, indicating ponding hazard.',
    measurements: 'Deflection: 58mm | Area: 12.4 m²',
    confidence: 0.88
  },
  {
    id: 'FLAG-03',
    title: 'Drainage Embankment Scour & Undercut',
    type: 'hazard',
    severity: 'high',
    position: [16.8, 1.2, -8.7],
    description: 'Active hydraulic erosion undercutting the eastern masonry retaining foot.',
    measurements: 'Scour Volume: ~3.2 m³ | Slump Angle: 38°',
    confidence: 0.92
  },
  {
    id: 'FLAG-04',
    title: 'Low-Confidence Zone: Water Surface Reflection',
    type: 'elevation',
    severity: 'low',
    position: [24.0, 0.4, -16.2],
    description: 'Specular water glare caused stereo matching uncertainty. Flagged for secondary pass.',
    measurements: 'Area: 48.6 m² | Stereo Confidence: 32%',
    confidence: 0.32
  }
];


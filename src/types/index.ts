export type GPSFixType = '2D GPS' | '3D GPS' | 'RTK-Float' | 'RTK-Fixed' | 'PPK';

export interface TelemetryData {
  timestamp: number; // in seconds from start
  altitude: number; // meters
  groundSpeed: number; // m/s
  heading: number; // degrees 0-360
  gpsFix: GPSFixType;
  satellites: number;
  roll: number; // degrees
  pitch: number; // degrees
  yaw: number; // degrees
  position: [number, number, number]; // [x, y, z] in 3D coordinate space
  cameraOrientation: [number, number, number]; // pitch, yaw, roll
  videoTimecode: string; // e.g. "00:01:24.16"
}

export type KeyframeStatus = 'selected' | 'rejected';

export interface KeyframeData {
  id: string;
  frameIndex: number;
  timestamp: number;
  status: KeyframeStatus;
  rejectionReason?: string;
  sharpness: number; // Laplacian variance score
  overlapPercent: number; // % overlap with previous keyframe
  angularSpeed: number; // deg/s
  pose: {
    position: [number, number, number];
    rotation: [number, number, number]; // pitch, yaw, roll
    focalLengthMm: number;
    sensorWidthMm: number;
  };
  matchedFeaturesCount: number;
  thumbnailUrl?: string;
  previewColor: string;
  description: string;
}

export interface MatchedFeaturePair {
  id: number;
  ptA: [number, number]; // [x, y] in % of frame 1 (0 to 100)
  ptB: [number, number]; // [x, y] in % of frame 2 (0 to 100)
  confidence: number;
}

export interface PipelineStageInfo {
  id: number;
  name: string;
  shortDesc: string;
  status: 'completed' | 'processing' | 'pending' | 'idle';
  duration: string;
  metrics: { [key: string]: string | number };
}

export interface AIAnnotation {
  id: string;
  title: string;
  type: 'damage' | 'anomaly' | 'elevation' | 'hazard';
  severity: 'low' | 'medium' | 'high';
  position: [number, number, number];
  description: string;
  measurements?: string;
  confidence: number;
}

export interface LayerVisibility {
  terrain: boolean;
  denseCloud: boolean;
  mesh: boolean;
  textured: boolean;
  flightPath: boolean;
  cameras: boolean;
  confidenceHeatmap: boolean;
  annotations: boolean;
}

export type MotionMode = 'standard' | 'reduced';


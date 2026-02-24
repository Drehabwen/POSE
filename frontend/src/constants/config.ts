export const API_BASE_URL = 'http://localhost:8001';

export const API_TIMEOUT = 30000;

export const POSE_CONFIG = {
  MIN_CONFIDENCE: 0.5,
  SAMPLE_RATE_MS: 100,
  MAX_IMAGE_WIDTH: 1920,
  MAX_IMAGE_HEIGHT: 1080,
};

export const ANGLE_THRESHOLDS = {
  neck: { normal: 10, mild: 20, moderate: 30 },
  shoulder: { normal: 3, mild: 6, moderate: 10 },
  spine: { normal: 170, mild: 160, moderate: 150 },
  pelvic: { normal: 5, mild: 10, moderate: 15 },
};

export const SCREEN_NAMES = {
  HOME: 'Home',
  CAMERA: 'Camera',
  RESULT: 'Result',
  HISTORY: 'History',
} as const;

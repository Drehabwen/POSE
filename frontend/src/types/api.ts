export interface Keypoint {
  name: string;
  x: number;
  y: number;
  confidence: number;
}

export interface AnalyzeRequest {
  keypoints: Keypoint[];
  image_width: number;
  image_height: number;
  options?: {
    include_3d?: boolean;
    detail_level?: 'basic' | 'detailed';
  };
}

export interface AnalyzeResponse {
  success: boolean;
  angles: {
    neck_angle: number;
    shoulder_level_angle: number;
    spine_curvature: number;
    pelvic_tilt: number;
    knee_angle_left: number;
    knee_angle_right: number;
  };
  score: number;
  suggestion: string;
  issues: Array<{
    type: string;
    severity: 'low' | 'medium' | 'high';
    description: string;
  }>;
  meta: {
    analysis_time_ms: number;
    model_version: string;
  };
}

export interface HistoryItem {
  id: string;
  timestamp: string;
  score: number;
  issues_count: number;
  preview_keypoints: number[];
}

export interface HistoryResponse {
  items: HistoryItem[];
  total: number;
  page: number;
  limit: number;
}

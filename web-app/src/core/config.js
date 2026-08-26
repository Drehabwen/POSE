var Config = {
    API_BASE_URL: 'http://localhost:8088',
    VIDEO_WIDTH: 1280,
    VIDEO_HEIGHT: 720,
    MODEL_COMPLEXITY: 1,
    MIN_DETECTION_CONFIDENCE: 0.5,
    MIN_TRACKING_CONFIDENCE: 0.5,
    
    ANGLE_THRESHOLDS: {
        neck: { normal: 15, warning: 25, danger: 35 },
        shoulder: { normal: 5, warning: 10, danger: 15 },
        spine: { normal: 10, warning: 20, danger: 30 },
        pelvic: { normal: 5, warning: 10, danger: 15 }
    },
    
    LANDMARK_NAMES: [
        'nose', 'left_eye_inner', 'left_eye', 'left_eye_outer',
        'right_eye_inner', 'right_eye', 'right_eye_outer',
        'left_ear', 'right_ear', 'mouth_left', 'mouth_right',
        'left_shoulder', 'right_shoulder', 'left_elbow', 'right_elbow',
        'left_wrist', 'right_wrist', 'left_pinky', 'right_pinky',
        'left_index', 'right_index', 'left_thumb', 'right_thumb',
        'left_hip', 'right_hip', 'left_knee', 'right_knee',
        'left_ankle', 'right_ankle', 'left_heel', 'right_heel',
        'left_foot_index', 'right_foot_index'
    ],
    
    POSE_CONNECTIONS: [
        [11, 12], [11, 13], [13, 15], [12, 14], [14, 16],
        [11, 23], [12, 24], [23, 24], [23, 25], [24, 26],
        [25, 27], [26, 28], [27, 29], [28, 30], [29, 31], [30, 32]
    ]
};

window.Config = Config;

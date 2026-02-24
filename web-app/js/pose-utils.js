const POSE_CONNECTIONS = [
    [0, 1], [1, 2], [2, 3], [3, 7], [0, 4], [4, 5], [5, 6], [6, 8],
    [9, 10], [11, 12], [11, 13], [13, 15], [15, 17], [15, 19], [15, 21],
    [17, 19], [12, 14], [14, 16], [16, 18], [16, 20], [16, 22],
    [18, 20], [11, 23], [12, 24], [23, 24],
    [23, 25], [25, 27], [27, 29], [29, 31], [31, 27],
    [24, 26], [26, 28], [28, 30], [30, 32], [32, 28]
];

const LANDMARK_NAMES = [
    'nose', 'left_eye_inner', 'left_eye', 'left_eye_outer',
    'right_eye_inner', 'right_eye', 'right_eye_outer',
    'left_ear', 'right_ear', 'mouth_left', 'mouth_right',
    'left_shoulder', 'right_shoulder', 'left_elbow', 'right_elbow',
    'left_wrist', 'right_wrist', 'left_pinky', 'right_pinky',
    'left_index', 'right_index', 'left_thumb', 'right_thumb',
    'left_hip', 'right_hip', 'left_knee', 'right_knee',
    'left_ankle', 'right_ankle', 'left_heel', 'right_heel',
    'left_foot_index', 'right_foot_index'
];

function getLandmarkName(index) {
    return LANDMARK_NAMES[index] || 'landmark_' + index;
}

function calculateAngles(landmarks) {
    var getPoint = function(name) {
        var kp = landmarks.find(function(l) { return l.name === name; });
        return kp ? { x: kp.x, y: kp.y } : null;
    };

    var nose = getPoint('nose');
    var leftShoulder = getPoint('left_shoulder');
    var rightShoulder = getPoint('right_shoulder');
    var leftHip = getPoint('left_hip');
    var rightHip = getPoint('right_hip');

    var neckAngle = 0;
    if (nose && leftShoulder && rightShoulder) {
        var shoulderMid = {
            x: (leftShoulder.x + rightShoulder.x) / 2,
            y: (leftShoulder.y + rightShoulder.y) / 2
        };
        var dx = nose.x - shoulderMid.x;
        var dy = nose.y - shoulderMid.y;
        neckAngle = Math.abs(Math.atan2(dx, dy) * 180 / Math.PI);
    }

    var shoulderAngle = 0;
    if (leftShoulder && rightShoulder) {
        shoulderAngle = Math.abs(Math.atan2(
            rightShoulder.y - leftShoulder.y,
            rightShoulder.x - leftShoulder.x
        ) * 180 / Math.PI);
    }

    var spineAngle = 180;
    if (nose && leftShoulder && rightShoulder && leftHip && rightHip) {
        var shoulderMid = {
            x: (leftShoulder.x + rightShoulder.x) / 2,
            y: (leftShoulder.y + rightShoulder.y) / 2
        };
        var hipMid = {
            x: (leftHip.x + rightHip.x) / 2,
            y: (leftHip.y + rightHip.y) / 2
        };
        var dx = shoulderMid.x - hipMid.x;
        var dy = shoulderMid.y - hipMid.y;
        spineAngle = 180 - Math.abs(Math.atan2(dx, dy) * 180 / Math.PI);
    }

    var pelvicAngle = 0;
    if (leftHip && rightHip) {
        pelvicAngle = Math.abs(Math.atan2(
            rightHip.y - leftHip.y,
            rightHip.x - leftHip.x
        ) * 180 / Math.PI);
    }

    return {
        neck_angle: Math.round(neckAngle * 10) / 10,
        shoulder_level_angle: Math.round(shoulderAngle * 10) / 10,
        spine_curvature: Math.round(spineAngle * 10) / 10,
        pelvic_tilt: Math.round(pelvicAngle * 10) / 10
    };
}

function getAngleStatus(type, value) {
    var thresholds = {
        neck: { normal: 10, warning: 20 },
        shoulder: { normal: 3, warning: 6 },
        spine: { normal: 170, warning: 160 },
        pelvic: { normal: 5, warning: 10 }
    };

    var t = thresholds[type];
    if (!t) return 'normal';

    if (type === 'spine') {
        if (value >= t.normal) return 'normal';
        if (value >= t.warning) return 'warning';
        return 'danger';
    }

    if (value <= t.normal) return 'normal';
    if (value <= t.warning) return 'warning';
    return 'danger';
}

window.PoseUtils = {
    POSE_CONNECTIONS: POSE_CONNECTIONS,
    LANDMARK_NAMES: LANDMARK_NAMES,
    getLandmarkName: getLandmarkName,
    calculateAngles: calculateAngles,
    getAngleStatus: getAngleStatus
};

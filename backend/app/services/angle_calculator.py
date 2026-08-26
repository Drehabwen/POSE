import math
from typing import List, Dict, Tuple


def calculate_angle(point_a: Tuple[float, float], point_b: Tuple[float, float]) -> float:
    """Calculate angle between two points in degrees."""
    dx = point_b[0] - point_a[0]
    dy = point_b[1] - point_a[1]
    angle = math.degrees(math.atan2(dy, dx))
    return abs(angle)


def calculate_three_point_angle(
    point_a: Tuple[float, float],
    point_b: Tuple[float, float],
    point_c: Tuple[float, float]
) -> float:
    """Calculate angle at point_b formed by three points."""
    vector_ba = (point_a[0] - point_b[0], point_a[1] - point_b[1])
    vector_bc = (point_c[0] - point_b[0], point_c[1] - point_b[1])
    
    dot_product = vector_ba[0] * vector_bc[0] + vector_ba[1] * vector_bc[1]
    magnitude_ba = math.sqrt(vector_ba[0]**2 + vector_ba[1]**2)
    magnitude_bc = math.sqrt(vector_bc[0]**2 + vector_bc[1]**2)
    
    if magnitude_ba == 0 or magnitude_bc == 0:
        return 0
    
    cos_angle = dot_product / (magnitude_ba * magnitude_bc)
    cos_angle = max(-1, min(1, cos_angle))
    angle = math.degrees(math.acos(cos_angle))
    
    return angle


def get_keypoint_by_name(keypoints: List[Dict], name: str) -> Tuple[float, float]:
    """Get keypoint coordinates by name."""
    for kp in keypoints:
        if kp.get('name') == name:
            return (kp.get('x', 0), kp.get('y', 0))
    return (0, 0)


def calculate_neck_angle(keypoints: List[Dict]) -> float:
    """Calculate head forward tilt angle."""
    left_shoulder = get_keypoint_by_name(keypoints, 'left_shoulder')
    right_shoulder = get_keypoint_by_name(keypoints, 'right_shoulder')
    nose = get_keypoint_by_name(keypoints, 'nose')
    
    shoulder_mid = ((left_shoulder[0] + right_shoulder[0]) / 2,
                    (left_shoulder[1] + right_shoulder[1]) / 2)
    
    angle = calculate_three_point_angle(
        (nose[0], nose[1] - 0.1),
        nose,
        shoulder_mid
    )
    
    return round(angle, 1)


def calculate_shoulder_angle(keypoints: List[Dict]) -> float:
    """Calculate shoulder level angle."""
    left_shoulder = get_keypoint_by_name(keypoints, 'left_shoulder')
    right_shoulder = get_keypoint_by_name(keypoints, 'right_shoulder')
    
    angle = calculate_angle(left_shoulder, right_shoulder)
    
    return round(angle, 1)


def calculate_spine_curvature(keypoints: List[Dict]) -> float:
    """Calculate spine curvature angle."""
    nose = get_keypoint_by_name(keypoints, 'nose')
    left_shoulder = get_keypoint_by_name(keypoints, 'left_shoulder')
    right_shoulder = get_keypoint_by_name(keypoints, 'right_shoulder')
    left_hip = get_keypoint_by_name(keypoints, 'left_hip')
    right_hip = get_keypoint_by_name(keypoints, 'right_hip')
    
    shoulder_mid = ((left_shoulder[0] + right_shoulder[0]) / 2,
                    (left_shoulder[1] + right_shoulder[1]) / 2)
    hip_mid = ((left_hip[0] + right_hip[0]) / 2,
               (left_hip[1] + right_hip[1]) / 2)
    
    angle = calculate_three_point_angle(nose, shoulder_mid, hip_mid)
    
    return round(angle, 1)


def calculate_pelvic_tilt(keypoints: List[Dict]) -> float:
    """Calculate pelvic tilt angle."""
    left_hip = get_keypoint_by_name(keypoints, 'left_hip')
    right_hip = get_keypoint_by_name(keypoints, 'right_hip')
    
    angle = calculate_angle(left_hip, right_hip)
    
    return round(angle, 1)


def calculate_front_view(keypoints: List[Dict]) -> Dict:
    """Calculate front view metrics using relative proportions (B方案).
    
    diff% = (left - right) / ((left + right) / 2) * 100
    """
    left_shoulder = get_keypoint_by_name(keypoints, 'left_shoulder')
    right_shoulder = get_keypoint_by_name(keypoints, 'right_shoulder')
    left_hip = get_keypoint_by_name(keypoints, 'left_hip')
    right_hip = get_keypoint_by_name(keypoints, 'right_hip')
    nose = get_keypoint_by_name(keypoints, 'nose')
    
    def calc_diff_percent(left_val, right_val):
        avg = (left_val + right_val) / 2
        if avg == 0:
            return 0
        return round((left_val - right_val) / avg * 100, 2)
    
    shoulder_diff = calc_diff_percent(left_shoulder[1], right_shoulder[1])
    hip_diff = calc_diff_percent(left_hip[1], right_hip[1])
    
    shoulder_center = (left_shoulder[0] + right_shoulder[0]) / 2
    head_offset = round((nose[0] - shoulder_center), 2)
    
    return {
        "shoulder": {
            "left": round(left_shoulder[1], 2),
            "right": round(right_shoulder[1], 2),
            "diff": shoulder_diff,
            "unit": "%"
        },
        "hip": {
            "left": round(left_hip[1], 2),
            "right": round(right_hip[1], 2),
            "diff": hip_diff,
            "unit": "%"
        },
        "head": {
            "offset": head_offset,
            "unit": "pixel"
        }
    }


def calculate_side_view(keypoints: List[Dict]) -> Dict:
    """Calculate side view metrics (angles)."""
    return {
        "neck": {
            "angle": calculate_neck_angle(keypoints),
            "unit": "degree"
        },
        "spine": {
            "angle": calculate_spine_curvature(keypoints),
            "unit": "degree"
        },
        "hip": {
            "angle": calculate_pelvic_tilt(keypoints),
            "unit": "degree"
        }
    }


def calculate_all_angles(keypoints: List[Dict]) -> Dict[str, float]:
    """Calculate all posture angles."""
    return {
        'neck_angle': calculate_neck_angle(keypoints),
        'shoulder_level_angle': calculate_shoulder_angle(keypoints),
        'spine_curvature': calculate_spine_curvature(keypoints),
        'pelvic_tilt': calculate_pelvic_tilt(keypoints),
        'knee_angle_left': 0,
        'knee_angle_right': 0,
    }


def calculate_all_views(keypoints: List[Dict]) -> Dict:
    """Calculate all view metrics."""
    return {
        'front_view': calculate_front_view(keypoints),
        'side_view': calculate_side_view(keypoints),
    }

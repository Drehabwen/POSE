import time
import uuid
import json
from typing import Dict, List, Any
from app.services.angle_calculator import calculate_all_angles
from app.services.llm_service import generate_suggestion, calculate_score


def analyze_pose(keypoints: List[Dict], image_width: int, image_height: int) -> Dict[str, Any]:
    """Analyze pose and return results."""
    start_time = int(time.time() * 1000)
    
    angles = calculate_all_angles(keypoints)
    
    issues = detect_issues(angles)
    
    score = calculate_score(angles)
    
    suggestion = ""
    
    analysis_time = int(time.time() * 1000) - start_time
    
    return {
        "success": True,
        "angles": angles,
        "score": score,
        "suggestion": suggestion,
        "issues": issues,
        "meta": {
            "analysis_time_ms": analysis_time,
            "model_version": "1.0.0"
        }
    }


def detect_issues(angles: Dict[str, float]) -> List[Dict[str, str]]:
    """Detect posture issues based on angles."""
    issues = []
    
    neck_angle = angles.get('neck_angle', 0)
    if neck_angle > 30:
        issues.append({
            "type": "head_forward",
            "severity": "high",
            "description": f"头部前倾严重 ({neck_angle}°)，建议及时矫正"
        })
    elif neck_angle > 20:
        issues.append({
            "type": "head_forward",
            "severity": "medium",
            "description": f"头部存在中度前倾 ({neck_angle}°)"
        })
    elif neck_angle > 10:
        issues.append({
            "type": "head_forward",
            "severity": "low",
            "description": f"头部存在轻度前倾 ({neck_angle}°)"
        })
    
    shoulder_angle = abs(angles.get('shoulder_level_angle', 0))
    if shoulder_angle > 10:
        issues.append({
            "type": "shoulder_uneven",
            "severity": "high",
            "description": f"肩部高低差异明显 ({shoulder_angle}°)"
        })
    elif shoulder_angle > 6:
        issues.append({
            "type": "shoulder_uneven",
            "severity": "medium",
            "description": f"肩部存在一定高低差异 ({shoulder_angle}°)"
        })
    elif shoulder_angle > 3:
        issues.append({
            "type": "shoulder_uneven",
            "severity": "low",
            "description": f"肩部轻微不对称 ({shoulder_angle}°)"
        })
    
    spine_angle = angles.get('spine_curvature', 180)
    spine_deviation = abs(180 - spine_angle)
    if spine_deviation > 30:
        issues.append({
            "type": "spine_curvature",
            "severity": "high",
            "description": f"脊柱曲度异常 ({spine_angle}°)"
        })
    elif spine_deviation > 20:
        issues.append({
            "type": "spine_curvature",
            "severity": "medium",
            "description": f"脊柱存在一定弯曲 ({spine_angle}°)"
        })
    elif spine_deviation > 10:
        issues.append({
            "type": "spine_curvature",
            "severity": "low",
            "description": f"脊柱轻微偏离中立位 ({spine_angle}°)"
        })
    
    pelvic_angle = abs(angles.get('pelvic_tilt', 0))
    if pelvic_angle > 15:
        issues.append({
            "type": "pelvic_tilt",
            "severity": "high",
            "description": f"骨盆倾斜明显 ({pelvic_angle}°)"
        })
    elif pelvic_angle > 10:
        issues.append({
            "type": "pelvic_tilt",
            "severity": "medium",
            "description": f"骨盆存在一定倾斜 ({pelvic_angle}°)"
        })
    elif pelvic_angle > 5:
        issues.append({
            "type": "pelvic_tilt",
            "severity": "low",
            "description": f"骨盆轻微倾斜 ({pelvic_angle}°)"
        })
    
    return issues

import sys
import os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

import pytest
from app.services.pose_analyzer import analyze_pose, detect_issues
from app.services.llm_service import calculate_score, get_status_description, get_fallback_suggestion


class TestPoseAnalyzer:
    """Test pose analysis functions."""

    def test_analyze_pose_normal_posture(self):
        """Test pose analysis with normal posture."""
        keypoints = [
            {"name": "nose", "x": 0.5, "y": 0.1, "confidence": 0.9},
            {"name": "left_shoulder", "x": 0.4, "y": 0.3, "confidence": 0.9},
            {"name": "right_shoulder", "x": 0.6, "y": 0.3, "confidence": 0.9},
            {"name": "left_hip", "x": 0.4, "y": 0.6, "confidence": 0.9},
            {"name": "right_hip", "x": 0.6, "y": 0.6, "confidence": 0.9},
        ]
        result = analyze_pose(keypoints, 1280, 720)
        
        assert result["success"] is True
        assert "angles" in result
        assert "score" in result
        assert "issues" in result
        assert "meta" in result
        assert 1 <= result["score"] <= 10

    def test_analyze_pose_empty_keypoints(self):
        """Test pose analysis with empty keypoints."""
        result = analyze_pose([], 1280, 720)
        
        assert result["success"] is True
        assert result["score"] >= 1

    def test_analyze_pose_returns_angles(self):
        """Test that analyze_pose returns all required angles."""
        keypoints = [
            {"name": "nose", "x": 0.5, "y": 0.1},
            {"name": "left_shoulder", "x": 0.4, "y": 0.3},
            {"name": "right_shoulder", "x": 0.6, "y": 0.3},
            {"name": "left_hip", "x": 0.4, "y": 0.6},
            {"name": "right_hip", "x": 0.6, "y": 0.6},
        ]
        result = analyze_pose(keypoints, 1280, 720)
        
        assert "neck_angle" in result["angles"]
        assert "shoulder_level_angle" in result["angles"]
        assert "spine_curvature" in result["angles"]
        assert "pelvic_tilt" in result["angles"]

    def test_analyze_pose_meta_info(self):
        """Test that meta information is included."""
        keypoints = [{"name": "nose", "x": 0.5, "y": 0.1}]
        result = analyze_pose(keypoints, 1280, 720)
        
        assert "analysis_time_ms" in result["meta"]
        assert "model_version" in result["meta"]


class TestDetectIssues:
    """Test issue detection."""

    def test_detect_no_issues_normal_posture(self):
        """Test no issues detected for normal posture."""
        angles = {
            "neck_angle": 5.0,
            "shoulder_level_angle": 1.0,
            "spine_curvature": 178.0,
            "pelvic_tilt": 2.0
        }
        issues = detect_issues(angles)
        assert len(issues) == 0

    def test_detect_head_forward_high(self):
        """Test high severity head forward detection."""
        angles = {"neck_angle": 35.0, "shoulder_level_angle": 0, 
                  "spine_curvature": 180, "pelvic_tilt": 0}
        issues = detect_issues(angles)
        
        head_issue = next((i for i in issues if i["type"] == "head_forward"), None)
        assert head_issue is not None
        assert head_issue["severity"] == "high"

    def test_detect_head_forward_medium(self):
        """Test medium severity head forward detection."""
        angles = {"neck_angle": 25.0, "shoulder_level_angle": 0,
                  "spine_curvature": 180, "pelvic_tilt": 0}
        issues = detect_issues(angles)
        
        head_issue = next((i for i in issues if i["type"] == "head_forward"), None)
        assert head_issue is not None
        assert head_issue["severity"] == "medium"

    def test_detect_head_forward_low(self):
        """Test low severity head forward detection."""
        angles = {"neck_angle": 15.0, "shoulder_level_angle": 0,
                  "spine_curvature": 180, "pelvic_tilt": 0}
        issues = detect_issues(angles)
        
        head_issue = next((i for i in issues if i["type"] == "head_forward"), None)
        assert head_issue is not None
        assert head_issue["severity"] == "low"

    def test_detect_shoulder_uneven(self):
        """Test shoulder uneven detection."""
        angles = {"neck_angle": 0, "shoulder_level_angle": 12.0,
                  "spine_curvature": 180, "pelvic_tilt": 0}
        issues = detect_issues(angles)
        
        shoulder_issue = next((i for i in issues if i["type"] == "shoulder_uneven"), None)
        assert shoulder_issue is not None

    def test_detect_spine_curvature(self):
        """Test spine curvature detection."""
        angles = {"neck_angle": 0, "shoulder_level_angle": 0,
                  "spine_curvature": 140.0, "pelvic_tilt": 0}
        issues = detect_issues(angles)
        
        spine_issue = next((i for i in issues if i["type"] == "spine_curvature"), None)
        assert spine_issue is not None
        assert spine_issue["severity"] == "high"

    def test_detect_pelvic_tilt(self):
        """Test pelvic tilt detection."""
        angles = {"neck_angle": 0, "shoulder_level_angle": 0,
                  "spine_curvature": 180, "pelvic_tilt": 20.0}
        issues = detect_issues(angles)
        
        pelvic_issue = next((i for i in issues if i["type"] == "pelvic_tilt"), None)
        assert pelvic_issue is not None

    def test_detect_multiple_issues(self):
        """Test detection of multiple issues."""
        angles = {"neck_angle": 35.0, "shoulder_level_angle": 12.0,
                  "spine_curvature": 140.0, "pelvic_tilt": 20.0}
        issues = detect_issues(angles)
        
        assert len(issues) >= 4


class TestLLMService:
    """Test LLM service functions."""

    def test_calculate_score_perfect(self):
        """Test score calculation for perfect posture."""
        angles = {
            "neck_angle": 0,
            "shoulder_level_angle": 0,
            "spine_curvature": 180,
            "pelvic_tilt": 0
        }
        score = calculate_score(angles)
        assert score == 10

    def test_calculate_score_minimum(self):
        """Test score calculation returns minimum 1."""
        angles = {
            "neck_angle": 50,
            "shoulder_level_angle": 20,
            "spine_curvature": 100,
            "pelvic_tilt": 30
        }
        score = calculate_score(angles)
        assert score >= 1

    def test_calculate_score_neck_penalty(self):
        """Test score penalty for neck angle."""
        angles = {"neck_angle": 30, "shoulder_level_angle": 0,
                  "spine_curvature": 180, "pelvic_tilt": 0}
        score = calculate_score(angles)
        assert score < 10

    def test_get_status_description_normal(self):
        """Test status description for normal values."""
        thresholds = {"normal": 10, "mild": 20, "moderate": 30}
        status = get_status_description(5, thresholds)
        assert status == "正常"

    def test_get_status_description_mild(self):
        """Test status description for mild deviation."""
        thresholds = {"normal": 10, "mild": 20, "moderate": 30}
        status = get_status_description(15, thresholds)
        assert status == "轻度异常"

    def test_get_status_description_moderate(self):
        """Test status description for moderate deviation."""
        thresholds = {"normal": 10, "mild": 20, "moderate": 30}
        status = get_status_description(25, thresholds)
        assert status == "中度异常"

    def test_get_status_description_severe(self):
        """Test status description for severe deviation."""
        thresholds = {"normal": 10, "mild": 20, "moderate": 30}
        status = get_status_description(35, thresholds)
        assert status == "重度异常"

    def test_get_fallback_suggestion_good(self):
        """Test fallback suggestion for good posture."""
        angles = {"neck_angle": 5, "shoulder_level_angle": 1,
                  "spine_curvature": 178, "pelvic_tilt": 2}
        issues = []
        
        suggestion = get_fallback_suggestion(angles, issues)
        assert "综合评分" in suggestion
        assert "良好" in suggestion

    def test_get_fallback_suggestion_needs_improvement(self):
        """Test fallback suggestion for poor posture."""
        angles = {"neck_angle": 35, "shoulder_level_angle": 15,
                  "spine_curvature": 150, "pelvic_tilt": 20}
        issues = [{"type": "head_forward", "severity": "high", "description": "头部前倾"}]
        
        suggestion = get_fallback_suggestion(angles, issues)
        assert "综合评分" in suggestion
        assert "改善" in suggestion or "建议" in suggestion


if __name__ == "__main__":
    pytest.main([__file__, "-v"])

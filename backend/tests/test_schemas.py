import sys
import os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

import pytest
from app.models.schemas import Keypoint, AnalyzeRequest, AnalyzeResponse, AnalyzeOptions


class TestSchemas:
    """Test Pydantic schemas for request/response validation."""

    def test_keypoint_creation(self):
        """Test Keypoint model creation."""
        kp = Keypoint(name="nose", x=0.5, y=0.3, confidence=0.9)
        assert kp.name == "nose"
        assert kp.x == 0.5
        assert kp.y == 0.3
        assert kp.confidence == 0.9

    def test_keypoint_valid_range(self):
        """Test Keypoint validates x, y, confidence range."""
        kp = Keypoint(name="test", x=0.0, y=1.0, confidence=0.5)
        assert kp.x >= 0 and kp.x <= 1
        assert kp.y >= 0 and kp.y <= 1

    def test_keypoint_invalid_range_x(self):
        """Test Keypoint rejects x outside valid range."""
        with pytest.raises(Exception):
            Keypoint(name="test", x=1.5, y=0.5, confidence=0.9)

    def test_keypoint_invalid_range_y(self):
        """Test Keypoint rejects y outside valid range."""
        with pytest.raises(Exception):
            Keypoint(name="test", x=0.5, y=-0.5, confidence=0.9)

    def test_analyze_request_creation(self):
        """Test AnalyzeRequest model creation."""
        keypoints = [
            Keypoint(name="nose", x=0.5, y=0.1, confidence=0.9),
            Keypoint(name="left_shoulder", x=0.4, y=0.3, confidence=0.9),
            Keypoint(name="right_shoulder", x=0.6, y=0.3, confidence=0.9),
            Keypoint(name="left_hip", x=0.4, y=0.6, confidence=0.9),
            Keypoint(name="right_hip", x=0.6, y=0.6, confidence=0.9),
        ]
        request = AnalyzeRequest(
            keypoints=keypoints,
            image_width=1280,
            image_height=720
        )
        assert len(request.keypoints) == 5
        assert request.image_width == 1280
        assert request.image_height == 720

    def test_analyze_request_with_options(self):
        """Test AnalyzeRequest with optional options."""
        keypoints = [Keypoint(name="nose", x=0.5, y=0.1, confidence=0.9)]
        options = AnalyzeOptions(include_3d=True, detail_level="detailed")
        request = AnalyzeRequest(
            keypoints=keypoints,
            image_width=1280,
            image_height=720,
            options=options
        )
        assert request.options.include_3d is True
        assert request.options.detail_level == "detailed"

    def test_analyze_response_structure(self):
        """Test AnalyzeResponse has required fields."""
        response = AnalyzeResponse(
            success=True,
            angles={
                "neck_angle": 180.0,
                "shoulder_level_angle": 5.0,
                "spine_curvature": 175.0,
                "pelvic_tilt": 3.0,
                "knee_angle_left": 170.0,
                "knee_angle_right": 170.0
            },
            score=8,
            suggestion="保持良好",
            issues=[],
            meta={
                "analysis_time_ms": 10,
                "model_version": "1.0.0"
            }
        )
        assert response.success is True
        assert 1 <= response.score <= 10

    def test_analyze_response_with_issues(self):
        """Test AnalyzeResponse with issues."""
        from app.models.schemas import Issue
        
        issue = Issue(type="head_forward", severity="high", description="头部前倾")
        response = AnalyzeResponse(
            success=True,
            angles={"neck_angle": 180.0, "shoulder_level_angle": 0.0, 
                   "spine_curvature": 180.0, "pelvic_tilt": 0.0,
                   "knee_angle_left": 0, "knee_angle_right": 0},
            score=5,
            suggestion="建议改善",
            issues=[issue],
            meta={"analysis_time_ms": 5, "model_version": "1.0.0"}
        )
        assert len(response.issues) == 1
        assert response.issues[0].severity == "high"


if __name__ == "__main__":
    pytest.main([__file__, "-v"])

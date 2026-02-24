import sys
import os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

import pytest
import math
from app.services.angle_calculator import (
    calculate_angle,
    calculate_three_point_angle,
    get_keypoint_by_name,
    calculate_neck_angle,
    calculate_shoulder_angle,
    calculate_spine_curvature,
    calculate_pelvic_tilt,
    calculate_all_angles
)


class TestAngleCalculator:
    """Test angle calculation functions."""

    def test_calculate_angle_horizontal(self):
        """Test angle calculation for horizontal line."""
        angle = calculate_angle((0, 0), (1, 0))
        assert angle == 0.0

    def test_calculate_angle_vertical(self):
        """Test angle calculation for vertical line."""
        angle = calculate_angle((0, 0), (0, 1))
        assert abs(angle - 90.0) < 0.1

    def test_calculate_angle_diagonal(self):
        """Test angle calculation for diagonal line."""
        angle = calculate_angle((0, 0), (1, 1))
        assert abs(angle - 45.0) < 0.1

    def test_calculate_three_point_angle_right(self):
        """Test three point angle for right angle (90 degrees)."""
        angle = calculate_three_point_angle((0, 0), (0, 1), (1, 1))
        assert abs(angle - 90.0) < 0.1

    def test_calculate_three_point_angle_straight(self):
        """Test three point angle for straight line (180 degrees)."""
        angle = calculate_three_point_angle((0, 0), (0.5, 0), (1, 0))
        assert abs(angle - 180.0) < 0.1

    def test_calculate_three_point_angle_zero(self):
        """Test three point angle when points overlap."""
        angle = calculate_three_point_angle((0, 0), (0, 0), (1, 1))
        assert angle == 0.0

    def test_get_keypoint_by_name_found(self):
        """Test getting keypoint by name."""
        keypoints = [
            {"name": "nose", "x": 0.5, "y": 0.1},
            {"name": "left_shoulder", "x": 0.4, "y": 0.3}
        ]
        result = get_keypoint_by_name(keypoints, "nose")
        assert result == (0.5, 0.1)

    def test_get_keypoint_by_name_not_found(self):
        """Test getting keypoint that doesn't exist."""
        keypoints = [{"name": "nose", "x": 0.5, "y": 0.1}]
        result = get_keypoint_by_name(keypoints, "missing")
        assert result == (0, 0)

    def test_calculate_neck_angle_normal(self):
        """Test neck angle calculation with normal posture."""
        keypoints = [
            {"name": "nose", "x": 0.5, "y": 0.1},
            {"name": "left_shoulder", "x": 0.4, "y": 0.3},
            {"name": "right_shoulder", "x": 0.6, "y": 0.3}
        ]
        angle = calculate_neck_angle(keypoints)
        assert 0 <= angle <= 180

    def test_calculate_neck_angle_empty(self):
        """Test neck angle with empty keypoints."""
        angle = calculate_neck_angle([])
        assert angle == 0.0

    def test_calculate_shoulder_angle_level(self):
        """Test shoulder angle for level shoulders."""
        keypoints = [
            {"name": "left_shoulder", "x": 0.4, "y": 0.3},
            {"name": "right_shoulder", "x": 0.6, "y": 0.3}
        ]
        angle = calculate_shoulder_angle(keypoints)
        assert angle == 0.0

    def test_calculate_shoulder_angle_tilted(self):
        """Test shoulder angle for tilted shoulders."""
        keypoints = [
            {"name": "left_shoulder", "x": 0.4, "y": 0.3},
            {"name": "right_shoulder", "x": 0.6, "y": 0.35}
        ]
        angle = calculate_shoulder_angle(keypoints)
        assert angle > 0

    def test_calculate_spine_curvature_normal(self):
        """Test spine curvature with normal posture."""
        keypoints = [
            {"name": "nose", "x": 0.5, "y": 0.1},
            {"name": "left_shoulder", "x": 0.4, "y": 0.3},
            {"name": "right_shoulder", "x": 0.6, "y": 0.3},
            {"name": "left_hip", "x": 0.4, "y": 0.6},
            {"name": "right_hip", "x": 0.6, "y": 0.6}
        ]
        angle = calculate_spine_curvature(keypoints)
        assert 0 <= angle <= 180

    def test_calculate_pelvic_tilt_level(self):
        """Test pelvic tilt for level hips."""
        keypoints = [
            {"name": "left_hip", "x": 0.4, "y": 0.6},
            {"name": "right_hip", "x": 0.6, "y": 0.6}
        ]
        angle = calculate_pelvic_tilt(keypoints)
        assert angle == 0.0

    def test_calculate_pelvic_tilt_tilted(self):
        """Test pelvic tilt for tilted hips."""
        keypoints = [
            {"name": "left_hip", "x": 0.4, "y": 0.6},
            {"name": "right_hip", "x": 0.6, "y": 0.65}
        ]
        angle = calculate_pelvic_tilt(keypoints)
        assert angle > 0

    def test_calculate_all_angles_complete(self):
        """Test calculating all angles at once."""
        keypoints = [
            {"name": "nose", "x": 0.5, "y": 0.1},
            {"name": "left_shoulder", "x": 0.4, "y": 0.3},
            {"name": "right_shoulder", "x": 0.6, "y": 0.3},
            {"name": "left_hip", "x": 0.4, "y": 0.6},
            {"name": "right_hip", "x": 0.6, "y": 0.6}
        ]
        angles = calculate_all_angles(keypoints)
        
        assert "neck_angle" in angles
        assert "shoulder_level_angle" in angles
        assert "spine_curvature" in angles
        assert "pelvic_tilt" in angles
        assert "knee_angle_left" in angles
        assert "knee_angle_right" in angles
        assert angles["knee_angle_left"] == 0
        assert angles["knee_angle_right"] == 0


class TestAngleEdgeCases:
    """Test edge cases for angle calculations."""

    def test_zero_magnitude(self):
        """Test with zero magnitude vectors."""
        angle = calculate_three_point_angle((0, 0), (0, 0), (1, 1))
        assert angle == 0.0

    def test_calculate_angle_negative_coordinates(self):
        """Test angle with negative coordinates."""
        angle = calculate_angle((-1, -1), (0, 0))
        assert 0 <= angle <= 90

    def test_get_keypoint_missing_fields(self):
        """Test keypoint with missing x/y fields."""
        keypoints = [{"name": "nose"}]
        result = get_keypoint_by_name(keypoints, "nose")
        assert result == (0, 0)


if __name__ == "__main__":
    pytest.main([__file__, "-v"])

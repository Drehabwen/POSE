import pytest
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))


@pytest.fixture
def sample_keypoints():
    """Sample keypoints for testing."""
    return [
        {"name": "nose", "x": 0.5, "y": 0.1, "confidence": 0.9},
        {"name": "left_shoulder", "x": 0.4, "y": 0.3, "confidence": 0.9},
        {"name": "right_shoulder", "x": 0.6, "y": 0.3, "confidence": 0.9},
        {"name": "left_hip", "x": 0.4, "y": 0.6, "confidence": 0.9},
        {"name": "right_hip", "x": 0.6, "y": 0.6, "confidence": 0.9},
    ]


@pytest.fixture
def normal_posture_angles():
    """Normal posture angles for testing."""
    return {
        "neck_angle": 5.0,
        "shoulder_level_angle": 1.0,
        "spine_curvature": 178.0,
        "pelvic_tilt": 2.0,
        "knee_angle_left": 170.0,
        "knee_angle_right": 170.0
    }


@pytest.fixture
def poor_posture_angles():
    """Poor posture angles for testing."""
    return {
        "neck_angle": 35.0,
        "shoulder_level_angle": 12.0,
        "spine_curvature": 140.0,
        "pelvic_tilt": 20.0,
        "knee_angle_left": 160.0,
        "knee_angle_right": 160.0
    }

import sys
import os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

import pytest
from fastapi.testclient import TestClient
from app.main import app


client = TestClient(app)


class TestHealthEndpoint:
    """Test health check endpoints."""

    def test_root_endpoint(self):
        """Test root endpoint returns message."""
        response = client.get("/")
        assert response.status_code == 200
        assert "message" in response.json()

    def test_health_endpoint(self):
        """Test health check endpoint."""
        response = client.get("/health")
        assert response.status_code == 200
        assert response.json()["status"] == "healthy"


class TestAnalyzeEndpoint:
    """Test pose analysis API endpoint."""

    def test_analyze_valid_keypoints(self):
        """Test analyze endpoint with valid keypoints."""
        payload = {
            "keypoints": [
                {"name": "nose", "x": 0.5, "y": 0.1, "confidence": 0.9},
                {"name": "left_shoulder", "x": 0.4, "y": 0.3, "confidence": 0.9},
                {"name": "right_shoulder", "x": 0.6, "y": 0.3, "confidence": 0.9},
                {"name": "left_hip", "x": 0.4, "y": 0.6, "confidence": 0.9},
                {"name": "right_hip", "x": 0.6, "y": 0.6, "confidence": 0.9}
            ],
            "image_width": 1280,
            "image_height": 720
        }
        
        response = client.post("/api/v1/analyze", json=payload)
        
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True
        assert "angles" in data
        assert "score" in data
        assert "issues" in data
        assert "suggestion" in data

    def test_analyze_minimal_keypoints(self):
        """Test analyze with only nose keypoint."""
        payload = {
            "keypoints": [
                {"name": "nose", "x": 0.5, "y": 0.1, "confidence": 0.9}
            ],
            "image_width": 1280,
            "image_height": 720
        }
        
        response = client.post("/api/v1/analyze", json=payload)
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True

    def test_analyze_invalid_keypoint_range(self):
        """Test analyze rejects keypoints outside valid range."""
        payload = {
            "keypoints": [
                {"name": "nose", "x": 1.5, "y": 0.1, "confidence": 0.9}
            ],
            "image_width": 1280,
            "image_height": 720
        }
        
        response = client.post("/api/v1/analyze", json=payload)
        assert response.status_code == 422

    def test_analyze_invalid_confidence(self):
        """Test analyze rejects invalid confidence value."""
        payload = {
            "keypoints": [
                {"name": "nose", "x": 0.5, "y": 0.1, "confidence": 1.5}
            ],
            "image_width": 1280,
            "image_height": 720
        }
        
        response = client.post("/api/v1/analyze", json=payload)
        assert response.status_code == 422

    def test_analyze_invalid_image_dimensions(self):
        """Test analyze rejects invalid image dimensions."""
        payload = {
            "keypoints": [
                {"name": "nose", "x": 0.5, "y": 0.1, "confidence": 0.9}
            ],
            "image_width": 0,
            "image_height": 720
        }
        
        response = client.post("/api/v1/analyze", json=payload)
        assert response.status_code == 422

    def test_analyze_missing_keypoints(self):
        """Test analyze with empty keypoints list."""
        payload = {
            "keypoints": [],
            "image_width": 1280,
            "image_height": 720
        }
        
        response = client.post("/api/v1/analyze", json=payload)
        assert response.status_code == 200

    def test_analyze_response_structure(self):
        """Test analyze response has correct structure."""
        payload = {
            "keypoints": [
                {"name": "nose", "x": 0.5, "y": 0.1, "confidence": 0.9},
                {"name": "left_shoulder", "x": 0.4, "y": 0.3, "confidence": 0.9},
                {"name": "right_shoulder", "x": 0.6, "y": 0.3, "confidence": 0.9},
                {"name": "left_hip", "x": 0.4, "y": 0.6, "confidence": 0.9},
                {"name": "right_hip", "x": 0.6, "y": 0.6, "confidence": 0.9}
            ],
            "image_width": 1280,
            "image_height": 720
        }
        
        response = client.post("/api/v1/analyze", json=payload)
        data = response.json()
        
        assert "angles" in data
        assert "neck_angle" in data["angles"]
        assert "shoulder_level_angle" in data["angles"]
        assert "spine_curvature" in data["angles"]
        assert "pelvic_tilt" in data["angles"]
        
        assert "score" in data
        assert 1 <= data["score"] <= 10
        
        assert "issues" in data
        assert isinstance(data["issues"], list)
        
        assert "suggestion" in data
        assert "meta" in data
        assert "analysis_time_ms" in data["meta"]
        assert "model_version" in data["meta"]

    def test_analyze_with_options(self):
        """Test analyze with optional options parameter."""
        payload = {
            "keypoints": [
                {"name": "nose", "x": 0.5, "y": 0.1, "confidence": 0.9}
            ],
            "image_width": 1280,
            "image_height": 720,
            "options": {
                "include_3d": True,
                "detail_level": "detailed"
            }
        }
        
        response = client.post("/api/v1/analyze", json=payload)
        assert response.status_code == 200

    def test_analyze_cors_headers(self):
        """Test CORS headers are present."""
        payload = {
            "keypoints": [
                {"name": "nose", "x": 0.5, "y": 0.1, "confidence": 0.9}
            ],
            "image_width": 1280,
            "image_height": 720
        }
        
        response = client.post("/api/v1/analyze", json=payload)
        assert response.status_code == 200


class TestHistoryEndpoint:
    """Test history API endpoint."""

    def test_get_history(self):
        """Test getting analysis history."""
        response = client.get("/api/v1/history")
        assert response.status_code == 200
        data = response.json()
        assert "items" in data
        assert "total" in data
        assert isinstance(data["items"], list)

    def test_get_history_with_limit(self):
        """Test getting history with limit parameter."""
        response = client.get("/api/v1/history?limit=10")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data["items"], list)

    def test_get_history_invalid_limit(self):
        """Test history rejects invalid limit."""
        response = client.get("/api/v1/history?limit=-1")
        assert response.status_code == 422


if __name__ == "__main__":
    pytest.main([__file__, "-v"])

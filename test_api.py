import urllib.request
import json

data = {
    "keypoints": [
        {"name": "nose", "x": 0.5, "y": 0.1, "z": 0, "confidence": 0.9},
        {"name": "left_shoulder", "x": 0.4, "y": 0.3, "z": 0, "confidence": 0.9},
        {"name": "right_shoulder", "x": 0.6, "y": 0.3, "z": 0, "confidence": 0.9},
        {"name": "left_hip", "x": 0.4, "y": 0.6, "z": 0, "confidence": 0.9},
        {"name": "right_hip", "x": 0.6, "y": 0.6, "z": 0, "confidence": 0.9}
    ],
    "image_width": 1280,
    "image_height": 720
}

req = urllib.request.Request(
    'http://localhost:8001/api/v1/analyze',
    data=json.dumps(data).encode('utf-8'),
    headers={'Content-Type': 'application/json'}
)

try:
    with urllib.request.urlopen(req) as response:
        print(f"Status: {response.status}")
        print(f"Response: {response.read().decode('utf-8')}")
except urllib.error.HTTPError as e:
    print(f"Error: {e.code} - {e.read().decode('utf-8')}")

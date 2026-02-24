$body = @{
    keypoints = @(
        @{name="nose"; x=0.5; y=0.1; z=0; confidence=0.9},
        @{name="left_shoulder"; x=0.4; y=0.3; z=0; confidence=0.9},
        @{name="right_shoulder"; x=0.6; y=0.3; z=0; confidence=0.9},
        @{name="left_hip"; x=0.4; y=0.6; z=0; confidence=0.9},
        @{name="right_hip"; x=0.6; y=0.6; z=0; confidence=0.9}
    )
    image_width = 1280
    image_height = 720
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:8001/api/v1/analyze" -Method Post -Body $body -ContentType "application/json"

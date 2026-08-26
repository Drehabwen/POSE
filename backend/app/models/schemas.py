from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field


class Keypoint(BaseModel):
    name: str
    x: float = Field(ge=0, le=1)
    y: float = Field(ge=0, le=1)
    confidence: float = Field(ge=0, le=1)


class AnalyzeOptions(BaseModel):
    include_3d: bool = False
    detail_level: str = "basic"


class AnalyzeRequest(BaseModel):
    keypoints: List[Keypoint]
    image_width: int = Field(gt=0, le=4096)
    image_height: int = Field(gt=0, le=4096)
    options: Optional[AnalyzeOptions] = None


class AngleData(BaseModel):
    neck_angle: float
    shoulder_level_angle: float
    spine_curvature: float
    pelvic_tilt: float
    knee_angle_left: float = 0
    knee_angle_right: float = 0


class Issue(BaseModel):
    type: str
    severity: str = Field(pattern="^(low|medium|high)$")
    description: str


class AnalysisMeta(BaseModel):
    analysis_time_ms: int
    model_version: str


class AnalyzeResponse(BaseModel):
    success: bool = True
    angles: AngleData
    score: int = Field(ge=1, le=10)
    suggestion: str
    issues: List[Issue] = []
    meta: AnalysisMeta
    front_view: Optional[Dict[str, Any]] = None
    side_view: Optional[Dict[str, Any]] = None


class HistoryItem(BaseModel):
    id: str
    timestamp: str
    score: int
    issues_count: int
    preview_keypoints: List[float]


class HistoryResponse(BaseModel):
    items: List[HistoryItem]
    total: int
    page: int
    limit: int


class HealthStatus(BaseModel):
    status: str
    version: str
    uptime_seconds: int
    services: Dict[str, bool]

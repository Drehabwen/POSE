import time
from fastapi import APIRouter, HTTPException
from app.models.schemas import AnalyzeRequest, AnalyzeResponse
from app.services.pose_analyzer import analyze_pose
from app.services.angle_calculator import calculate_all_views
from app.services.llm_service import generate_suggestion
from app.services.database import create_record

router = APIRouter()


@router.post("/analyze", response_model=AnalyzeResponse)
async def analyze(request: AnalyzeRequest):
    """Analyze pose and return results with LLM suggestion."""
    try:
        keypoints_data = [kp.model_dump() for kp in request.keypoints]
        
        result = analyze_pose(
            keypoints_data,
            request.image_width,
            request.image_height
        )
        
        views = calculate_all_views(keypoints_data)
        
        suggestion = await generate_suggestion(result["angles"], result["issues"])
        result["suggestion"] = suggestion
        
        create_record(
            keypoints=keypoints_data,
            angles=result["angles"],
            score=result["score"],
            suggestion=result["suggestion"],
            issues=result["issues"],
            meta=result["meta"],
            front_view=views.get("front_view"),
            side_view=views.get("side_view"),
            reserved={}
        )
        
        result["front_view"] = views.get("front_view")
        result["side_view"] = views.get("side_view")
        
        return AnalyzeResponse(**result)
        
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

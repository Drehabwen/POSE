from fastapi import APIRouter, HTTPException, Query
from app.services.database import get_records, get_record_by_id, delete_record

router = APIRouter()


@router.get("/history")
async def get_history(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
):
    """Get analysis history."""
    try:
        return get_records(page=page, limit=limit)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch history: {str(e)}")


@router.get("/history/{record_id}")
async def get_history_detail(record_id: str):
    """Get detailed analysis record."""
    record = get_record_by_id(record_id)
    if not record:
        raise HTTPException(status_code=404, detail="Record not found")
    return record


@router.delete("/history/{record_id}")
async def delete_history(record_id: str):
    """Delete analysis record."""
    success = delete_record(record_id)
    if not success:
        raise HTTPException(status_code=404, detail="Record not found")
    return {"message": "Record deleted successfully"}

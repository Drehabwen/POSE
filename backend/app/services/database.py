import os
import json
import uuid
from datetime import datetime
from typing import List, Dict, Optional

DATA_FILE = "analysis_records.json"


def load_records() -> List[Dict]:
    if not os.path.exists(DATA_FILE):
        return []
    with open(DATA_FILE, "r", encoding="utf-8") as f:
        return json.load(f)


def save_records(records: List[Dict]) -> None:
    with open(DATA_FILE, "w", encoding="utf-8") as f:
        json.dump(records, f, ensure_ascii=False, indent=2)


def create_record(
    keypoints: List[Dict],
    angles: Dict,
    score: int,
    suggestion: str,
    issues: List[Dict],
    meta: Dict
) -> Dict:
    records = load_records()
    record = {
        "id": str(uuid.uuid4()),
        "created_at": datetime.utcnow().isoformat(),
        "keypoints": keypoints,
        "angles": angles,
        "score": score,
        "suggestion": suggestion,
        "issues": issues,
        "meta": meta,
    }
    records.append(record)
    save_records(records)
    return record


def get_records(page: int = 1, limit: int = 10) -> Dict:
    records = load_records()
    records.sort(key=lambda x: x["created_at"], reverse=True)
    total = len(records)
    start = (page - 1) * limit
    end = start + limit
    items = []
    for r in records[start:end]:
        items.append({
            "id": r["id"],
            "timestamp": r["created_at"],
            "score": r["score"],
            "issues_count": len(r.get("issues", [])),
            "preview_keypoints": [],
        })
    return {"items": items, "total": total, "page": page, "limit": limit}


def get_record_by_id(record_id: str) -> Optional[Dict]:
    records = load_records()
    for r in records:
        if r["id"] == record_id:
            return r
    return None


def delete_record(record_id: str) -> bool:
    records = load_records()
    for i, r in enumerate(records):
        if r["id"] == record_id:
            records.pop(i)
            save_records(records)
            return True
    return False

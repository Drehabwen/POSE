import os
import json
import uuid
from datetime import datetime
from typing import List, Dict, Optional
from sqlalchemy import create_engine, Column, String, Integer, Text, DateTime
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

Base = declarative_base()

DATA_FILE = "analysis_records.json"

SQLITE_DB = "pose.db"

engine = create_engine(f"sqlite:///{SQLITE_DB}", connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class AnalysisRecord(Base):
    __tablename__ = "analysis_records"
    
    id = Column(String, primary_key=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    keypoints_json = Column(Text, nullable=False)
    angles_json = Column(Text, nullable=False)
    score = Column(Integer, nullable=False)
    suggestion = Column(Text)
    issues_json = Column(Text)
    meta_json = Column(Text)
    front_view_json = Column(Text)
    side_view_json = Column(Text)
    reserved_json = Column(Text)


def init_db():
    Base.metadata.create_all(bind=engine)


init_db()


def create_record(
    keypoints: List[Dict],
    angles: Dict,
    score: int,
    suggestion: str,
    issues: List[Dict],
    meta: Dict,
    front_view: Dict = None,
    side_view: Dict = None,
    reserved: Dict = None
) -> Dict:
    db = SessionLocal()
    try:
        record = AnalysisRecord(
            id=str(uuid.uuid4()),
            created_at=datetime.utcnow(),
            keypoints_json=json.dumps(keypoints),
            angles_json=json.dumps(angles),
            score=score,
            suggestion=suggestion,
            issues_json=json.dumps(issues),
            meta_json=json.dumps(meta),
            front_view_json=json.dumps(front_view) if front_view else None,
            side_view_json=json.dumps(side_view) if side_view else None,
            reserved_json=json.dumps(reserved) if reserved else None,
        )
        db.add(record)
        db.commit()
        db.refresh(record)
        return {
            "id": record.id,
            "created_at": record.created_at.isoformat(),
            "keypoints": keypoints,
            "angles": angles,
            "score": score,
            "suggestion": suggestion,
            "issues": issues,
            "meta": meta,
            "front_view": front_view,
            "side_view": side_view,
            "reserved": reserved,
        }
    finally:
        db.close()


def get_records(page: int = 1, limit: int = 10) -> Dict:
    db = SessionLocal()
    try:
        total = db.query(AnalysisRecord).count()
        offset = (page - 1) * limit
        records = db.query(AnalysisRecord).order_by(
            AnalysisRecord.created_at.desc()
        ).offset(offset).limit(limit).all()
        
        items = []
        for r in records:
            items.append({
                "id": r.id,
                "timestamp": r.created_at.isoformat(),
                "score": r.score,
                "issues_count": len(json.loads(r.issues_json)) if r.issues_json else 0,
                "preview_keypoints": [],
            })
        return {"items": items, "total": total, "page": page, "limit": limit}
    finally:
        db.close()


def get_record_by_id(record_id: str) -> Optional[Dict]:
    db = SessionLocal()
    try:
        record = db.query(AnalysisRecord).filter(AnalysisRecord.id == record_id).first()
        if not record:
            return None
        return {
            "id": record.id,
            "timestamp": record.created_at.isoformat(),
            "keypoints": json.loads(record.keypoints_json),
            "angles": json.loads(record.angles_json),
            "score": record.score,
            "suggestion": record.suggestion,
            "issues": json.loads(record.issues_json) if record.issues_json else [],
            "meta": json.loads(record.meta_json) if record.meta_json else {},
            "front_view": json.loads(record.front_view_json) if record.front_view_json else {},
            "side_view": json.loads(record.side_view_json) if record.side_view_json else {},
            "reserved": json.loads(record.reserved_json) if record.reserved_json else {},
        }
    finally:
        db.close()


def delete_record(record_id: str) -> bool:
    db = SessionLocal()
    try:
        record = db.query(AnalysisRecord).filter(AnalysisRecord.id == record_id).first()
        if not record:
            return False
        db.delete(record)
        db.commit()
        return True
    finally:
        db.close()

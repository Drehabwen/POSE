from sqlalchemy import Column, String, Integer, Float, Text, DateTime, create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os
from datetime import datetime

Base = declarative_base()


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
    user_id = Column(String)
    deleted_at = Column(DateTime, nullable=True)


DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./pose.db")

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    Base.metadata.create_all(bind=engine)

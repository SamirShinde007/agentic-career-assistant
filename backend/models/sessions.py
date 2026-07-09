from sqlalchemy import Column, Integer, String, Text, DateTime, JSON
from sqlalchemy.sql import func
from database import Base


class ResumeSession(Base):
    """Stores uploaded resume analysis results."""
    __tablename__ = "resume_sessions"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String(100), unique=True, index=True)
    filename = Column(String(255))
    raw_text = Column(Text)
    analysis_result = Column(JSON)
    created_at = Column(DateTime, server_default=func.now())


class InterviewSession(Base):
    """Stores interview session history."""
    __tablename__ = "interview_sessions"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String(100), index=True)
    role = Column(String(100))
    experience_level = Column(String(50))
    messages = Column(JSON)  # list of {role, content}
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())


class CareerSession(Base):
    """Stores career guidance session results."""
    __tablename__ = "career_sessions"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String(100), index=True)
    skills = Column(Text)
    goals = Column(Text)
    guidance_result = Column(JSON)
    created_at = Column(DateTime, server_default=func.now())

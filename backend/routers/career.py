import uuid
from fastapi import APIRouter, HTTPException, Depends
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session
from pydantic import BaseModel

from database import get_db
from models.sessions import CareerSession
from agents.career_agent import get_career_guidance

router = APIRouter(prefix="/api/career", tags=["Career"])


class CareerGuidanceRequest(BaseModel):
    skills: str
    experience_years: int
    current_role: str
    target_role: str
    goals: str


@router.post("/guidance")
async def career_guidance_endpoint(
    request: CareerGuidanceRequest,
    db: Session = Depends(get_db),
):
    """
    Generate personalized career guidance with skill gap analysis,
    learning roadmap, and salary insights.
    """
    try:
        guidance = await get_career_guidance(
            skills=request.skills,
            experience_years=request.experience_years,
            current_role=request.current_role,
            target_role=request.target_role,
            goals=request.goals,
        )
    except Exception as e:
        raise HTTPException(500, f"Career guidance generation failed: {str(e)}")

    session_id = str(uuid.uuid4())
    db_session = CareerSession(
        session_id=session_id,
        skills=request.skills,
        goals=request.goals,
        guidance_result=guidance,
    )
    db.add(db_session)
    db.commit()

    return JSONResponse(
        content={
            "session_id": session_id,
            "guidance": guidance,
        }
    )


@router.get("/session/{session_id}")
async def get_career_session(session_id: str, db: Session = Depends(get_db)):
    """Retrieve a previous career guidance session."""
    db_session = (
        db.query(CareerSession)
        .filter(CareerSession.session_id == session_id)
        .first()
    )
    if not db_session:
        raise HTTPException(404, "Career session not found.")

    return JSONResponse(
        content={
            "session_id": db_session.session_id,
            "skills": db_session.skills,
            "goals": db_session.goals,
            "guidance": db_session.guidance_result,
        }
    )

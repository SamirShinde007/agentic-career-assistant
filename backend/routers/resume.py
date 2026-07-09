import uuid
from fastapi import APIRouter, UploadFile, File, Form, HTTPException, Depends
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session
from pydantic import BaseModel

from database import get_db
from models.sessions import ResumeSession
from services.file_parser import extract_text
from agents.resume_agent import analyze_resume, match_job

router = APIRouter(prefix="/api/resume", tags=["Resume"])


class JobMatchRequest(BaseModel):
    session_id: str
    job_description: str


@router.post("/analyze")
async def analyze_resume_endpoint(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    """
    Upload a PDF or DOCX resume for AI-powered analysis.
    Returns ATS score, section feedback, and improvement suggestions.
    """
    # Validate file type
    allowed = {".pdf", ".docx", ".doc"}
    suffix = "." + file.filename.rsplit(".", 1)[-1].lower()
    if suffix not in allowed:
        raise HTTPException(400, "Only PDF and DOCX files are supported.")

    # Extract text
    file_bytes = await file.read()
    try:
        raw_text = extract_text(file_bytes, file.filename)
    except ValueError as e:
        raise HTTPException(400, str(e))

    if len(raw_text.strip()) < 50:
        raise HTTPException(400, "Could not extract readable text from the file.")

    # Generate AI analysis
    try:
        analysis = await analyze_resume(raw_text)
    except Exception as e:
        raise HTTPException(500, f"AI analysis failed: {str(e)}")

    # Save to DB
    session_id = str(uuid.uuid4())
    db_session = ResumeSession(
        session_id=session_id,
        filename=file.filename,
        raw_text=raw_text[:10000],
        analysis_result=analysis,
    )
    db.add(db_session)
    db.commit()


    return JSONResponse(
        content={
            "session_id": session_id,
            "filename": file.filename,
            "analysis": analysis,
        }
    )


@router.post("/job-match")
async def job_match_endpoint(
    request: JobMatchRequest,
    db: Session = Depends(get_db),
):
    """
    Match a previously uploaded resume against a job description.
    """
    # Retrieve resume from DB
    db_session = (
        db.query(ResumeSession)
        .filter(ResumeSession.session_id == request.session_id)
        .first()
    )
    if not db_session:
        raise HTTPException(404, "Resume session not found. Please upload your resume first.")

    try:
        match_result = await match_job(db_session.raw_text, request.job_description)
    except Exception as e:
        raise HTTPException(500, f"Job match analysis failed: {str(e)}")

    return JSONResponse(content={"match": match_result})


@router.get("/history/{session_id}")
async def get_resume_history(session_id: str, db: Session = Depends(get_db)):
    """Retrieve a previously analyzed resume session."""
    db_session = (
        db.query(ResumeSession)
        .filter(ResumeSession.session_id == session_id)
        .first()
    )
    if not db_session:
        raise HTTPException(404, "Session not found.")

    return JSONResponse(
        content={
            "session_id": db_session.session_id,
            "filename": db_session.filename,
            "analysis": db_session.analysis_result,
            "created_at": str(db_session.created_at),
        }
    )

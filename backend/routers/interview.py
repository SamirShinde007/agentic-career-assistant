import uuid
from fastapi import APIRouter, HTTPException, Depends
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session
from pydantic import BaseModel

from database import get_db
from models.sessions import InterviewSession
from agents.interview_agent import generate_questions, evaluate_answer

router = APIRouter(prefix="/api/interview", tags=["Interview"])


class StartInterviewRequest(BaseModel):
    role: str
    experience_level: str  # Junior | Mid | Senior
    num_questions: int = 5


class EvaluateAnswerRequest(BaseModel):
    session_id: str
    question: str
    answer: str
    role: str


@router.post("/start")
async def start_interview(
    request: StartInterviewRequest,
    db: Session = Depends(get_db),
):
    """
    Start a new mock interview session.
    Generates role-specific interview questions.
    """
    try:
        questions = await generate_questions(
            role=request.role,
            experience_level=request.experience_level,
            num_questions=request.num_questions,
        )
    except Exception as e:
        raise HTTPException(500, f"Failed to generate questions: {str(e)}")

    session_id = str(uuid.uuid4())
    db_session = InterviewSession(
        session_id=session_id,
        role=request.role,
        experience_level=request.experience_level,
        messages=[],
    )
    db.add(db_session)
    db.commit()

    return JSONResponse(
        content={
            "session_id": session_id,
            "role": request.role,
            "experience_level": request.experience_level,
            "questions": questions,
        }
    )


@router.post("/evaluate")
async def evaluate_answer_endpoint(
    request: EvaluateAnswerRequest,
    db: Session = Depends(get_db),
):
    """
    Evaluate a candidate's answer to an interview question.
    """
    try:
        evaluation = await evaluate_answer(
            role=request.role,
            question=request.question,
            answer=request.answer,
        )
    except Exception as e:
        raise HTTPException(500, f"Evaluation failed: {str(e)}")

    # Save message to session
    db_session = (
        db.query(InterviewSession)
        .filter(InterviewSession.session_id == request.session_id)
        .first()
    )
    if db_session:
        messages = db_session.messages or []
        messages.append({
            "question": request.question,
            "answer": request.answer,
            "evaluation": evaluation,
        })
        db_session.messages = messages
        db.commit()

    return JSONResponse(content={"evaluation": evaluation})


@router.get("/session/{session_id}")
async def get_interview_session(session_id: str, db: Session = Depends(get_db)):
    """Retrieve interview session history."""
    db_session = (
        db.query(InterviewSession)
        .filter(InterviewSession.session_id == session_id)
        .first()
    )
    if not db_session:
        raise HTTPException(404, "Interview session not found.")

    return JSONResponse(
        content={
            "session_id": db_session.session_id,
            "role": db_session.role,
            "experience_level": db_session.experience_level,
            "messages": db_session.messages,
        }
    )

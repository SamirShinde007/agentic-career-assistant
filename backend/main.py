from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from config import get_settings
from database import Base, engine
from routers import resume, interview, career

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Create all DB tables on startup."""
    Base.metadata.create_all(bind=engine)
    print("Database tables created/verified.")
    yield
    print("Shutting down...")


app = FastAPI(
    title="Agentic AI Career Assistant",
    description=(
        "AI-powered career assistant using Google Gemini + LangChain. "
        "Features: Resume Analysis, Interview Prep, Career Guidance."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

# CORS — allow frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.frontend_url,
        "http://localhost:5173",
        "http://localhost:3000",
        "https://*.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(resume.router)
app.include_router(interview.router)
app.include_router(career.router)


@app.get("/")
async def root():
    return {
        "message": "🤖 Agentic AI Career Assistant API",
        "version": "1.0.0",
        "docs": "/docs",
        "status": "running",
    }


@app.get("/health")
async def health_check():
    return {"status": "healthy", "api_key_configured": bool(settings.google_api_key)}

import json
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain.prompts import PromptTemplate
from langchain.chains import LLMChain
from config import get_settings

settings = get_settings()


def get_llm(temperature: float = 0.3):
    return ChatGoogleGenerativeAI(
        model="gemini-3.1-flash-lite",
        google_api_key=settings.google_api_key,
        temperature=temperature,
    )


RESUME_ANALYSIS_PROMPT = PromptTemplate(
    input_variables=["resume_text"],
    template="""
You are an expert AI Career Coach and ATS (Applicant Tracking System) specialist.
Analyze the following resume and provide a comprehensive evaluation.

RESUME:
{resume_text}

Provide your analysis as a valid JSON object with EXACTLY this structure:
{{
  "ats_score": <integer 0-100>,
  "overall_grade": "<A+|A|B+|B|C+|C|D|F>",
  "summary": "<2-3 sentence overall assessment>",
  "strengths": ["<strength 1>", "<strength 2>", "<strength 3>"],
  "improvements": [
    {{"section": "<section name>", "issue": "<specific issue>", "fix": "<actionable fix>"}},
    {{"section": "<section name>", "issue": "<specific issue>", "fix": "<actionable fix>"}},
    {{"section": "<section name>", "issue": "<specific issue>", "fix": "<actionable fix>"}}
  ],
  "sections": {{
    "contact": {{"score": <0-100>, "feedback": "<feedback>"}},
    "summary": {{"score": <0-100>, "feedback": "<feedback>"}},
    "experience": {{"score": <0-100>, "feedback": "<feedback>"}},
    "skills": {{"score": <0-100>, "feedback": "<feedback>"}},
    "education": {{"score": <0-100>, "feedback": "<feedback>"}}
  }},
  "missing_keywords": ["<keyword 1>", "<keyword 2>", "<keyword 3>", "<keyword 4>", "<keyword 5>"],
  "recommended_roles": ["<role 1>", "<role 2>", "<role 3>"]
}}

Return ONLY the JSON object, no markdown, no explanation.
""",
)

JOB_MATCH_PROMPT = PromptTemplate(
    input_variables=["resume_text", "job_description"],
    template="""
You are an expert AI recruiter analyzing resume-to-job fit.

RESUME:
{resume_text}

JOB DESCRIPTION:
{job_description}

Provide your analysis as a valid JSON object:
{{
  "match_score": <integer 0-100>,
  "match_level": "<Excellent|Good|Fair|Poor>",
  "matched_skills": ["<skill 1>", "<skill 2>", "<skill 3>"],
  "missing_skills": ["<skill 1>", "<skill 2>", "<skill 3>"],
  "summary": "<3-4 sentence assessment of candidate fit>",
  "recommendations": ["<recommendation 1>", "<recommendation 2>", "<recommendation 3>"]
}}

Return ONLY the JSON object, no markdown, no explanation.
""",
)


async def analyze_resume(resume_text: str) -> dict:
    """
    Use LangChain + Gemini to analyze a resume and return structured feedback.
    """
    llm = get_llm(temperature=0.2)
    chain = LLMChain(llm=llm, prompt=RESUME_ANALYSIS_PROMPT)
    result = await chain.arun(resume_text=resume_text[:8000])  # Truncate for safety

    # Clean up potential markdown code fences
    result = result.strip()
    if result.startswith("```"):
        result = result.split("```")[1]
        if result.startswith("json"):
            result = result[4:]
    result = result.strip()

    return json.loads(result)


async def match_job(resume_text: str, job_description: str) -> dict:
    """
    Use LangChain + Gemini to match a resume against a job description.
    """
    llm = get_llm(temperature=0.2)
    chain = LLMChain(llm=llm, prompt=JOB_MATCH_PROMPT)
    result = await chain.arun(
        resume_text=resume_text[:4000],
        job_description=job_description[:4000],
    )

    result = result.strip()
    if result.startswith("```"):
        result = result.split("```")[1]
        if result.startswith("json"):
            result = result[4:]
    result = result.strip()

    return json.loads(result)

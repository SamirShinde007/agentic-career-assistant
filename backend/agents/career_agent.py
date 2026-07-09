import json
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain.prompts import PromptTemplate
from langchain.chains import LLMChain
from config import get_settings

settings = get_settings()


def get_llm(temperature: float = 0.6):
    return ChatGoogleGenerativeAI(
        model="gemini-3.1-flash-lite",
        google_api_key=settings.google_api_key,
        temperature=temperature,
    )


CAREER_GUIDANCE_PROMPT = PromptTemplate(
    input_variables=["skills", "experience_years", "current_role", "target_role", "goals"],
    template="""
You are an expert career advisor and industry mentor.

CANDIDATE PROFILE:
- Current Skills: {skills}
- Years of Experience: {experience_years}
- Current Role: {current_role}
- Target Role: {target_role}
- Career Goals: {goals}

Provide comprehensive career guidance as a JSON object:
{{
  "career_paths": [
    {{
      "path_name": "<path name>",
      "timeline": "<estimated timeline>",
      "description": "<path description>",
      "steps": ["<step 1>", "<step 2>", "<step 3>"]
    }}
  ],
  "skill_gap_analysis": {{
    "existing_strong_skills": ["<skill 1>", "<skill 2>", "<skill 3>"],
    "skills_to_develop": [
      {{"skill": "<skill>", "priority": "<High|Medium|Low>", "reason": "<why important>"}}
    ]
  }},
  "learning_roadmap": [
    {{
      "month": "<Month 1-3>",
      "focus": "<focus area>",
      "actions": ["<action 1>", "<action 2>"]
    }}
  ],
  "recommended_certifications": [
    {{"name": "<cert name>", "provider": "<provider>", "relevance": "<why relevant>"}}
  ],
  "salary_insights": {{
    "current_range": "<estimated current role range>",
    "target_range": "<estimated target role range>",
    "factors": ["<factor 1>", "<factor 2>"]
  }},
  "networking_tips": ["<tip 1>", "<tip 2>", "<tip 3>"],
  "summary": "<3-4 sentence personalized career advice>"
}}

Return ONLY the JSON object, no markdown.
""",
)


async def get_career_guidance(
    skills: str,
    experience_years: int,
    current_role: str,
    target_role: str,
    goals: str,
) -> dict:
    """Generate personalized career guidance using LangChain + Gemini."""
    llm = get_llm(temperature=0.5)
    chain = LLMChain(llm=llm, prompt=CAREER_GUIDANCE_PROMPT)
    result = await chain.arun(
        skills=skills,
        experience_years=experience_years,
        current_role=current_role,
        target_role=target_role,
        goals=goals,
    )

    result = result.strip()
    if result.startswith("```"):
        result = result.split("```")[1]
        if result.startswith("json"):
            result = result[4:]
    return json.loads(result.strip())

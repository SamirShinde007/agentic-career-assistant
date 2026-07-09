import json
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain.prompts import PromptTemplate
from langchain.chains import LLMChain
from config import get_settings

settings = get_settings()


def get_llm(temperature: float = 0.7):
    return ChatGoogleGenerativeAI(
        model="gemini-3.1-flash-lite",
        google_api_key=settings.google_api_key,
        temperature=temperature,
    )


QUESTION_GENERATION_PROMPT = PromptTemplate(
    input_variables=["role", "experience_level", "num_questions"],
    template="""
You are an expert technical interviewer. Generate {num_questions} interview questions
for a {experience_level} {role} position.

Mix these types:
- Technical/domain-specific questions (50%)
- Behavioral/situational questions (30%)
- Problem-solving questions (20%)

Return a JSON array:
[
  {{
    "id": 1,
    "type": "<Technical|Behavioral|Problem-solving>",
    "question": "<the interview question>",
    "hint": "<what a good answer should cover>"
  }}
]

Return ONLY the JSON array, no markdown.
""",
)

ANSWER_EVALUATION_PROMPT = PromptTemplate(
    input_variables=["role", "question", "answer"],
    template="""
You are an expert interviewer evaluating a candidate's answer for a {role} position.

QUESTION: {question}

CANDIDATE'S ANSWER: {answer}

Evaluate the answer and return a JSON object:
{{
  "score": <integer 1-10>,
  "rating": "<Excellent|Good|Average|Below Average|Poor>",
  "strengths": ["<strength 1>", "<strength 2>"],
  "improvements": ["<improvement 1>", "<improvement 2>"],
  "model_answer_hints": "<key points a strong answer should include>",
  "follow_up": "<a relevant follow-up question>"
}}

Return ONLY the JSON object, no markdown.
""",
)


async def generate_questions(
    role: str, experience_level: str, num_questions: int = 5
) -> list:
    """Generate interview questions for a given role and experience level."""
    llm = get_llm(temperature=0.8)
    chain = LLMChain(llm=llm, prompt=QUESTION_GENERATION_PROMPT)
    result = await chain.arun(
        role=role,
        experience_level=experience_level,
        num_questions=num_questions,
    )

    result = result.strip()
    if result.startswith("```"):
        result = result.split("```")[1]
        if result.startswith("json"):
            result = result[4:]
    return json.loads(result.strip())


async def evaluate_answer(role: str, question: str, answer: str) -> dict:
    """Evaluate a candidate's interview answer and provide feedback."""
    llm = get_llm(temperature=0.3)
    chain = LLMChain(llm=llm, prompt=ANSWER_EVALUATION_PROMPT)
    result = await chain.arun(role=role, question=question, answer=answer)

    result = result.strip()
    if result.startswith("```"):
        result = result.split("```")[1]
        if result.startswith("json"):
            result = result[4:]
    return json.loads(result.strip())

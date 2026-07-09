import google.generativeai as genai
from config import get_settings

settings = get_settings()

# Configure Gemini
genai.configure(api_key=settings.google_api_key)

# Shared model instance
_model = None


def get_model() -> genai.GenerativeModel:
    global _model
    if _model is None:
        _model = genai.GenerativeModel("gemini-1.5-flash")
    return _model


async def generate_text(prompt: str, temperature: float = 0.7) -> str:
    """Generate text using Gemini API."""
    model = get_model()
    response = model.generate_content(
        prompt,
        generation_config=genai.GenerationConfig(temperature=temperature),
    )
    return response.text


async def generate_json(prompt: str) -> str:
    """Generate structured JSON output using Gemini API."""
    model = get_model()
    response = model.generate_content(
        prompt,
        generation_config=genai.GenerationConfig(
            temperature=0.3,
            response_mime_type="application/json",
        ),
    )
    return response.text

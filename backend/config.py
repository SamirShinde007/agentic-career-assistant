from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    # Google Gemini
    google_api_key: str = ""

    # MySQL
    db_host: str = "localhost"
    db_port: int = 3306
    db_user: str = "root"
    db_password: str = ""
    db_name: str = "career_assistant"

    # App
    app_secret: str = "supersecretkey"
    frontend_url: str = "http://localhost:5173"

    # ChromaDB
    chroma_db_path: str = "./chroma_db"

    @property
    def database_url(self) -> str:
        return f"sqlite:///./{self.db_name}.db"

    class Config:
        env_file = ".env"
        extra = "ignore"


@lru_cache()
def get_settings() -> Settings:
    return Settings()

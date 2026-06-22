import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
    OPENAI_MODEL = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
    GITHUB_TOKEN = os.getenv("GITHUB_TOKEN", "")
    PER_PAGE = int(os.getenv("PER_PAGE", "10"))
    CACHE_TTL_MINUTES = int(os.getenv("CACHE_TTL_MINUTES", "15"))
    DEBUG = os.getenv("FLASK_DEBUG", "1") == "1"
    SECRET_KEY = os.getenv("SECRET_KEY", "dev-secret-change-in-prod")
    PORT = int(os.getenv("PORT", "5000"))

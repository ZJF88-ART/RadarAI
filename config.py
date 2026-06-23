import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
    OPENAI_MODEL = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
    GITHUB_TOKEN = os.getenv("GITHUB_TOKEN", "")
    SECRET_KEY = os.getenv("SECRET_KEY", "growth-mvp-dev-key")
    PORT = int(os.getenv("PORT", "5000"))
    DEBUG = os.getenv("FLASK_DEBUG", "1") == "1"
    FREE_LIMIT = 5

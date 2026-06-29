import os
from dotenv import load_dotenv

load_dotenv()

SECRET_KEY = os.getenv("SECRET_KEY", "mentalpulse-super-secret-key-change-in-production")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "1440"))  # 24h

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./mentalpulse.db")
ML_MODEL_PATH = os.getenv("ML_MODEL_PATH", "../ml/models/")

from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime


# ─── Auth Schemas ───────────────────────────────────────────────────────────

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: Optional[str] = None


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: str
    email: str
    full_name: Optional[str]
    is_active: bool
    is_admin: bool
    created_at: datetime

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse


# ─── Behavioral Schemas ──────────────────────────────────────────────────────

class BehavioralEntryCreate(BaseModel):
    sleep_hours: Optional[float] = None
    sleep_quality: Optional[int] = None
    screen_time_hours: Optional[float] = None
    social_media_hours: Optional[float] = None
    productivity_hours: Optional[float] = None
    steps_count: Optional[int] = None
    activity_level: Optional[str] = None
    mood_score: Optional[int] = None
    typing_wpm: Optional[float] = None
    typing_accuracy: Optional[float] = None
    typing_mistakes: Optional[int] = None


class BehavioralEntryResponse(BehavioralEntryCreate):
    id: str
    user_id: str
    date: datetime
    created_at: datetime

    class Config:
        from_attributes = True


# ─── Prediction Schemas ──────────────────────────────────────────────────────

class PredictionResponse(BaseModel):
    id: str
    risk_level: str
    confidence_score: float
    rf_score: Optional[float]
    lstm_score: Optional[float]
    created_at: datetime

    class Config:
        from_attributes = True


class PredictionRequest(BaseModel):
    days: Optional[int] = 7  # how many days of data to use


# ─── Recommendation Schema ───────────────────────────────────────────────────

class Recommendation(BaseModel):
    category: str
    title: str
    description: str
    priority: str  # high / medium / low
    icon: str


class RecommendationResponse(BaseModel):
    risk_level: str
    recommendations: List[Recommendation]


# ─── Admin Schemas ───────────────────────────────────────────────────────────

class AggregatedStats(BaseModel):
    total_users: int
    total_entries: int
    total_predictions: int
    risk_distribution: dict
    avg_sleep: float
    avg_screen_time: float
    avg_mood: float
    avg_steps: float

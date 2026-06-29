from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean, Text, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
import uuid

from config.database import Base


def generate_uuid():
    return str(uuid.uuid4())


class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, default=generate_uuid)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String, nullable=True)
    is_active = Column(Boolean, default=True)
    is_admin = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    behavioral_entries = relationship("BehavioralEntry", back_populates="user", cascade="all, delete-orphan")
    predictions = relationship("Prediction", back_populates="user", cascade="all, delete-orphan")


class BehavioralEntry(Base):
    __tablename__ = "behavioral_entries"

    id = Column(String, primary_key=True, default=generate_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    date = Column(DateTime, default=datetime.utcnow)

    # Sleep data
    sleep_hours = Column(Float, nullable=True)
    sleep_quality = Column(Integer, nullable=True)  # 1-5

    # Screen time
    screen_time_hours = Column(Float, nullable=True)
    social_media_hours = Column(Float, nullable=True)
    productivity_hours = Column(Float, nullable=True)

    # Activity
    steps_count = Column(Integer, nullable=True)
    activity_level = Column(String, nullable=True)  # low/medium/high

    # Mood
    mood_score = Column(Integer, nullable=True)  # 1-10

    # Typing test
    typing_wpm = Column(Float, nullable=True)
    typing_accuracy = Column(Float, nullable=True)
    typing_mistakes = Column(Integer, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="behavioral_entries")


class Prediction(Base):
    __tablename__ = "predictions"

    id = Column(String, primary_key=True, default=generate_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    risk_level = Column(String, nullable=False)  # low/medium/high
    confidence_score = Column(Float, nullable=False)
    rf_score = Column(Float, nullable=True)
    lstm_score = Column(Float, nullable=True)
    features_used = Column(Text, nullable=True)  # JSON string of features
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="predictions")

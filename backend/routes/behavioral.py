from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime, timedelta

from config.database import get_db
from models.db_models import User, BehavioralEntry
from models.schemas import BehavioralEntryCreate, BehavioralEntryResponse
from middleware.auth import get_current_user

router = APIRouter()


@router.post("/entry", response_model=BehavioralEntryResponse, status_code=201)
def create_entry(
    entry_in: BehavioralEntryCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    entry = BehavioralEntry(user_id=current_user.id, **entry_in.dict())
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry


@router.get("/entries", response_model=List[BehavioralEntryResponse])
def get_entries(
    days: Optional[int] = 30,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    since = datetime.utcnow() - timedelta(days=days)
    entries = (
        db.query(BehavioralEntry)
        .filter(BehavioralEntry.user_id == current_user.id, BehavioralEntry.created_at >= since)
        .order_by(BehavioralEntry.created_at.desc())
        .all()
    )
    return entries


@router.get("/latest", response_model=Optional[BehavioralEntryResponse])
def get_latest(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    entry = (
        db.query(BehavioralEntry)
        .filter(BehavioralEntry.user_id == current_user.id)
        .order_by(BehavioralEntry.created_at.desc())
        .first()
    )
    return entry


@router.get("/summary")
def get_summary(
    days: int = 7,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    since = datetime.utcnow() - timedelta(days=days)
    entries = (
        db.query(BehavioralEntry)
        .filter(BehavioralEntry.user_id == current_user.id, BehavioralEntry.created_at >= since)
        .all()
    )

    if not entries:
        return {"message": "No data available", "days": days, "count": 0}

    def avg(vals):
        clean = [v for v in vals if v is not None]
        return round(sum(clean) / len(clean), 2) if clean else None

    return {
        "days": days,
        "count": len(entries),
        "avg_sleep_hours": avg([e.sleep_hours for e in entries]),
        "avg_screen_time": avg([e.screen_time_hours for e in entries]),
        "avg_social_media": avg([e.social_media_hours for e in entries]),
        "avg_steps": avg([e.steps_count for e in entries]),
        "avg_mood": avg([e.mood_score for e in entries]),
        "avg_typing_wpm": avg([e.typing_wpm for e in entries]),
        "avg_typing_accuracy": avg([e.typing_accuracy for e in entries]),
    }


@router.delete("/entry/{entry_id}")
def delete_entry(
    entry_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    entry = (
        db.query(BehavioralEntry)
        .filter(BehavioralEntry.id == entry_id, BehavioralEntry.user_id == current_user.id)
        .first()
    )
    if not entry:
        raise HTTPException(status_code=404, detail="Entry not found")
    db.delete(entry)
    db.commit()
    return {"message": "Entry deleted"}

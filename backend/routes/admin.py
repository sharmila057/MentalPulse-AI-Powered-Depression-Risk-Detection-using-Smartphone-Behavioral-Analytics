from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from config.database import get_db
from models.db_models import User, BehavioralEntry, Prediction
from models.schemas import AggregatedStats
from middleware.auth import get_admin_user

router = APIRouter()


@router.get("/stats", response_model=AggregatedStats)
def get_aggregated_stats(
    db: Session = Depends(get_db),
    _: User = Depends(get_admin_user),
):
    total_users = db.query(func.count(User.id)).scalar()
    total_entries = db.query(func.count(BehavioralEntry.id)).scalar()
    total_predictions = db.query(func.count(Prediction.id)).scalar()

    # Risk distribution
    risk_counts = db.query(Prediction.risk_level, func.count(Prediction.id)).group_by(Prediction.risk_level).all()
    risk_distribution = {r: c for r, c in risk_counts}

    # Averages
    avg_sleep = db.query(func.avg(BehavioralEntry.sleep_hours)).scalar() or 0
    avg_screen = db.query(func.avg(BehavioralEntry.screen_time_hours)).scalar() or 0
    avg_mood = db.query(func.avg(BehavioralEntry.mood_score)).scalar() or 0
    avg_steps = db.query(func.avg(BehavioralEntry.steps_count)).scalar() or 0

    return AggregatedStats(
        total_users=total_users,
        total_entries=total_entries,
        total_predictions=total_predictions,
        risk_distribution=risk_distribution,
        avg_sleep=round(avg_sleep, 2),
        avg_screen_time=round(avg_screen, 2),
        avg_mood=round(avg_mood, 2),
        avg_steps=round(avg_steps, 2),
    )


@router.get("/users")
def list_users(
    db: Session = Depends(get_db),
    _: User = Depends(get_admin_user),
):
    users = db.query(User).order_by(User.created_at.desc()).all()
    return [{"id": u.id, "email": u.email, "created_at": u.created_at, "is_active": u.is_active} for u in users]

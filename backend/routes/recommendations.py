from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from config.database import get_db
from models.db_models import User, Prediction
from models.schemas import RecommendationResponse, Recommendation
from middleware.auth import get_current_user

router = APIRouter()

RECOMMENDATIONS = {
    "low": [
        Recommendation(category="sleep", title="Maintain Sleep Schedule", description="Keep your 7-9 hours of sleep. Try going to bed and waking at the same time daily.", priority="medium", icon="🌙"),
        Recommendation(category="activity", title="Stay Active", description="You're doing well! Maintain 30 minutes of daily movement to sustain your mood.", priority="low", icon="🏃"),
        Recommendation(category="mindfulness", title="Daily Gratitude", description="Write 3 things you're grateful for each morning. This builds long-term resilience.", priority="low", icon="✨"),
        Recommendation(category="social", title="Stay Connected", description="Regular social interactions protect mental health. Schedule weekly catch-ups.", priority="low", icon="👥"),
    ],
    "medium": [
        Recommendation(category="sleep", title="Improve Sleep Quality", description="Reduce screen exposure 1 hour before bed. Use blue light filters in the evening.", priority="high", icon="🌙"),
        Recommendation(category="screen", title="Digital Detox Periods", description="Take 15-minute screen breaks every 2 hours. Try the 20-20-20 rule for eye health.", priority="high", icon="📱"),
        Recommendation(category="activity", title="Increase Physical Activity", description="Start with a 15-minute daily walk. Physical activity releases endorphins that boost mood.", priority="high", icon="🚶"),
        Recommendation(category="mindfulness", title="Begin Mindfulness Practice", description="Try 5 minutes of guided breathing using apps like Headspace or Calm.", priority="medium", icon="🧘"),
        Recommendation(category="social", title="Reach Out to Someone", description="Connect with a friend or family member. Isolation amplifies low mood signals.", priority="medium", icon="💬"),
    ],
    "high": [
        Recommendation(category="professional", title="Seek Professional Support", description="Consider speaking with a mental health professional. Early intervention makes a big difference.", priority="high", icon="🏥"),
        Recommendation(category="sleep", title="Urgent: Fix Sleep Patterns", description="Irregular sleep strongly correlates with depression. Aim for 7-8 hours at consistent times.", priority="high", icon="🌙"),
        Recommendation(category="crisis", title="Crisis Resources Available", description="If you're struggling, call iCall (9152987821) or Vandrevala Foundation (1860-2662-345).", priority="high", icon="🆘"),
        Recommendation(category="screen", title="Reduce Screen Time Significantly", description="Excessive screen time is linked to worsening mood. Set app usage limits immediately.", priority="high", icon="📵"),
        Recommendation(category="activity", title="Movement is Medicine", description="Even a 10-minute walk can reduce cortisol. Start small but start today.", priority="high", icon="🏃"),
        Recommendation(category="mindfulness", title="Deep Breathing Exercises", description="Practice box breathing: inhale 4s, hold 4s, exhale 4s, hold 4s. Repeat 5 times.", priority="medium", icon="🌬️"),
    ],
}


@router.get("", response_model=RecommendationResponse)
def get_recommendations(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    latest = (
        db.query(Prediction)
        .filter(Prediction.user_id == current_user.id)
        .order_by(Prediction.created_at.desc())
        .first()
    )
    risk_level = latest.risk_level if latest else "low"
    return RecommendationResponse(
        risk_level=risk_level,
        recommendations=RECOMMENDATIONS.get(risk_level, RECOMMENDATIONS["low"]),
    )

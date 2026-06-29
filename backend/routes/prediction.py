from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime, timedelta
import json

from config.database import get_db
from models.db_models import User, BehavioralEntry, Prediction
from models.schemas import PredictionResponse, PredictionRequest
from middleware.auth import get_current_user
from utils.ml_predictor import predict_risk

router = APIRouter()


@router.post("/predict", response_model=PredictionResponse)
def run_prediction(
    req: PredictionRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    since = datetime.utcnow() - timedelta(days=req.days)
    entries = (
        db.query(BehavioralEntry)
        .filter(BehavioralEntry.user_id == current_user.id, BehavioralEntry.created_at >= since)
        .order_by(BehavioralEntry.created_at.asc())
        .all()
    )

    if len(entries) < 1:
        raise HTTPException(status_code=400, detail="At least 1 behavioral entry required for prediction")

    result = predict_risk(entries)

    prediction = Prediction(
        user_id=current_user.id,
        risk_level=result["risk_level"],
        confidence_score=result["confidence_score"],
        rf_score=result.get("rf_score"),
        lstm_score=result.get("lstm_score"),
        features_used=json.dumps(result.get("features", {})),
    )
    db.add(prediction)
    db.commit()
    db.refresh(prediction)
    return prediction


@router.get("/history", response_model=List[PredictionResponse])
def get_prediction_history(
    limit: int = 10,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    predictions = (
        db.query(Prediction)
        .filter(Prediction.user_id == current_user.id)
        .order_by(Prediction.created_at.desc())
        .limit(limit)
        .all()
    )
    return predictions


@router.get("/latest", response_model=PredictionResponse)
def get_latest_prediction(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    pred = (
        db.query(Prediction)
        .filter(Prediction.user_id == current_user.id)
        .order_by(Prediction.created_at.desc())
        .first()
    )
    if not pred:
        raise HTTPException(status_code=404, detail="No predictions yet")
    return pred

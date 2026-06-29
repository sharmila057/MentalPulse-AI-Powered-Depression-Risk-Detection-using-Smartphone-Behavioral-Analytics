"""
ML Predictor Utility
Uses rule-based scoring (fallback) + saved sklearn model when available.
The actual training is done in ml/scripts/train_model.py
"""
import os
import json
import numpy as np
from typing import List, Dict, Any

try:
    import joblib
    RF_MODEL_PATH = os.path.join(os.path.dirname(__file__), "../../ml/models/rf_model.pkl")
    rf_model = joblib.load(RF_MODEL_PATH) if os.path.exists(RF_MODEL_PATH) else None
except Exception:
    rf_model = None


def extract_features(entries) -> Dict[str, float]:
    """Extract average feature values from a list of BehavioralEntry objects."""
    def safe_avg(vals):
        clean = [v for v in vals if v is not None]
        return sum(clean) / len(clean) if clean else 0.0

    return {
        "sleep_hours": safe_avg([e.sleep_hours for e in entries]),
        "screen_time_hours": safe_avg([e.screen_time_hours for e in entries]),
        "social_media_hours": safe_avg([e.social_media_hours for e in entries]),
        "steps_count": safe_avg([e.steps_count for e in entries]),
        "mood_score": safe_avg([e.mood_score for e in entries]),
        "typing_wpm": safe_avg([e.typing_wpm for e in entries]),
        "typing_accuracy": safe_avg([e.typing_accuracy for e in entries]),
        "entry_count": len(entries),
    }


def rule_based_score(features: Dict[str, float]) -> float:
    """
    Heuristic scoring 0-1 (higher = higher risk).
    Used when no trained model is available.
    """
    score = 0.0
    weights = 0.0

    # Sleep: <6h or >9h increases risk
    sleep = features["sleep_hours"]
    if sleep > 0:
        if sleep < 5:
            score += 0.9
        elif sleep < 6:
            score += 0.65
        elif sleep < 7:
            score += 0.35
        elif sleep <= 9:
            score += 0.1
        else:
            score += 0.3
        weights += 1

    # Screen time: >6h increases risk
    screen = features["screen_time_hours"]
    if screen > 0:
        if screen > 8:
            score += 0.85
        elif screen > 6:
            score += 0.6
        elif screen > 4:
            score += 0.3
        else:
            score += 0.1
        weights += 1

    # Mood: lower = higher risk
    mood = features["mood_score"]
    if mood > 0:
        score += (10 - mood) / 10.0
        weights += 1

    # Steps: fewer = higher risk
    steps = features["steps_count"]
    if steps > 0:
        if steps < 2000:
            score += 0.8
        elif steps < 5000:
            score += 0.5
        elif steps < 8000:
            score += 0.25
        else:
            score += 0.05
        weights += 1

    # Typing WPM: much lower than normal (60wpm avg) = risk signal
    wpm = features["typing_wpm"]
    if wpm > 0:
        if wpm < 20:
            score += 0.75
        elif wpm < 35:
            score += 0.45
        elif wpm < 50:
            score += 0.2
        else:
            score += 0.05
        weights += 0.5

    return score / weights if weights > 0 else 0.3


def predict_risk(entries) -> Dict[str, Any]:
    features = extract_features(entries)
    feature_vector = [
        features["sleep_hours"],
        features["screen_time_hours"],
        features["social_media_hours"],
        features["steps_count"] / 10000,  # normalize
        features["mood_score"] / 10,
        features["typing_wpm"] / 100,
        features["typing_accuracy"] / 100,
    ]

    rf_score = None
    lstm_score = None

    if rf_model is not None:
        try:
            X = np.array(feature_vector).reshape(1, -1)
            proba = rf_model.predict_proba(X)[0]
            # Assuming classes: 0=low, 1=medium, 2=high
            # Risk score = weighted sum
            rf_score = float(0.0 * proba[0] + 0.5 * proba[1] + 1.0 * proba[2])
        except Exception:
            rf_score = None

    # Fallback to rule-based
    rule_score = rule_based_score(features)
    final_score = rf_score if rf_score is not None else rule_score

    # LSTM simulation (time-series trend): check if mood/sleep is declining
    if len(entries) >= 3:
        moods = [e.mood_score for e in entries[-3:] if e.mood_score]
        if len(moods) >= 2:
            trend = moods[-1] - moods[0]
            if trend < -2:
                lstm_score = min(final_score + 0.15, 1.0)
            elif trend > 1:
                lstm_score = max(final_score - 0.1, 0.0)
            else:
                lstm_score = final_score
        else:
            lstm_score = final_score
    else:
        lstm_score = final_score

    # Blend scores
    if lstm_score is not None and rf_score is not None:
        confidence_score = 0.6 * rf_score + 0.4 * lstm_score
    elif lstm_score is not None:
        confidence_score = 0.5 * rule_score + 0.5 * lstm_score
    else:
        confidence_score = rule_score

    # Classify
    if confidence_score < 0.35:
        risk_level = "low"
    elif confidence_score < 0.65:
        risk_level = "medium"
    else:
        risk_level = "high"

    return {
        "risk_level": risk_level,
        "confidence_score": round(confidence_score, 4),
        "rf_score": round(rf_score, 4) if rf_score is not None else None,
        "lstm_score": round(lstm_score, 4) if lstm_score is not None else None,
        "features": features,
    }

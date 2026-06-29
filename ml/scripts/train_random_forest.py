"""
Train Random Forest classifier for depression risk detection.
Run: python train_random_forest.py

Output: ../models/rf_model.pkl
"""
import os
import sys
import numpy as np
import pandas as pd
import joblib
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.metrics import classification_report, confusion_matrix, accuracy_score
from sklearn.preprocessing import StandardScaler
import matplotlib.pyplot as plt
import seaborn as sns

# ── Generate dataset inline if CSV not found ────────────────────────────────
DATA_PATH = os.path.join(os.path.dirname(__file__), "../data/sample_behavioral_dataset.csv")

if not os.path.exists(DATA_PATH):
    print("Dataset not found. Generating...")
    sys.path.insert(0, os.path.join(os.path.dirname(__file__), "../data"))
    exec(open(os.path.join(os.path.dirname(__file__), "../data/generate_dataset.py")).read())

df = pd.read_csv(DATA_PATH)

FEATURES = [
    "sleep_hours",
    "screen_time_hours",
    "social_media_hours",
    "steps_count_normalized",
    "mood_score_normalized",
    "typing_wpm_normalized",
    "typing_accuracy_normalized",
]

X = df[FEATURES].values
y = df["risk_label"].values

# ── Split ─────────────────────────────────────────────────────────────────────
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

# ── Train ────────────────────────────────────────────────────────────────────
clf = RandomForestClassifier(
    n_estimators=200,
    max_depth=10,
    min_samples_split=5,
    min_samples_leaf=2,
    class_weight="balanced",
    random_state=42,
    n_jobs=-1,
)
clf.fit(X_train, y_train)

# ── Evaluate ─────────────────────────────────────────────────────────────────
y_pred = clf.predict(X_test)
acc = accuracy_score(y_test, y_pred)
cv_scores = cross_val_score(clf, X, y, cv=5, scoring="accuracy")

print("=" * 60)
print(f"  MentalPulse - Random Forest Training Complete")
print("=" * 60)
print(f"  Test Accuracy:       {acc:.4f} ({acc*100:.1f}%)")
print(f"  CV Mean Accuracy:    {cv_scores.mean():.4f} ± {cv_scores.std():.4f}")
print()
print("Classification Report:")
print(classification_report(y_test, y_pred, target_names=["Low", "Medium", "High"]))

# Feature importance
importances = clf.feature_importances_
for feat, imp in sorted(zip(FEATURES, importances), key=lambda x: -x[1]):
    print(f"  {feat:<35} {imp:.4f}")

# ── Save model ───────────────────────────────────────────────────────────────
model_path = os.path.join(os.path.dirname(__file__), "../models/rf_model.pkl")
os.makedirs(os.path.dirname(model_path), exist_ok=True)
joblib.dump(clf, model_path)
print(f"\nModel saved to: {model_path}")

# ── Save metadata ─────────────────────────────────────────────────────────────
import json
meta = {
    "model_type": "RandomForestClassifier",
    "n_estimators": 200,
    "test_accuracy": round(acc, 4),
    "cv_mean_accuracy": round(cv_scores.mean(), 4),
    "features": FEATURES,
    "classes": ["low", "medium", "high"],
    "training_samples": len(X_train),
}
with open(os.path.join(os.path.dirname(__file__), "../models/rf_metadata.json"), "w") as f:
    json.dump(meta, f, indent=2)
print("Metadata saved.")

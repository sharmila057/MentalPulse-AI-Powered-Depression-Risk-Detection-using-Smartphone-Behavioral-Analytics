"""
Generate synthetic behavioral dataset for MentalPulse ML training.
Run: python generate_dataset.py
"""
import numpy as np
import pandas as pd
import random

random.seed(42)
np.random.seed(42)


def generate_sample(risk_label: int) -> dict:
    """
    risk_label: 0=low, 1=medium, 2=high
    """
    if risk_label == 0:  # Low risk - healthy patterns
        sleep = np.random.normal(7.5, 0.8)
        screen_time = np.random.normal(3.5, 1.0)
        social_media = np.random.normal(1.2, 0.5)
        steps = np.random.normal(8500, 1500)
        mood = np.random.normal(7.5, 1.2)
        wpm = np.random.normal(65, 12)
        accuracy = np.random.normal(92, 4)

    elif risk_label == 1:  # Medium risk
        sleep = np.random.normal(6.2, 1.2)
        screen_time = np.random.normal(5.5, 1.5)
        social_media = np.random.normal(2.5, 0.8)
        steps = np.random.normal(5000, 2000)
        mood = np.random.normal(5.5, 1.5)
        wpm = np.random.normal(50, 15)
        accuracy = np.random.normal(85, 7)

    else:  # High risk - unhealthy patterns
        sleep = np.random.normal(4.5, 1.5)
        screen_time = np.random.normal(8.0, 2.0)
        social_media = np.random.normal(4.0, 1.2)
        steps = np.random.normal(2000, 1200)
        mood = np.random.normal(3.5, 1.5)
        wpm = np.random.normal(32, 12)
        accuracy = np.random.normal(76, 10)

    return {
        "sleep_hours": max(0, min(12, sleep)),
        "screen_time_hours": max(0, min(16, screen_time)),
        "social_media_hours": max(0, min(10, social_media)),
        "steps_count_normalized": max(0, min(2, steps / 10000)),
        "mood_score_normalized": max(0, min(1, mood / 10)),
        "typing_wpm_normalized": max(0, min(2, wpm / 100)),
        "typing_accuracy_normalized": max(0, min(1, accuracy / 100)),
        "risk_label": risk_label,
        "risk_category": ["low", "medium", "high"][risk_label],
    }


samples = []
for _ in range(400):
    samples.append(generate_sample(0))
for _ in range(350):
    samples.append(generate_sample(1))
for _ in range(250):
    samples.append(generate_sample(2))

random.shuffle(samples)
df = pd.DataFrame(samples)
df.to_csv("sample_behavioral_dataset.csv", index=False)

print(f"Dataset generated: {len(df)} samples")
print(df["risk_category"].value_counts())
print("\nFeature statistics:")
print(df.describe())

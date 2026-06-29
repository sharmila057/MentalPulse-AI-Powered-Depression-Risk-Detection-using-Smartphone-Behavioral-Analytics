"""
Train LSTM model for time-series depression risk detection.
Run: python train_lstm.py

Output: ../models/lstm_model.h5
Requires: tensorflow, keras
"""
import os
import numpy as np
import pandas as pd
import json

try:
    import tensorflow as tf
    from tensorflow.keras.models import Sequential
    from tensorflow.keras.layers import LSTM, Dense, Dropout, BatchNormalization
    from tensorflow.keras.callbacks import EarlyStopping, ModelCheckpoint, ReduceLROnPlateau
    from tensorflow.keras.optimizers import Adam
    from sklearn.model_selection import train_test_split
    from sklearn.preprocessing import StandardScaler
    from sklearn.metrics import classification_report
    print(f"TensorFlow version: {tf.__version__}")
except ImportError:
    print("TensorFlow not installed. Run: pip install tensorflow")
    exit(1)

SEQUENCE_LENGTH = 7  # 7 days of behavioral data
N_FEATURES = 7
N_CLASSES = 3
DATA_PATH = os.path.join(os.path.dirname(__file__), "../data/sample_behavioral_dataset.csv")

FEATURES = [
    "sleep_hours",
    "screen_time_hours",
    "social_media_hours",
    "steps_count_normalized",
    "mood_score_normalized",
    "typing_wpm_normalized",
    "typing_accuracy_normalized",
]


def generate_sequences(df, seq_len=7):
    """Generate sliding window sequences from tabular data."""
    X_seq, y_seq = [], []
    for label in df["risk_label"].unique():
        subset = df[df["risk_label"] == label][FEATURES].values
        for i in range(len(subset) - seq_len + 1):
            seq = subset[i:i + seq_len]
            # Add slight noise for augmentation
            noise = np.random.normal(0, 0.02, seq.shape)
            X_seq.append(seq + noise)
            y_seq.append(label)
    return np.array(X_seq), np.array(y_seq)


# ── Load data ─────────────────────────────────────────────────────────────────
if not os.path.exists(DATA_PATH):
    print("Generating dataset first...")
    exec(open(os.path.join(os.path.dirname(__file__), "../data/generate_dataset.py")).read())

df = pd.read_csv(DATA_PATH)
X, y = generate_sequences(df, SEQUENCE_LENGTH)

print(f"Generated {len(X)} sequences of shape {X.shape}")

# One-hot encode labels
y_cat = tf.keras.utils.to_categorical(y, N_CLASSES)
X_train, X_test, y_train, y_test = train_test_split(X, y_cat, test_size=0.2, random_state=42)

# ── Build LSTM model ──────────────────────────────────────────────────────────
model = Sequential([
    LSTM(128, input_shape=(SEQUENCE_LENGTH, N_FEATURES), return_sequences=True),
    BatchNormalization(),
    Dropout(0.3),
    LSTM(64, return_sequences=False),
    BatchNormalization(),
    Dropout(0.3),
    Dense(32, activation="relu"),
    Dropout(0.2),
    Dense(N_CLASSES, activation="softmax"),
])

model.compile(
    optimizer=Adam(learning_rate=0.001),
    loss="categorical_crossentropy",
    metrics=["accuracy"],
)
model.summary()

# ── Callbacks ─────────────────────────────────────────────────────────────────
model_path = os.path.join(os.path.dirname(__file__), "../models/lstm_model.h5")
os.makedirs(os.path.dirname(model_path), exist_ok=True)

callbacks = [
    EarlyStopping(patience=10, restore_best_weights=True, monitor="val_accuracy"),
    ModelCheckpoint(model_path, save_best_only=True, monitor="val_accuracy"),
    ReduceLROnPlateau(factor=0.5, patience=5, min_lr=1e-6),
]

# ── Train ─────────────────────────────────────────────────────────────────────
history = model.fit(
    X_train, y_train,
    validation_data=(X_test, y_test),
    epochs=100,
    batch_size=32,
    callbacks=callbacks,
    verbose=1,
)

# ── Evaluate ─────────────────────────────────────────────────────────────────
loss, acc = model.evaluate(X_test, y_test, verbose=0)
y_pred = np.argmax(model.predict(X_test), axis=1)
y_true = np.argmax(y_test, axis=1)

print("\n" + "=" * 60)
print("  MentalPulse - LSTM Training Complete")
print("=" * 60)
print(f"  Test Accuracy: {acc:.4f} ({acc*100:.1f}%)")
print(f"  Test Loss:     {loss:.4f}")
print()
print(classification_report(y_true, y_pred, target_names=["Low", "Medium", "High"]))

# Save metadata
meta = {
    "model_type": "LSTM",
    "sequence_length": SEQUENCE_LENGTH,
    "n_features": N_FEATURES,
    "n_classes": N_CLASSES,
    "test_accuracy": round(float(acc), 4),
    "features": FEATURES,
    "classes": ["low", "medium", "high"],
    "epochs_trained": len(history.history["loss"]),
}
with open(os.path.join(os.path.dirname(__file__), "../models/lstm_metadata.json"), "w") as f:
    json.dump(meta, f, indent=2)

print(f"\nModel saved: {model_path}")

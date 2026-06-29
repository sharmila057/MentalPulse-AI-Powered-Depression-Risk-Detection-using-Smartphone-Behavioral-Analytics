# 🧠 MentalPulse — AI-Powered Early Depression Risk Detection

> **Privacy-first behavioral analytics platform that uses smartphone-like data to detect early depression risk signals using Random Forest + LSTM AI models.**

---

## 📸 Project Overview

MentalPulse is a full-stack web application designed as a **final-year B.Tech project**, hackathon showcase, and portfolio piece. It combines behavioral science, machine learning, and modern web development to provide non-invasive early mental health risk assessment.

**⚠️ Disclaimer:** MentalPulse is NOT a medical device. It is an informational tool for educational and research purposes only. Always consult a licensed mental health professional.

---

## 🏗️ Architecture

```
mentalpulse/
├── frontend/              # React + Vite + Tailwind CSS
│   ├── src/
│   │   ├── pages/         # Route-level page components
│   │   ├── components/    # Reusable UI components
│   │   │   ├── auth/      # Login / Register forms
│   │   │   ├── charts/    # Recharts visualizations
│   │   │   ├── dashboard/ # StatCard, RiskGauge
│   │   │   ├── layout/    # Sidebar navigation
│   │   │   └── typing/    # 1-minute typing test
│   │   ├── context/       # React context (AuthContext)
│   │   └── utils/         # Axios API client
│   └── Dockerfile
│
├── backend/               # FastAPI (Python)
│   ├── main.py            # App entry point + CORS
│   ├── routes/            # REST API route handlers
│   │   ├── auth.py        # /api/auth/*
│   │   ├── behavioral.py  # /api/behavioral/*
│   │   ├── prediction.py  # /api/prediction/*
│   │   ├── recommendations.py
│   │   └── admin.py       # /api/admin/*
│   ├── models/
│   │   ├── db_models.py   # SQLAlchemy ORM models
│   │   └── schemas.py     # Pydantic request/response schemas
│   ├── middleware/
│   │   └── auth.py        # JWT authentication
│   ├── config/
│   │   ├── database.py    # SQLAlchemy session setup
│   │   └── settings.py    # Environment config
│   ├── utils/
│   │   └── ml_predictor.py # RF + LSTM inference engine
│   └── Dockerfile
│
├── ml/                    # Machine Learning scripts
│   ├── data/
│   │   └── generate_dataset.py   # Synthetic dataset generator
│   ├── scripts/
│   │   ├── train_random_forest.py # RF classifier training
│   │   └── train_lstm.py          # LSTM time-series training
│   ├── models/            # Saved model files (after training)
│   └── requirements.txt
│
├── docker-compose.yml     # Full-stack Docker orchestration
└── README.md
```

---

## 🔑 Key Features

| Feature | Description |
|---|---|
| 🔐 JWT Authentication | Secure register/login/logout with bcrypt passwords |
| 📋 Behavioral Logging | 6-step guided data entry (sleep, screen, activity, mood, typing) |
| ⌨️ Typing Test | 1-minute test computing WPM, accuracy, and mistake count |
| 🤖 AI Risk Detection | Random Forest + LSTM ensemble scoring |
| 📊 Visual Dashboard | Recharts graphs for all behavioral trends |
| 💡 Recommendations | Risk-level personalized wellness tips |
| 🔒 Privacy First | Anonymized data, no third-party sharing |
| ⊞ Admin Panel | Aggregated platform stats (admin-only) |

---

## 🚀 Quick Start

### Option 1: Docker (Recommended)

```bash
# Clone the repository
git clone https://github.com/yourname/mentalpulse.git
cd mentalpulse

# Start full stack
docker-compose up --build

# Access:
# Frontend: http://localhost:80
# API Docs: http://localhost:8000/api/docs
```

### Option 2: Manual Setup

#### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate        # Linux/Mac
# venv\Scripts\activate         # Windows

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env and set your SECRET_KEY

# Start the server
uvicorn main:app --reload --port 8000
```

#### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start dev server (proxies /api to localhost:8000)
npm run dev

# Access: http://localhost:3000
```

---

## 🤖 ML Model Training

### Step 1: Generate Dataset

```bash
cd ml/data
python generate_dataset.py
# Creates: sample_behavioral_dataset.csv (1000 samples)
```

### Step 2: Train Random Forest

```bash
cd ml/scripts
pip install -r ../requirements.txt

python train_random_forest.py
# Output: ../models/rf_model.pkl
# Output: ../models/rf_metadata.json
```

### Step 3: Train LSTM (Optional — requires TensorFlow)

```bash
python train_lstm.py
# Output: ../models/lstm_model.h5
# Output: ../models/lstm_metadata.json
```

### Step 4: Connect Model to Backend

```bash
# Copy trained model to backend accessible path
cp ml/models/rf_model.pkl backend/
# The backend auto-loads rf_model.pkl on startup
# Falls back to rule-based scoring if model not found
```

---

## 📡 API Documentation

Full interactive docs available at: `http://localhost:8000/api/docs`

### Authentication Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register new user | ❌ |
| POST | `/api/auth/login` | Login, returns JWT | ❌ |
| GET | `/api/auth/me` | Get current user profile | ✅ |
| PUT | `/api/auth/me` | Update profile name | ✅ |

**Register Request:**
```json
{
  "email": "user@example.com",
  "password": "securepass123",
  "full_name": "Jane Smith"
}
```

**Login Response:**
```json
{
  "access_token": "eyJ...",
  "token_type": "bearer",
  "user": { "id": "uuid", "email": "...", "is_admin": false }
}
```

### Behavioral Data Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/behavioral/entry` | Log a new behavioral entry |
| GET | `/api/behavioral/entries?days=14` | Fetch entries (last N days) |
| GET | `/api/behavioral/latest` | Get most recent entry |
| GET | `/api/behavioral/summary?days=7` | Aggregated weekly stats |
| DELETE | `/api/behavioral/entry/{id}` | Delete an entry |

**Entry Request Body:**
```json
{
  "sleep_hours": 7.5,
  "sleep_quality": 4,
  "screen_time_hours": 5.0,
  "social_media_hours": 1.5,
  "productivity_hours": 2.5,
  "steps_count": 7500,
  "activity_level": "medium",
  "mood_score": 7,
  "typing_wpm": 58.3,
  "typing_accuracy": 91.2,
  "typing_mistakes": 4
}
```

### Prediction Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/prediction/predict` | Run AI risk prediction |
| GET | `/api/prediction/history?limit=10` | Past predictions |
| GET | `/api/prediction/latest` | Most recent prediction |

**Prediction Response:**
```json
{
  "id": "uuid",
  "risk_level": "medium",
  "confidence_score": 0.582,
  "rf_score": 0.541,
  "lstm_score": 0.623,
  "created_at": "2024-03-15T10:30:00"
}
```

### Recommendations Endpoint

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/recommendations` | Personalized recommendations |

### Admin Endpoints (Admin users only)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/stats` | Aggregated platform statistics |
| GET | `/api/admin/users` | List all registered users |

---

## 🗄️ Database Schema

### Users Table
```sql
CREATE TABLE users (
  id            TEXT PRIMARY KEY,          -- UUID
  email         TEXT UNIQUE NOT NULL,
  hashed_password TEXT NOT NULL,
  full_name     TEXT,
  is_active     BOOLEAN DEFAULT TRUE,
  is_admin      BOOLEAN DEFAULT FALSE,
  created_at    DATETIME,
  updated_at    DATETIME
);
```

### Behavioral Entries Table
```sql
CREATE TABLE behavioral_entries (
  id                  TEXT PRIMARY KEY,
  user_id             TEXT REFERENCES users(id),
  date                DATETIME,
  sleep_hours         FLOAT,
  sleep_quality       INTEGER,              -- 1-5
  screen_time_hours   FLOAT,
  social_media_hours  FLOAT,
  productivity_hours  FLOAT,
  steps_count         INTEGER,
  activity_level      TEXT,                -- low/medium/high
  mood_score          INTEGER,             -- 1-10
  typing_wpm          FLOAT,
  typing_accuracy     FLOAT,
  typing_mistakes     INTEGER,
  created_at          DATETIME
);
```

### Predictions Table
```sql
CREATE TABLE predictions (
  id               TEXT PRIMARY KEY,
  user_id          TEXT REFERENCES users(id),
  risk_level       TEXT,                   -- low/medium/high
  confidence_score FLOAT,
  rf_score         FLOAT,
  lstm_score       FLOAT,
  features_used    TEXT,                   -- JSON
  created_at       DATETIME
);
```

---

## 🧪 Testing Guide

### 1. Register and Login

```bash
# Register
curl -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"password123","full_name":"Test User"}'

# Login
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"password123"}'
```

### 2. Log Behavioral Data

```bash
TOKEN="<your_jwt_token>"

curl -X POST http://localhost:8000/api/behavioral/entry \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "sleep_hours": 5.5,
    "sleep_quality": 2,
    "screen_time_hours": 8,
    "social_media_hours": 4,
    "steps_count": 1500,
    "activity_level": "low",
    "mood_score": 4,
    "typing_wpm": 35,
    "typing_accuracy": 78,
    "typing_mistakes": 12
  }'
```

### 3. Run Prediction

```bash
curl -X POST http://localhost:8000/api/prediction/predict \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"days": 7}'
```

### 4. Get Recommendations

```bash
curl http://localhost:8000/api/recommendations \
  -H "Authorization: Bearer $TOKEN"
```

---

## 🧠 ML Model Architecture

### Random Forest Classifier
- **Algorithm:** RandomForestClassifier (scikit-learn)
- **Features:** 7 behavioral metrics (sleep, screen time, social media, steps, mood, typing WPM, accuracy)
- **Classes:** Low (0), Medium (1), High (2) risk
- **Training:** 1000 synthetic samples, 80/20 split, 5-fold CV
- **Expected accuracy:** ~88–92%

### LSTM Time-Series Model
- **Architecture:** 2-layer LSTM (128→64 units) + Dense
- **Input:** 7-day behavioral sequences
- **Output:** 3-class softmax probability
- **Regularization:** BatchNorm + Dropout (0.3)
- **Training:** 100 epochs, early stopping

### Prediction Pipeline
```
User behavioral entries (7 days)
         ↓
   Feature Extraction
         ↓
   ┌─────────────┐   ┌──────────────┐
   │ Random      │   │ LSTM Trend   │
   │ Forest (60%)│   │ Analysis(40%)│
   └─────────────┘   └──────────────┘
         ↓                   ↓
      RF Score          LSTM Score
              ↓
       Ensemble Score (blended)
              ↓
     Risk Level Classification
     (Low < 0.35 | Medium < 0.65 | High ≥ 0.65)
```

---

## 🔐 Security Features

- **Password hashing:** bcrypt with salt rounds
- **JWT tokens:** HS256 signed, 24-hour expiry
- **CORS:** Configured for specific origins only
- **Data anonymization:** User IDs are UUIDs, no PII in behavioral records
- **Admin protection:** Role-based access control middleware

---

## 📱 UI Pages

| Route | Page | Description |
|-------|------|-------------|
| `/` | Landing | Marketing homepage |
| `/register` | Register | Account creation |
| `/login` | Login | Authentication |
| `/dashboard` | Dashboard | Overview + charts |
| `/collect` | Data Collection | 6-step behavioral logging |
| `/prediction` | Risk Analysis | AI prediction + history |
| `/recommendations` | Recommendations | Personalized wellness tips |
| `/profile` | Profile | User settings |
| `/admin` | Admin Panel | Aggregated insights (admin) |

---

## 🌍 Environment Variables

### Backend (`backend/.env`)
```env
SECRET_KEY=your-super-secret-jwt-key
DATABASE_URL=sqlite:///./mentalpulse.db
ACCESS_TOKEN_EXPIRE_MINUTES=1440
ML_MODEL_PATH=../ml/models/
ENVIRONMENT=development
```

### Production with PostgreSQL
```env
DATABASE_URL=postgresql://user:password@host:5432/mentalpulse
```

---

## 📦 Tech Stack Summary

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS, Recharts |
| Backend | FastAPI, SQLAlchemy, Pydantic |
| Auth | JWT (python-jose), bcrypt (passlib) |
| Database | SQLite (dev) / PostgreSQL (prod) |
| ML | scikit-learn, TensorFlow/Keras, NumPy |
| Deployment | Docker, Docker Compose, Nginx |

---

## 👩‍💻 Team & Credits

Built as a **B.Tech Final Year Project** demonstrating:
- Full-stack web development
- RESTful API design
- Machine learning integration
- Mental health domain knowledge
- Privacy-first engineering

---

## 📄 License

MIT License — Free to use for educational and portfolio purposes.

---

*MentalPulse — Because early detection changes lives.*
# MentalPulse-AI-Powered-Depression-Risk-Detection-using-Smartphone-Behavioral-Analytics

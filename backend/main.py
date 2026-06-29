from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
import uvicorn

from config.database import engine, Base
from routes import auth, behavioral, prediction, admin, recommendations

# Create all tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="MentalPulse API",
    description="AI-Powered Early Depression Risk Detection using Smartphone Behavioral Analytics",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(auth.router,            prefix="/api/auth",            tags=["Authentication"])
app.include_router(behavioral.router,      prefix="/api/behavioral",      tags=["Behavioral Data"])
app.include_router(prediction.router,      prefix="/api/prediction",      tags=["ML Prediction"])
app.include_router(recommendations.router, prefix="/api/recommendations", tags=["Recommendations"])
app.include_router(admin.router,           prefix="/api/admin",           tags=["Admin"])


@app.get("/api/health")
def health_check():
    return {"status": "healthy", "service": "MentalPulse API", "version": "1.0.0"}


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

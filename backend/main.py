#!/usr/bin/env python3
"""
Main FastAPI application for URINALYSIS project
Unified backend serving MRI and IoT kidney stone prediction models
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import uvicorn
import os
from dotenv import load_dotenv

from routers import auth, mri, iot
from database import init_database

# Load environment variables
load_dotenv()

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    init_database()
    yield
    # Shutdown
    pass

app = FastAPI(
    title="URINALYSIS API",
    description="Unified API for kidney stone detection using MRI and IoT data",
    version="1.0.0",
    lifespan=lifespan
)

# Add CORS middleware
cors_origins = os.getenv('CORS_ORIGINS', 'http://localhost:5173,http://localhost:5174,http://localhost:5175').split(',')
app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router, prefix="/api/v1/auth", tags=["Authentication"])
app.include_router(mri.router, prefix="/api/v1", tags=["MRI Predictions"])
app.include_router(iot.router, prefix="/api/v1", tags=["IoT Predictions"])

@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "message": "URINALYSIS API is running",
        "version": "1.0.0",
        "endpoints": {
            "auth_register": "/api/v1/auth/register",
            "auth_login": "/api/v1/auth/login",
            "auth_verify": "/api/v1/auth/verify",
            "mri_prediction": "/api/v1/predict/mri",
            "iot_prediction": "/api/v1/predict/iot",
            "health": "/health"
        }
    }

@app.get("/health")
async def health_check():
    """Detailed health check"""
    try:
        from models.mri_model_loader import get_mri_model_status
        from models.iot_model_loader import get_iot_model_status
        
        return {
            "status": "healthy",
            "database": "connected",
            "auth": "available",
            "models": {
                "mri": get_mri_model_status(),
                "iot": get_iot_model_status()
            }
        }
    except Exception as e:
        return {
            "status": "healthy",
            "database": "connected",
            "auth": "available",
            "models": {"error": str(e)}
        }

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

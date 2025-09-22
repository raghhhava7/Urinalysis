#!/usr/bin/env python3
"""
Unified Backend API for URINALYSIS Project
Serves both MRI and IoT kidney stone prediction models
"""

from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uvicorn
import os
import sys
import tempfile
import shutil
from typing import Dict, List
import numpy as np
from PIL import Image

# Add paths to import our models
sys.path.append('../MRImodel')
sys.path.append('../IOTmodel')

from ultralytics import YOLO
from predict import KidneyStonePredictor

app = FastAPI(title="URINALYSIS API", description="Kidney Stone Detection API", version="1.0.0")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure this for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize models
mri_model = None
iot_predictor = None

class UrinalysisData(BaseModel):
    gravity: float
    ph: float
    osmo: float
    cond: float
    urea: float
    calc: float

class PredictionResponse(BaseModel):
    success: bool
    prediction: int
    prediction_label: str
    confidence: float
    details: Dict

@app.on_event("startup")
async def startup_event():
    """Initialize models on startup"""
    global mri_model, iot_predictor
    
    try:
        # Load MRI model
        mri_model_path = "../MRImodel/Model/weights/last.pt"
        if os.path.exists(mri_model_path):
            mri_model = YOLO(mri_model_path)
            print("MRI model loaded successfully")
        else:
            print(f"Warning: MRI model not found at {mri_model_path}")
        
        # Load IoT model
        iot_model_path = "../IOTmodel/kidney_stone_model.pkl"
        if os.path.exists(iot_model_path):
            iot_predictor = KidneyStonePredictor(iot_model_path)
            print("IoT model loaded successfully")
        else:
            print(f"Warning: IoT model not found at {iot_model_path}")
            
    except Exception as e:
        print(f"Error loading models: {e}")

@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "message": "URINALYSIS API is running",
        "mri_model_loaded": mri_model is not None,
        "iot_model_loaded": iot_predictor is not None
    }

@app.post("/predict_mri", response_model=PredictionResponse)
async def predict_mri(file: UploadFile = File(...)):
    """
    Predict kidney stones from MRI image
    """
    if mri_model is None:
        raise HTTPException(status_code=503, detail="MRI model not loaded")
    
    # Validate file type
    if not file.content_type.startswith('image/'):
        raise HTTPException(status_code=400, detail="File must be an image")
    
    try:
        # Save uploaded file temporarily
        with tempfile.NamedTemporaryFile(delete=False, suffix='.jpg') as tmp_file:
            shutil.copyfileobj(file.file, tmp_file)
            tmp_path = tmp_file.name
        
        # Run prediction
        results = mri_model(tmp_path, save=False, show_labels=False)
        
        # Process results
        predictions_data = []
        for result in results:
            boxes = result.boxes
            names = result.names
            
            if boxes is not None:
                for box in boxes:
                    class_name = names[int(box.cls.item())]
                    confidence = box.conf.item() if box.conf is not None else 0.0
                    x_center, y_center, width, height = box.xywh[0]
                    
                    predictions_data.append({
                        "class": class_name,
                        "confidence": round(confidence, 4),
                        "bbox": {
                            "x_center": round(x_center.item(), 2),
                            "y_center": round(y_center.item(), 2),
                            "width": round(width.item(), 2),
                            "height": round(height.item(), 2)
                        }
                    })
        
        # Clean up temporary file
        os.unlink(tmp_path)
        
        # Determine overall prediction
        has_stones = len(predictions_data) > 0
        max_confidence = max([p["confidence"] for p in predictions_data]) if predictions_data else 0.0
        
        return PredictionResponse(
            success=True,
            prediction=1 if has_stones else 0,
            prediction_label="Kidney Stones Detected" if has_stones else "No Kidney Stones",
            confidence=max_confidence,
            details={
                "detections": predictions_data,
                "total_detections": len(predictions_data),
                "filename": file.filename
            }
        )
        
    except Exception as e:
        # Clean up on error
        if 'tmp_path' in locals():
            try:
                os.unlink(tmp_path)
            except:
                pass
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")

@app.post("/predict_iot", response_model=PredictionResponse)
async def predict_iot(data: UrinalysisData):
    """
    Predict kidney stones from urinalysis data
    """
    if iot_predictor is None:
        raise HTTPException(status_code=503, detail="IoT model not loaded")
    
    try:
        # Convert input to dictionary
        features = {
            "gravity": data.gravity,
            "ph": data.ph,
            "osmo": data.osmo,
            "cond": data.cond,
            "urea": data.urea,
            "calc": data.calc
        }
        
        # Make prediction
        result = iot_predictor.predict_single(features)
        
        return PredictionResponse(
            success=True,
            prediction=result["prediction"],
            prediction_label=result["prediction_label"],
            confidence=result["confidence"],
            details={
                "probability_no_stones": result["probability_no_stones"],
                "probability_stones": result["probability_stones"],
                "input_features": result["input_features"]
            }
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")

@app.get("/models/status")
async def models_status():
    """Get status of loaded models"""
    return {
        "mri_model": {
            "loaded": mri_model is not None,
            "type": "YOLOv8n" if mri_model else None
        },
        "iot_model": {
            "loaded": iot_predictor is not None,
            "type": "Logistic Regression" if iot_predictor else None
        }
    }

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)

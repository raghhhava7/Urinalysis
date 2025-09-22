#!/usr/bin/env python3
"""
IoT Router
Handles urinalysis data prediction for kidney stone detection
"""

from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, Field
from typing import Dict, Any

from models.iot_model_loader import predict_iot
from database import save_test_result
from routers.auth import get_current_user
from services.email_service import send_test_results_email

router = APIRouter()

class UrinalysisData(BaseModel):
    gravity: float = Field(..., description="Specific gravity of urine", ge=1.0, le=1.1)
    ph: float = Field(..., description="pH level", ge=4.0, le=9.0)
    osmo: float = Field(..., description="Osmolarity", ge=0, le=2000)
    cond: float = Field(..., description="Conductivity", ge=0, le=50)
    urea: float = Field(..., description="Urea concentration", ge=0, le=1000)
    calc: float = Field(..., description="Calcium concentration", ge=0, le=20)

class IoTPredictionResponse(BaseModel):
    success: bool
    prediction: int
    prediction_label: str
    confidence: float
    details: Dict[str, Any]

@router.post("/predict/iot", response_model=IoTPredictionResponse)
async def predict_iot_endpoint(data: UrinalysisData, current_user: dict = Depends(get_current_user)):
    """
    Predict kidney stone presence from urinalysis data
    
    - **gravity**: Specific gravity of urine (1.0-1.1)
    - **ph**: pH level (4.0-9.0)
    - **osmo**: Osmolarity (0-2000)
    - **cond**: Conductivity (0-50)
    - **urea**: Urea concentration (0-1000)
    - **calc**: Calcium concentration (0-20)
    
    Returns prediction results with probabilities
    """
    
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
        result = predict_iot(features)
        
        # Save test result to database
        try:
            test_data = {
                "input_parameters": features
            }
            
            result_details = {
                "probability_no_stones": result["probability_no_stones"],
                "probability_stones": result["probability_stones"],
                "risk_factors": result.get("risk_factors", []),
                "recommendations": result.get("recommendations", []),
                "summary": result.get("summary", "")
            }
            
            save_test_result(
                user_id=current_user['user_id'],
                test_type='iot',
                prediction=result["prediction"],
                prediction_label=result["prediction_label"],
                confidence=result["confidence"],
                test_data=test_data,
                result_details=result_details
            )
            print(f"IoT test result saved for user {current_user['user_id']}")
            
            # Send email notification
            try:
                email_prediction_result = {
                    'confidence': result["confidence"],
                    'result': result["prediction_label"],
                    'stones_detected': result["prediction"] == 1
                }
                
                email_additional_data = {
                    'test_data': features
                }
                
                email_sent = await send_test_results_email(
                    user_email=current_user['email'],
                    user_name=current_user.get('name', 'User'),
                    test_type='iot',
                    prediction_result=email_prediction_result,
                    additional_data=email_additional_data
                )
                
                if email_sent:
                    print(f"Email notification sent successfully to {current_user['email']}")
                else:
                    print(f"Failed to send email notification to {current_user['email']}")
                    
            except Exception as email_error:
                print(f"Email notification error: {str(email_error)}")
                # Don't fail the request if email fails
            
        except Exception as e:
            print(f"Failed to save IoT test result: {e}")
            # Don't fail the request if database save fails
        
        return IoTPredictionResponse(
            success=True,
            prediction=result["prediction"],
            prediction_label=result["prediction_label"],
            confidence=result["confidence"],
            details={
                "probability_no_stones": result["probability_no_stones"],
                "probability_stones": result["probability_stones"],
                "confidence_percentage": result.get("confidence_percentage", ""),
                "risk_factors": result.get("risk_factors", []),
                "recommendations": result.get("recommendations", []),
                "summary": result.get("summary", ""),
                "input_features": result["input_features"]
            }
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")

@router.get("/iot/status")
async def iot_model_status():
    """Get IoT model status"""
    from models.iot_model_loader import get_iot_model_status
    return get_iot_model_status()

@router.get("/iot/sample")
async def get_sample_data():
    """Get sample urinalysis data for testing"""
    return {
        "samples": [
            {
                "name": "Normal Sample",
                "data": {
                    "gravity": 1.013,
                    "ph": 6.19,
                    "osmo": 443,
                    "cond": 14.8,
                    "urea": 124,
                    "calc": 1.45
                }
            },
            {
                "name": "High Risk Sample",
                "data": {
                    "gravity": 1.025,
                    "ph": 5.4,
                    "osmo": 703,
                    "cond": 23.6,
                    "urea": 394,
                    "calc": 4.18
                }
            }
        ]
    }

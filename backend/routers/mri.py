#!/usr/bin/env python3
"""
MRI Router
Handles MRI image upload and kidney stone prediction with Cloudinary storage
"""

from fastapi import APIRouter, File, UploadFile, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel
from typing import Dict, Any, Optional
import tempfile
import os
import cloudinary
import cloudinary.uploader
from cloudinary.utils import cloudinary_url

from models.mri_model_loader import predict_mri
from database import save_test_result
from routers.auth import get_current_user
from services.email_service import send_test_results_email

# Configure Cloudinary
cloudinary.config(
    cloud_name="dqa8shhpv",
    api_key="846435382622473",
    api_secret="q66-2B1314Jhl2qHu6kLPF0Eh8o"
)

router = APIRouter()

class MRIPredictionResponse(BaseModel):
    success: bool
    prediction: int
    prediction_label: str
    confidence: float
    details: Dict[str, Any]
    image_url: str
    annotated_image_url: Optional[str] = None
    cloudinary_public_id: str

@router.post("/predict/mri", response_model=MRIPredictionResponse)
async def predict_mri_endpoint(file: UploadFile = File(...), current_user: dict = Depends(get_current_user)):
    """
    Upload MRI image and predict kidney stone presence
    
    - **file**: MRI image file (jpg, jpeg, png)
    - Returns prediction results and Cloudinary image URL
    """
    
    # Validate file type
    if not file.content_type or not file.content_type.startswith('image/'):
        raise HTTPException(status_code=400, detail="File must be an image")
    
    # Validate file size (max 10MB)
    if file.size and file.size > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File size must be less than 10MB")
    
    temp_file_path = None
    
    try:
        # Create temporary file
        with tempfile.NamedTemporaryFile(delete=False, suffix='.jpg') as tmp_file:
            content = await file.read()
            tmp_file.write(content)
            temp_file_path = tmp_file.name
        
        # Upload to Cloudinary
        print(f"Uploading to Cloudinary: {temp_file_path}")
        try:
            upload_result = cloudinary.uploader.upload(
                temp_file_path,
                folder="urinalysis/mri",
                resource_type="image",
                public_id=f"mri_{file.filename.split('.')[0]}",
                overwrite=True
            )
            print(f"Cloudinary upload successful: {upload_result.get('public_id')}")
        except Exception as cloud_error:
            print(f"Cloudinary upload failed: {str(cloud_error)}")
            raise HTTPException(status_code=500, detail=f"Image upload failed: {str(cloud_error)}")
        
        # Get Cloudinary URL
        image_url, _ = cloudinary_url(
            upload_result['public_id'],
            format="jpg",
            crop="fill",
            width=800,
            height=600
        )
        
        # Make prediction using the temporary file
        print(f"Starting MRI prediction for file: {temp_file_path}")
        try:
            prediction_result = predict_mri(temp_file_path)
            print(f"MRI prediction completed successfully")
        except Exception as pred_error:
            print(f"MRI prediction failed: {str(pred_error)}")
            raise HTTPException(status_code=500, detail=f"MRI prediction failed: {str(pred_error)}")
        
        # Save test result to database
        try:
            annotated_url = prediction_result.get("annotated_image_url")
            test_data = {
                "filename": file.filename,
                "original_image_url": image_url,
                "annotated_image_url": annotated_url,
                "cloudinary_public_id": upload_result['public_id']
            }
            
            print(f"Saving to database - Original URL: {image_url}")
            print(f"Saving to database - Annotated URL: {annotated_url}")
            
            result_details = {
                "detections": prediction_result["detections"],
                "total_detections": prediction_result["total_detections"],
                "summary": prediction_result.get("summary", "")
            }
            
            save_test_result(
                user_id=current_user['user_id'],
                test_type='mri',
                prediction=prediction_result["prediction"],
                prediction_label=prediction_result["prediction_label"],
                confidence=prediction_result["confidence"],
                test_data=test_data,
                result_details=result_details
            )
            print(f"Test result saved for user {current_user['user_id']}")
            
            # Send email notification
            try:
                email_prediction_result = {
                    'confidence': prediction_result["confidence"],
                    'result': prediction_result["prediction_label"],
                    'stones_detected': prediction_result["prediction"] == 1
                }
                
                email_additional_data = {
                    'image_url': image_url
                }
                
                email_sent = await send_test_results_email(
                    user_email=current_user['email'],
                    user_name=current_user.get('name', 'User'),
                    test_type='mri',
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
            print(f"Failed to save test result: {e}")
            # Don't fail the request if database save fails
        
        # Create response
        try:
            response_data = MRIPredictionResponse(
                success=True,
                prediction=prediction_result["prediction"],
                prediction_label=prediction_result["prediction_label"],
                confidence=prediction_result["confidence"],
                details={
                    "detections": prediction_result["detections"],
                    "total_detections": prediction_result["total_detections"],
                    "summary": prediction_result.get("summary", ""),
                    "filename": file.filename,
                    "original_image_url": image_url,
                    "annotated_image_url": prediction_result.get("annotated_image_url")
                },
                image_url=image_url,
                annotated_image_url=prediction_result.get("annotated_image_url"),
                cloudinary_public_id=upload_result['public_id']
            )
            print("Response created successfully")
            return response_data
        except Exception as response_error:
            print(f"Failed to create response: {str(response_error)}")
            raise HTTPException(status_code=500, detail=f"Response creation failed: {str(response_error)}")
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")
    
    finally:
        # Clean up temporary file
        if temp_file_path and os.path.exists(temp_file_path):
            try:
                os.unlink(temp_file_path)
            except:
                pass

@router.get("/mri/status")
async def mri_model_status():
    """Get MRI model status"""
    from models.mri_model_loader import get_mri_model_status
    return get_mri_model_status()

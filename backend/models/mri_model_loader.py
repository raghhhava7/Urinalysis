#!/usr/bin/env python3
"""
MRI Model Loader
Handles loading and managing the YOLO-based MRI kidney stone detection model
"""

import os
import sys
from typing import Optional, Dict, Any
from ultralytics import YOLO
import cloudinary
import cloudinary.uploader
from cloudinary.utils import cloudinary_url

# Configure Cloudinary
cloudinary.config(
    cloud_name="dqa8shhpv",
    api_key="846435382622473",
    api_secret="q66-2B1314Jhl2qHu6kLPF0Eh8o"
)

# Global model instance
_mri_model: Optional[YOLO] = None
_model_loaded = False

def load_mri_model() -> Optional[YOLO]:
    """Load the MRI model if not already loaded"""
    global _mri_model, _model_loaded
    
    if _model_loaded and _mri_model is not None:
        return _mri_model
    
    try:
        # Path to the MRI model weights
        model_path = os.path.join(os.path.dirname(__file__), "../../MRImodel/Model/weights/last.pt")
        model_path = os.path.abspath(model_path)  # Get absolute path
        
        print(f"Attempting to load MRI model from: {model_path}")
        
        if not os.path.exists(model_path):
            print(f"Error: MRI model weights not found at {model_path}")
            return None
        
        print("Model file exists, loading YOLO model...")
        _mri_model = YOLO(model_path)
        _model_loaded = True
        print("MRI model loaded successfully")
        return _mri_model
        
    except Exception as e:
        print(f"Error loading MRI model: {e}")
        _model_loaded = False
        return None

def get_mri_model() -> Optional[YOLO]:
    """Get the loaded MRI model instance"""
    if not _model_loaded:
        return load_mri_model()
    return _mri_model

def predict_mri(image_path: str) -> Dict[str, Any]:
    """
    Make prediction on MRI image
    
    Args:
        image_path: Path to the image file
        
    Returns:
        Dictionary containing prediction results
    """
    model = get_mri_model()
    if model is None:
        raise RuntimeError("MRI model not loaded")
    
    try:
        # Run inference with lower confidence threshold to catch more detections
        # Use a unique save directory to avoid conflicts
        import time
        save_dir = f"temp_predictions_{int(time.time())}"
        results = model(image_path, save=True, save_dir=save_dir, name="prediction", 
                       show_labels=True, verbose=True, conf=0.1)  # Lower confidence threshold
        
        # Process results
        predictions_data = []
        annotated_image_path = None
        
        print(f"Processing {len(results)} results from model prediction...")
        
        for result in results:
            boxes = result.boxes
            names = result.names
            
            print(f"Found {len(boxes) if boxes is not None else 0} boxes in result")
            print(f"Available classes: {names}")
            
            # Get the annotated image path
            if hasattr(result, 'save_dir') and result.save_dir:
                prediction_dir = os.path.join(result.save_dir, "prediction")
                print(f"Looking for annotated image in: {prediction_dir}")
                if os.path.exists(prediction_dir):
                    image_files = [f for f in os.listdir(prediction_dir) if f.lower().endswith(('.png', '.jpg', '.jpeg'))]
                    print(f"Found image files: {image_files}")
                    if image_files:
                        annotated_image_path = os.path.join(prediction_dir, image_files[0])
                        print(f"Using annotated image: {annotated_image_path}")
                else:
                    print(f"Prediction directory does not exist: {prediction_dir}")
                    # Try to find the image in the save_dir directly
                    if os.path.exists(result.save_dir):
                        all_files = os.listdir(result.save_dir)
                        print(f"Files in save_dir: {all_files}")
                        
                        # First, look for image files directly in save_dir
                        image_files = [f for f in all_files if f.lower().endswith(('.png', '.jpg', '.jpeg'))]
                        if image_files:
                            annotated_image_path = os.path.join(result.save_dir, image_files[0])
                            print(f"Found annotated image directly in save_dir: {annotated_image_path}")
                        else:
                            # Look for subdirectories
                            for item in all_files:
                                item_path = os.path.join(result.save_dir, item)
                                if os.path.isdir(item_path):
                                    sub_files = [f for f in os.listdir(item_path) if f.lower().endswith(('.png', '.jpg', '.jpeg'))]
                                    if sub_files:
                                        annotated_image_path = os.path.join(item_path, sub_files[0])
                                        print(f"Found annotated image in subdirectory: {annotated_image_path}")
                                        break
            
            if boxes is not None and len(boxes) > 0:
                for i, box in enumerate(boxes):
                    class_id = int(box.cls.item())
                    class_name = names[class_id] if class_id in names else f"class_{class_id}"
                    confidence = box.conf.item() if box.conf is not None else 0.0
                    x_center, y_center, width, height = box.xywh[0]
                    
                    print(f"Detection {i+1}: {class_name} with confidence {confidence:.4f}")
                    
                    # Include detections with confidence > 0.05 (very low threshold)
                    if confidence > 0.05:
                        predictions_data.append({
                            "class": class_name,
                            "confidence": round(confidence, 4),
                            "confidence_percentage": f"{round(confidence * 100, 1)}%",
                            "bbox": {
                                "x_center": round(x_center.item(), 2),
                                "y_center": round(y_center.item(), 2),
                                "width": round(width.item(), 2),
                                "height": round(height.item(), 2)
                            }
                        })
            else:
                print("No boxes detected in this result")
        
        # Determine overall prediction
        has_stones = len(predictions_data) > 0
        max_confidence = max([p["confidence"] for p in predictions_data]) if predictions_data else 0.0
        
        print(f"Final result: {len(predictions_data)} detections, max confidence: {max_confidence}")
        
        # Upload annotated image to Cloudinary if it exists
        annotated_image_url = None
        if annotated_image_path and os.path.exists(annotated_image_path):
            try:
                print(f"Uploading annotated image to Cloudinary: {annotated_image_path}")
                
                # Create a unique public_id for the annotated image
                import time
                timestamp = int(time.time())
                public_id = f"annotated_mri_{timestamp}_{int(max_confidence*100)}"
                
                upload_result = cloudinary.uploader.upload(
                    annotated_image_path,
                    folder="urinalysis/mri/annotated",
                    resource_type="image",
                    public_id=public_id,
                    overwrite=True
                )
                
                # Get Cloudinary URL for annotated image
                annotated_image_url, _ = cloudinary_url(
                    upload_result['public_id'],
                    format="jpg",
                    crop="fill",
                    width=800,
                    height=600
                )
                print(f"Annotated image uploaded successfully to Cloudinary: {annotated_image_url}")
                print(f"Cloudinary public_id: {upload_result['public_id']}")
                
            except Exception as e:
                print(f"Failed to upload annotated image to Cloudinary: {e}")
                import traceback
                traceback.print_exc()
        else:
            print(f"No annotated image found to upload. Path: {annotated_image_path}, Exists: {os.path.exists(annotated_image_path) if annotated_image_path else False}")
        
        # Clean up temporary files
        import shutil
        try:
            if os.path.exists(save_dir):
                shutil.rmtree(save_dir)
                print(f"Cleaned up temporary directory: {save_dir}")
        except Exception as cleanup_error:
            print(f"Failed to cleanup directory {save_dir}: {cleanup_error}")
        
        return {
            "prediction": 1 if has_stones else 0,
            "prediction_label": "Kidney Stones Detected" if has_stones else "No Kidney Stones",
            "confidence": max_confidence,
            "detections": predictions_data,
            "total_detections": len(predictions_data),
            "annotated_image_path": annotated_image_path,
            "annotated_image_url": annotated_image_url,
            "summary": f"Found {len(predictions_data)} kidney stone(s)" if has_stones else "No kidney stones detected"
        }
        
    except Exception as e:
        print(f"MRI prediction error: {str(e)}")
        raise RuntimeError(f"MRI prediction failed: {str(e)}")

def get_mri_model_status() -> Dict[str, Any]:
    """Get status of MRI model"""
    return {
        "loaded": _model_loaded,
        "type": "YOLOv8n",
        "model_path": "../../MRImodel/Model/weights/last.pt"
    }

#!/usr/bin/env python3
"""
IoT Model Loader
Handles loading and managing the scikit-learn based IoT kidney stone prediction model
"""

import os
import sys
import pickle
import pandas as pd
import numpy as np
from typing import Optional, Dict, Any, List

# Global model instance
_iot_model = None
_model_loaded = False

def load_iot_model():
    """Load the IoT model if not already loaded"""
    global _iot_model, _model_loaded
    
    if _model_loaded and _iot_model is not None:
        return _iot_model
    
    try:
        # Path to the IoT model
        model_path = os.path.join(os.path.dirname(__file__), "../../IOTmodel/kidney_stone_model.pkl")
        
        if not os.path.exists(model_path):
            print(f"Warning: IoT model not found at {model_path}")
            return None
        
        with open(model_path, 'rb') as f:
            _iot_model = pickle.load(f)
        
        _model_loaded = True
        print("IoT model loaded successfully")
        return _iot_model
        
    except Exception as e:
        print(f"Error loading IoT model: {e}")
        _model_loaded = False
        return None

def get_iot_model():
    """Get the loaded IoT model instance"""
    if not _model_loaded:
        return load_iot_model()
    return _iot_model

def predict_iot(features: Dict[str, float]) -> Dict[str, Any]:
    """
    Make prediction using IoT data
    
    Args:
        features: Dictionary with urinalysis features
                 {'gravity': float, 'ph': float, 'osmo': float, 
                  'cond': float, 'urea': float, 'calc': float}
    
    Returns:
        Dictionary containing prediction results
    """
    model = get_iot_model()
    if model is None:
        raise RuntimeError("IoT model not loaded")
    
    # Feature names in the correct order
    feature_names = ['gravity', 'ph', 'osmo', 'cond', 'urea', 'calc']
    
    # Validate input features
    missing_features = set(feature_names) - set(features.keys())
    if missing_features:
        raise ValueError(f"Missing features: {missing_features}")
    
    try:
        # Create DataFrame with features in correct order
        input_data = pd.DataFrame([features])[feature_names]
        
        # Make prediction
        prediction = model.predict(input_data)[0]
        probability = model.predict_proba(input_data)[0]
        
        # Generate risk factors and recommendations
        risk_factors = []
        recommendations = []
        
        # Analyze each parameter
        if features['ph'] < 5.5:
            risk_factors.append("Low pH (acidic urine)")
            recommendations.append("Increase fluid intake and consider alkalizing foods")
        elif features['ph'] > 7.0:
            risk_factors.append("High pH (alkaline urine)")
            recommendations.append("Monitor for infection and consult healthcare provider")
        
        if features['gravity'] > 1.025:
            risk_factors.append("High specific gravity (concentrated urine)")
            recommendations.append("Increase water intake to dilute urine")
        
        if features['calc'] > 3.0:
            risk_factors.append("Elevated calcium levels")
            recommendations.append("Consider dietary calcium management and medical consultation")
        
        if features['osmo'] > 600:
            risk_factors.append("High osmolarity")
            recommendations.append("Increase hydration and monitor electrolyte balance")
        
        if features['cond'] > 20:
            risk_factors.append("High conductivity")
            recommendations.append("Monitor mineral intake and stay well-hydrated")
        
        if not risk_factors:
            recommendations.append("Maintain current healthy habits and regular hydration")
        
        return {
            "prediction": int(prediction),
            "prediction_label": "Kidney Stones Detected" if prediction == 1 else "No Kidney Stones",
            "probability_no_stones": float(probability[0]),
            "probability_stones": float(probability[1]),
            "confidence": float(max(probability)),
            "confidence_percentage": f"{round(max(probability) * 100, 1)}%",
            "input_features": features,
            "risk_factors": risk_factors,
            "recommendations": recommendations,
            "summary": f"{'High' if prediction == 1 else 'Low'} risk of kidney stones based on urinalysis parameters"
        }
        
    except Exception as e:
        raise RuntimeError(f"IoT prediction failed: {str(e)}")

def get_iot_model_status() -> Dict[str, Any]:
    """Get status of IoT model"""
    return {
        "loaded": _model_loaded,
        "type": "Scikit-learn Classifier",
        "model_path": "../../IOTmodel/kidney_stone_model.pkl",
        "features": ['gravity', 'ph', 'osmo', 'cond', 'urea', 'calc']
    }

def get_sample_data() -> Dict[str, Any]:
    """Get sample data for testing"""
    return {
        "normal_case": {
            "gravity": 1.013,
            "ph": 6.19,
            "osmo": 443,
            "cond": 14.8,
            "urea": 124,
            "calc": 1.45
        },
        "high_risk_case": {
            "gravity": 1.025,
            "ph": 5.4,
            "osmo": 703,
            "cond": 23.6,
            "urea": 394,
            "calc": 4.18
        }
    }

#!/usr/bin/env python3
"""
Authentication Router
Handles user registration, login, and JWT token management
"""

from fastapi import APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, EmailStr
from typing import Optional, Dict, Any
import os
from dotenv import load_dotenv

from database import create_user, authenticate_user, verify_jwt_token, generate_jwt_token, get_user_test_history

load_dotenv()

router = APIRouter()
security = HTTPBearer()

class UserRegistration(BaseModel):
    email: EmailStr
    password: str
    full_name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class AuthResponse(BaseModel):
    success: bool
    message: str
    token: Optional[str] = None
    user: Optional[Dict[str, Any]] = None

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """Get current authenticated user from JWT token"""
    token = credentials.credentials
    payload = verify_jwt_token(token)
    
    if not payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token"
        )
    
    return payload

@router.post("/register", response_model=AuthResponse)
async def register_user(user_data: UserRegistration):
    """Register a new user"""
    try:
        user = create_user(user_data.email, user_data.password, user_data.full_name)
        
        if not user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="User already exists or registration failed"
            )
        
        # Generate JWT token
        token = generate_jwt_token(user['id'], user['email'])
        
        return AuthResponse(
            success=True,
            message="User registered successfully",
            token=token,
            user={
                'id': user['id'],
                'email': user['email'],
                'full_name': user['full_name']
            }
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Registration failed: {str(e)}"
        )

@router.post("/login", response_model=AuthResponse)
async def login_user(login_data: UserLogin):
    """Authenticate user and return JWT token"""
    try:
        user = authenticate_user(login_data.email, login_data.password)
        
        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password"
            )
        
        # Generate JWT token
        token = generate_jwt_token(user['id'], user['email'])
        
        return AuthResponse(
            success=True,
            message="Login successful",
            token=token,
            user=user
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Login failed: {str(e)}"
        )

@router.get("/verify")
async def verify_token(current_user: dict = Depends(get_current_user)):
    """Verify JWT token and return user info"""
    return {
        "success": True,
        "message": "Token is valid",
        "user": {
            'id': current_user['user_id'],
            'email': current_user['email']
        }
    }

@router.get("/history")
async def get_test_history(current_user: dict = Depends(get_current_user)):
    """Get user's test history"""
    try:
        history = get_user_test_history(current_user['user_id'])
        return {
            "success": True,
            "history": history
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch history: {str(e)}"
        )

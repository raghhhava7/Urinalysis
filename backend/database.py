#!/usr/bin/env python3
"""
Database connection and management for URINALYSIS backend
"""

import os
import psycopg2
from psycopg2.extras import RealDictCursor
from dotenv import load_dotenv
import bcrypt
import jwt
from datetime import datetime, timedelta
from typing import Optional, Dict, Any

# Load environment variables
load_dotenv()

DATABASE_URL = os.getenv('DATABASE_URL')
JWT_SECRET = os.getenv('JWT_SECRET', 'fallback-secret-key')

def get_db_connection():
    """Get database connection"""
    try:
        conn = psycopg2.connect(DATABASE_URL, cursor_factory=RealDictCursor)
        return conn
    except Exception as e:
        print(f"Database connection error: {e}")
        return None

def init_database():
    """Initialize database tables"""
    conn = get_db_connection()
    if not conn:
        return False
    
    try:
        cursor = conn.cursor()
        
        # Create users table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                email VARCHAR(255) UNIQUE NOT NULL,
                password_hash VARCHAR(255) NOT NULL,
                full_name VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        
        # Create test_results table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS test_results (
                id SERIAL PRIMARY KEY,
                user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
                test_type VARCHAR(50) NOT NULL,
                prediction INTEGER NOT NULL,
                prediction_label VARCHAR(100) NOT NULL,
                confidence FLOAT NOT NULL,
                test_data JSONB NOT NULL,
                result_details JSONB,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        
        conn.commit()
        cursor.close()
        conn.close()
        print("Database initialized successfully")
        return True
        
    except Exception as e:
        print(f"Database initialization error: {e}")
        conn.rollback()
        cursor.close()
        conn.close()
        return False

def hash_password(password: str) -> str:
    """Hash password using bcrypt"""
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password.encode('utf-8'), salt)
    return hashed.decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    """Verify password against hash"""
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def generate_jwt_token(user_id: int, email: str) -> str:
    """Generate JWT token"""
    payload = {
        'user_id': user_id,
        'email': email,
        'exp': datetime.utcnow() + timedelta(days=7)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm='HS256')

def verify_jwt_token(token: str) -> Optional[Dict[str, Any]]:
    """Verify JWT token"""
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=['HS256'])
        return payload
    except jwt.ExpiredSignatureError:
        return None
    except jwt.InvalidTokenError:
        return None

def create_user(email: str, password: str, full_name: str) -> Optional[Dict[str, Any]]:
    """Create new user"""
    conn = get_db_connection()
    if not conn:
        return None
    
    try:
        cursor = conn.cursor()
        
        # Check if user exists
        cursor.execute("SELECT id FROM users WHERE email = %s", (email,))
        if cursor.fetchone():
            cursor.close()
            conn.close()
            return None  # User already exists
        
        # Create user
        password_hash = hash_password(password)
        cursor.execute("""
            INSERT INTO users (email, password_hash, full_name)
            VALUES (%s, %s, %s)
            RETURNING id, email, full_name, created_at
        """, (email, password_hash, full_name))
        
        user = cursor.fetchone()
        conn.commit()
        cursor.close()
        conn.close()
        
        return dict(user)
        
    except Exception as e:
        print(f"Create user error: {e}")
        conn.rollback()
        cursor.close()
        conn.close()
        return None

def authenticate_user(email: str, password: str) -> Optional[Dict[str, Any]]:
    """Authenticate user"""
    conn = get_db_connection()
    if not conn:
        return None
    
    try:
        cursor = conn.cursor()
        cursor.execute("""
            SELECT id, email, password_hash, full_name
            FROM users WHERE email = %s
        """, (email,))
        
        user = cursor.fetchone()
        cursor.close()
        conn.close()
        
        if user and verify_password(password, user['password_hash']):
            return {
                'id': user['id'],
                'email': user['email'],
                'full_name': user['full_name']
            }
        
        return None
        
    except Exception as e:
        print(f"Authentication error: {e}")
        cursor.close()
        conn.close()
        return None

def save_test_result(user_id: int, test_type: str, prediction: int, 
                    prediction_label: str, confidence: float, 
                    test_data: Dict[str, Any], result_details: Dict[str, Any] = None) -> bool:
    """Save test result to database"""
    conn = get_db_connection()
    if not conn:
        return False
    
    try:
        cursor = conn.cursor()
        cursor.execute("""
            INSERT INTO test_results 
            (user_id, test_type, prediction, prediction_label, confidence, test_data, result_details)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
        """, (user_id, test_type, prediction, prediction_label, confidence, 
              psycopg2.extras.Json(test_data), psycopg2.extras.Json(result_details or {})))
        
        conn.commit()
        cursor.close()
        conn.close()
        return True
        
    except Exception as e:
        print(f"Save test result error: {e}")
        conn.rollback()
        cursor.close()
        conn.close()
        return False

def get_user_test_history(user_id: int, limit: int = 50) -> list:
    """Get user's test history"""
    conn = get_db_connection()
    if not conn:
        return []
    
    try:
        cursor = conn.cursor()
        cursor.execute("""
            SELECT id, test_type, prediction, prediction_label, confidence, 
                   test_data, result_details, created_at
            FROM test_results 
            WHERE user_id = %s 
            ORDER BY created_at DESC 
            LIMIT %s
        """, (user_id, limit))
        
        results = cursor.fetchall()
        cursor.close()
        conn.close()
        
        return [dict(result) for result in results]
        
    except Exception as e:
        print(f"Get test history error: {e}")
        cursor.close()
        conn.close()
        return []

# Initialize database on import
if __name__ == "__main__":
    init_database()

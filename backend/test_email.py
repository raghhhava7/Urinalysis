#!/usr/bin/env python3
"""
Test script for email service
Run this to test email functionality
"""

import asyncio
import os
from dotenv import load_dotenv
from services.email_service import send_test_results_email

# Load environment variables
load_dotenv()

async def test_mri_email():
    """Test MRI results email"""
    print("Testing MRI results email...")
    
    # Sample MRI prediction result
    prediction_result = {
        'confidence': 87.5,
        'result': 'Kidney stones detected',
        'stones_detected': True
    }
    
    additional_data = {
        'image_url': 'https://res.cloudinary.com/dqa8shhpv/image/upload/v1234567890/urinalysis/mri/sample_mri.jpg'
    }
    
    success = await send_test_results_email(
        user_email="test@example.com",  # Replace with your test email
        user_name="Test User",
        test_type='mri',
        prediction_result=prediction_result,
        additional_data=additional_data
    )
    
    if success:
        print("✅ MRI email sent successfully!")
    else:
        print("❌ Failed to send MRI email")
    
    return success

async def test_iot_email():
    """Test IoT results email"""
    print("Testing IoT results email...")
    
    # Sample IoT prediction result
    prediction_result = {
        'confidence': 92.3,
        'result': 'No kidney stones detected',
        'stones_detected': False
    }
    
    additional_data = {
        'test_data': {
            'gravity': 1.013,
            'ph': 6.19,
            'osmo': 443,
            'cond': 14.8,
            'urea': 124,
            'calc': 1.45
        }
    }
    
    success = await send_test_results_email(
        user_email="test@example.com",  # Replace with your test email
        user_name="Test User",
        test_type='iot',
        prediction_result=prediction_result,
        additional_data=additional_data
    )
    
    if success:
        print("✅ IoT email sent successfully!")
    else:
        print("❌ Failed to send IoT email")
    
    return success

async def main():
    """Main test function"""
    print("🧪 Starting email service tests...")
    print(f"📧 Email configured for: {os.getenv('EMAIL_ADDRESS', 'Not configured')}")
    print("-" * 50)
    
    # Test MRI email
    mri_success = await test_mri_email()
    print()
    
    # Test IoT email
    iot_success = await test_iot_email()
    print()
    
    # Summary
    print("-" * 50)
    if mri_success and iot_success:
        print("🎉 All email tests passed!")
    else:
        print("⚠️ Some email tests failed. Check your configuration.")
    
    print("\n📝 Note: Make sure to:")
    print("1. Update EMAIL_ADDRESS in .env file")
    print("2. Replace 'test@example.com' with your actual email")
    print("3. Check your email inbox (including spam folder)")

if __name__ == "__main__":
    asyncio.run(main())

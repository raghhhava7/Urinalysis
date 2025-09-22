#!/usr/bin/env python3
"""
Email Service for URINALYSIS project
Sends test result notifications with HTML templates and attachments
"""

import os
import aiosmtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from email.mime.image import MIMEImage
from email.mime.base import MIMEBase
from email import encoders
import asyncio
from typing import Optional, List, Dict, Any
from jinja2 import Environment, FileSystemLoader
from premailer import transform
import base64
import requests
from datetime import datetime
import logging
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class EmailService:
    def __init__(self):
        self.smtp_server = os.getenv("SMTP_SERVER", "smtp.gmail.com")
        self.smtp_port = int(os.getenv("SMTP_PORT", "587"))
        self.email = os.getenv("EMAIL_ADDRESS", "raghavganjikunta7@gmail.com")
        self.password = os.getenv("EMAIL_APP_PASSWORD", "dzkg ekkn emrr zzvw")  # App password provided
        
        # Debug logging for email configuration
        logger.info(f"Email service initialized:")
        logger.info(f"  SMTP Server: {self.smtp_server}:{self.smtp_port}")
        logger.info(f"  Email Address: {self.email}")
        logger.info(f"  Password configured: {'Yes' if self.password else 'No'}")
        
        # Setup Jinja2 environment for templates
        template_dir = os.path.join(os.path.dirname(__file__), "templates")
        os.makedirs(template_dir, exist_ok=True)
        self.jinja_env = Environment(loader=FileSystemLoader(template_dir))
        
    async def send_email(self, to_email: str, subject: str, html_content: str, 
                        attachments: Optional[List[Dict]] = None):
        """Send email with HTML content and optional attachments"""
        try:
            logger.info(f"Attempting to send email to {to_email}")
            logger.info(f"SMTP Server: {self.smtp_server}:{self.smtp_port}")
            logger.info(f"From: {self.email}")
            
            # Create message
            msg = MIMEMultipart('alternative')
            msg['From'] = self.email
            msg['To'] = to_email
            msg['Subject'] = subject
            
            # Add HTML content
            html_part = MIMEText(html_content, 'html')
            msg.attach(html_part)
            
            # Add attachments if provided
            if attachments:
                logger.info(f"Adding {len(attachments)} attachments")
                for attachment in attachments:
                    await self._add_attachment(msg, attachment)
            
            # Send email with better connection handling
            try:
                # Use context manager with proper TLS handling
                async with aiosmtplib.SMTP(hostname=self.smtp_server, port=self.smtp_port, start_tls=True) as server:
                    logger.info("SMTP connection established with TLS")
                    
                    await server.login(self.email, self.password)
                    logger.info("SMTP login successful")
                    
                    await server.send_message(msg)
                    logger.info("Email message sent successfully")
                
            except Exception as smtp_error:
                logger.error(f"SMTP error: {str(smtp_error)}")
                raise smtp_error
                
            logger.info(f"Email sent successfully to {to_email}")
            return True
            
        except Exception as e:
            logger.error(f"Failed to send email to {to_email}: {str(e)}")
            logger.error(f"Email configuration - Server: {self.smtp_server}, Port: {self.smtp_port}, From: {self.email}")
            return False
    
    async def _add_attachment(self, msg: MIMEMultipart, attachment: Dict):
        """Add attachment to email message"""
        try:
            if attachment['type'] == 'image_url':
                # Download image from URL
                response = requests.get(attachment['url'])
                if response.status_code == 200:
                    img = MIMEImage(response.content)
                    img.add_header('Content-Disposition', 
                                 f'attachment; filename="{attachment["filename"]}"')
                    msg.attach(img)
            
            elif attachment['type'] == 'image_base64':
                # Handle base64 encoded images
                image_data = base64.b64decode(attachment['data'])
                img = MIMEImage(image_data)
                img.add_header('Content-Disposition', 
                             f'attachment; filename="{attachment["filename"]}"')
                msg.attach(img)
                
            elif attachment['type'] == 'file':
                # Handle file attachments
                with open(attachment['path'], 'rb') as f:
                    part = MIMEBase('application', 'octet-stream')
                    part.set_payload(f.read())
                    encoders.encode_base64(part)
                    part.add_header('Content-Disposition', 
                                  f'attachment; filename="{attachment["filename"]}"')
                    msg.attach(part)
                    
        except Exception as e:
            logger.error(f"Failed to add attachment: {str(e)}")
    
    async def send_mri_results(self, user_email: str, user_name: str, 
                              prediction_result: Dict, image_url: str):
        """Send MRI scan results via email"""
        try:
            # Prepare template data
            template_data = {
                'user_name': user_name,
                'test_date': datetime.now().strftime('%B %d, %Y at %I:%M %p'),
                'test_type': 'MRI Kidney Stone Detection',
                'confidence': prediction_result.get('confidence', 0),
                'result': prediction_result.get('result', 'No stones detected'),
                'stones_detected': prediction_result.get('stones_detected', False),
                'image_url': image_url,
                'precautions': self._get_kidney_stone_precautions() if prediction_result.get('stones_detected') else None
            }
            
            # Render HTML template
            template = self.jinja_env.get_template('mri_results.html')
            html_content = template.render(**template_data)
            
            # Apply CSS inlining for better email client compatibility
            try:
                html_content = transform(html_content, 
                                       keep_style_tags=True,
                                       strip_important=False,
                                       remove_classes=False,
                                       cssutils_logging_level=logging.ERROR)
            except Exception as css_error:
                logger.warning(f"CSS inlining failed, using original HTML: {str(css_error)}")
                # Continue with original HTML if CSS processing fails
            
            # Prepare attachments
            attachments = []
            if image_url:
                attachments.append({
                    'type': 'image_url',
                    'url': image_url,
                    'filename': f'mri_scan_{datetime.now().strftime("%Y%m%d_%H%M%S")}.jpg'
                })
            
            # Send email
            subject = f"🏥 MRI Scan Results - {'⚠️ Kidney Stones Detected' if template_data['stones_detected'] else '✅ Clear Results'}"
            
            return await self.send_email(user_email, subject, html_content, attachments)
            
        except Exception as e:
            logger.error(f"Failed to send MRI results email: {str(e)}")
            return False
    
    async def send_iot_results(self, user_email: str, user_name: str, 
                              prediction_result: Dict, test_data: Dict):
        """Send IoT urinalysis results via email"""
        try:
            # Prepare template data
            template_data = {
                'user_name': user_name,
                'test_date': datetime.now().strftime('%B %d, %Y at %I:%M %p'),
                'test_type': 'IoT Urinalysis Detection',
                'confidence': prediction_result.get('confidence', 0),
                'result': prediction_result.get('result', 'No stones detected'),
                'stones_detected': prediction_result.get('stones_detected', False),
                'test_parameters': test_data,
                'precautions': self._get_kidney_stone_precautions() if prediction_result.get('stones_detected') else None,
                'recommendations': self._get_health_recommendations(test_data)
            }
            
            # Render HTML template
            template = self.jinja_env.get_template('iot_results.html')
            html_content = template.render(**template_data)
            
            # Apply CSS inlining for better email client compatibility
            try:
                html_content = transform(html_content, 
                                       keep_style_tags=True,
                                       strip_important=False,
                                       remove_classes=False,
                                       cssutils_logging_level=logging.ERROR)
            except Exception as css_error:
                logger.warning(f"CSS inlining failed, using original HTML: {str(css_error)}")
                # Continue with original HTML if CSS processing fails
            
            # Send email
            subject = f"🧪 Urinalysis Results - {'⚠️ Kidney Stones Detected' if template_data['stones_detected'] else '✅ Normal Results'}"
            
            return await self.send_email(user_email, subject, html_content)
            
        except Exception as e:
            logger.error(f"Failed to send IoT results email: {str(e)}")
            return False
    
    def _get_kidney_stone_precautions(self) -> List[str]:
        """Get kidney stone precautions and recommendations"""
        return [
            "💧 Increase water intake to at least 8-10 glasses per day",
            "🧂 Reduce sodium intake in your diet",
            "🥩 Limit animal protein consumption",
            "🥬 Eat more fruits and vegetables, especially citrus fruits",
            "🥛 Maintain adequate calcium intake from food sources",
            "🚫 Avoid high-oxalate foods like spinach, nuts, and chocolate in excess",
            "🏃‍♂️ Maintain regular physical activity",
            "⚖️ Maintain a healthy body weight",
            "🩺 Schedule regular follow-up appointments with your healthcare provider",
            "💊 Take prescribed medications as directed by your doctor"
        ]
    
    def _get_health_recommendations(self, test_data: Dict) -> List[str]:
        """Get personalized health recommendations based on test parameters"""
        recommendations = []
        
        # Analyze test parameters and provide recommendations
        if test_data.get('ph', 7) < 6:
            recommendations.append("🍋 Consider increasing citrus fruit intake to help alkalize urine")
        elif test_data.get('ph', 7) > 8:
            recommendations.append("🥤 Monitor alkaline intake and consult your doctor")
            
        if test_data.get('gravity', 1.020) > 1.025:
            recommendations.append("💧 Increase fluid intake - your urine appears concentrated")
            
        if test_data.get('cond', 15) > 25:
            recommendations.append("🧂 Consider reducing salt intake")
            
        if test_data.get('calc', 2) > 5:
            recommendations.append("🥛 Monitor calcium levels and discuss with your healthcare provider")
            
        if not recommendations:
            recommendations.append("✅ Your test parameters appear normal - maintain current healthy habits")
            
        return recommendations

# Global email service instance
email_service = EmailService()

async def send_test_results_email(user_email: str, user_name: str, 
                                test_type: str, prediction_result: Dict, 
                                additional_data: Dict = None):
    """Unified function to send test results email"""
    try:
        if test_type.lower() == 'mri':
            image_url = additional_data.get('image_url') if additional_data else None
            return await email_service.send_mri_results(user_email, user_name, 
                                                       prediction_result, image_url)
        elif test_type.lower() == 'iot':
            test_data = additional_data.get('test_data', {}) if additional_data else {}
            return await email_service.send_iot_results(user_email, user_name, 
                                                       prediction_result, test_data)
        else:
            logger.error(f"Unknown test type: {test_type}")
            return False
            
    except Exception as e:
        logger.error(f"Failed to send test results email: {str(e)}")
        return False

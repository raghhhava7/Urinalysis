# Email Service Documentation

## Overview
The email service automatically sends beautiful HTML email notifications to users when they complete MRI scans or IoT urinalysis tests. The emails include test results, images (for MRI), and personalized health recommendations.

## Features

### 🏥 **MRI Results Email**
- **Test results** with confidence levels
- **MRI scan images** as attachments
- **Kidney stone detection** status
- **Medical precautions** if stones are detected
- **Professional medical disclaimer**

### 🧪 **IoT Urinalysis Email**
- **Test parameters** with values and units
- **Risk assessment** based on urinalysis data
- **Personalized recommendations** based on test values
- **Health guidelines** and precautions
- **Professional medical disclaimer**

## Configuration

### Environment Variables
Add these to your `.env` file:

```env
# Email Configuration
EMAIL_ADDRESS=your-email@gmail.com
EMAIL_APP_PASSWORD=dzkg ekkn emrr zzvw
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
```

### Gmail App Password Setup
1. Enable 2-factor authentication on your Gmail account
2. Go to Google Account settings → Security → App passwords
3. Generate a new app password for "Mail"
4. Use the generated password (not your regular Gmail password)

## Email Templates

### Template Features
- **Responsive design** - Works on desktop and mobile
- **Medical branding** - Professional healthcare appearance
- **Color-coded results** - Green for normal, red for detected stones
- **Interactive elements** - Progress bars, icons, and animations
- **Accessibility** - Screen reader friendly

### Template Structure
```
services/templates/
├── mri_results.html      # MRI scan results template
└── iot_results.html      # IoT urinalysis results template
```

## API Integration

### Automatic Email Sending
Emails are automatically sent when users complete tests through these endpoints:

- **POST /api/v1/predict/mri** - Sends MRI results email
- **POST /api/v1/predict/iot** - Sends IoT results email

### Email Content

#### MRI Email Includes:
- Test date and type
- Kidney stone detection result
- Confidence percentage with visual bar
- MRI scan image attachment
- Kidney stone precautions (if detected)
- Medical disclaimer

#### IoT Email Includes:
- Test date and type
- Urinalysis parameters with values
- Risk assessment result
- Confidence percentage with visual bar
- Personalized health recommendations
- Kidney stone precautions (if high risk)
- Medical disclaimer

## Health Recommendations

### Kidney Stone Precautions
When stones are detected, emails include:
- 💧 Increase water intake (8-10 glasses daily)
- 🧂 Reduce sodium intake
- 🥩 Limit animal protein
- 🥬 Eat more fruits and vegetables
- 🥛 Maintain adequate calcium intake
- 🚫 Avoid high-oxalate foods in excess
- 🏃‍♂️ Regular physical activity
- ⚖️ Maintain healthy body weight
- 🩺 Regular medical follow-ups
- 💊 Take prescribed medications

### Personalized IoT Recommendations
Based on test parameters:
- **Low pH**: Increase citrus fruit intake
- **High pH**: Monitor alkaline intake
- **High specific gravity**: Increase fluid intake
- **High conductivity**: Reduce salt intake
- **High calcium**: Monitor calcium levels

## Testing

### Test Email Service
Run the test script to verify email functionality:

```bash
cd backend
python test_email.py
```

### Manual Testing
1. Update `test_email.py` with your email address
2. Run the test script
3. Check your email inbox (and spam folder)
4. Verify both MRI and IoT email templates

## Security Features

### Email Security
- **App passwords** instead of regular passwords
- **TLS encryption** for SMTP connections
- **No sensitive data** stored in email content
- **Professional disclaimers** for medical content

### Privacy Protection
- **User consent** required for email notifications
- **Secure image URLs** from Cloudinary
- **No personal health data** in email headers
- **HIPAA-compliant** email practices

## Error Handling

### Graceful Failures
- Email failures don't affect API responses
- Comprehensive error logging
- Retry mechanisms for temporary failures
- Fallback notifications for critical errors

### Monitoring
- Email delivery status logging
- Failed email attempt tracking
- Performance metrics collection
- Error rate monitoring

## Customization

### Template Customization
1. Edit HTML templates in `services/templates/`
2. Modify CSS styles for branding
3. Update email content and messaging
4. Add new template variables

### Email Content
- Modify precautions in `_get_kidney_stone_precautions()`
- Update recommendations in `_get_health_recommendations()`
- Customize email subjects and headers
- Add new email types for different tests

## Dependencies

```txt
aiosmtplib>=3.0.0    # Async SMTP client
jinja2>=3.1.2        # Template engine
premailer>=3.10.0    # CSS inlining for emails
```

## Troubleshooting

### Common Issues

#### Email Not Sending
1. Check Gmail app password is correct
2. Verify 2FA is enabled on Gmail account
3. Check SMTP server and port settings
4. Review firewall/network restrictions

#### Email in Spam Folder
1. Add sender to contacts
2. Mark as "Not Spam"
3. Check email authentication settings
4. Verify sender reputation

#### Template Rendering Issues
1. Check Jinja2 template syntax
2. Verify template variables are passed correctly
3. Test template rendering separately
4. Check file permissions on template directory

### Debug Mode
Enable debug logging in your `.env`:
```env
LOG_LEVEL=DEBUG
```

## Support

For email service issues:
1. Check the logs for error messages
2. Run the test script to isolate problems
3. Verify environment configuration
4. Test with a simple email first

## Future Enhancements

### Planned Features
- **Email preferences** - User control over notifications
- **Multiple languages** - Internationalization support
- **Email analytics** - Open rates and engagement tracking
- **Rich attachments** - PDF reports and detailed analysis
- **Scheduled emails** - Follow-up reminders and check-ins

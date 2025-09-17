import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from typing import Optional
from ..core.config import settings

async def send_email(
    to_email: str,
    subject: str,
    body: str,
    is_html: bool = False
) -> bool:
    """Send email using SMTP"""
    try:
        # Create message
        msg = MIMEMultipart()
        msg['From'] = settings.from_email
        msg['To'] = to_email
        msg['Subject'] = subject
        
        # Add body
        msg.attach(MIMEText(body, 'html' if is_html else 'plain'))
        
        # Create SMTP session
        server = smtplib.SMTP(settings.smtp_server, settings.smtp_port)
        server.starttls()  # Enable TLS
        server.login(settings.smtp_username, settings.smtp_password)
        
        # Send email
        text = msg.as_string()
        server.sendmail(settings.from_email, to_email, text)
        server.quit()
        
        return True
        
    except Exception as e:
        print(f"Email sending failed: {e}")
        return False

async def send_otp_email(email: str, otp_code: str, purpose: str) -> bool:
    """Send OTP via email"""
    purpose_text = {
        "registration": "complete your registration",
        "login": "complete your login",
        "password_reset": "reset your password"
    }.get(purpose, "verify your identity")
    
    subject = f"Samadhan OTP - {otp_code}"
    
    body = f"""
    <html>
        <body>
            <h2>Samadhan - Civic Issue Reporting Platform</h2>
            <p>Your One-Time Password (OTP) to {purpose_text} is:</p>
            <h1 style="color: #007bff; font-size: 32px; text-align: center;">{otp_code}</h1>
            <p>This OTP is valid for 10 minutes.</p>
            <p>If you didn't request this OTP, please ignore this email.</p>
            <br>
            <p>Best regards,<br>Samadhan Team</p>
        </body>
    </html>
    """
    
    return await send_email(email, subject, body, is_html=True)

async def send_status_update_email(
    email: str, 
    report_title: str, 
    old_status: str, 
    new_status: str,
    admin_notes: Optional[str] = None
) -> bool:
    """Send report status update notification"""
    subject = f"Samadhan - Report Status Updated: {report_title}"
    
    status_messages = {
        "acknowledged": "We have received and acknowledged your report.",
        "in_progress": "Work has begun on resolving your report.",
        "resolved": "Your report has been resolved. Thank you for helping make our community better!",
        "rejected": "Unfortunately, we cannot proceed with your report at this time."
    }
    
    status_message = status_messages.get(new_status, f"Status has been updated to: {new_status}")
    
    body = f"""
    <html>
        <body>
            <h2>Samadhan - Report Status Update</h2>
            <p><strong>Report:</strong> {report_title}</p>
            <p><strong>Status:</strong> {old_status.replace('_', ' ').title()} → {new_status.replace('_', ' ').title()}</p>
            <p>{status_message}</p>
            {f'<p><strong>Additional Notes:</strong> {admin_notes}</p>' if admin_notes else ''}
            <p>You can check the full details of your report by logging into the Samadhan app.</p>
            <br>
            <p>Thank you for using Samadhan to report civic issues.</p>
            <p>Best regards,<br>Samadhan Team</p>
        </body>
    </html>
    """
    
    return await send_email(email, subject, body, is_html=True)

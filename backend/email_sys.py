import os
import smtplib
import ssl
from smtplib import SMTPResponseException
from dotenv import load_dotenv
from email_templates import invitation_email, removal_email, monthly_reminder_email, monthly_notification_email

load_dotenv()

# Helper function to decide whether we're in debug or normal mode
def send(msg, sender_email, debug=False):
    # Debug mode: use localhost and send messages without encryption
    if debug:
        smtp_server = "localhost"
        port = 8025
        with smtplib.SMTP(smtp_server, port) as server:
            server.send_message(msg)
    
    # Normal mode: use gmail account and send messages with encryption
    else:
        smtp_server = "smtp.gmail.com"
        port = 465
        password = os.getenv("GMAIL_PASSWORD")

        context = ssl.create_default_context()
        with smtplib.SMTP_SSL(smtp_server, port, context=context) as server:
            server.login(sender_email, password)
            server.send_message(msg)


sender_email = os.getenv("GMAIL_ADDRESS")
receiver_email = os.getenv("GMAIL_USER")

# Get the message
msg = monthly_reminder_email("Calista Brigham", receiver_email, sender_email)

# Send message
try:
    send(msg, sender_email)
    print("Email successfuly sent!")
except SMTPResponseException as e:
    print(f"ERROR: {e.smtp_error}")
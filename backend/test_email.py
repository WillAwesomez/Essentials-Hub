
import os
import smtplib
import ssl
import certifi


from dotenv import load_dotenv
from email.message import EmailMessage
from email_sys import monthly_reminder_email, send

# Load environment variables from .env
from pathlib import Path

env_path = Path(__file__).resolve().parent / ".env"
load_dotenv(dotenv_path=env_path)

# Get Gmail credentials
sender_email = os.getenv("GMAIL_ADDRESS")
app_password = os.getenv("GMAIL_PASSWORD")

print("Sender email loaded:", sender_email is not None)
print("App password loaded:", app_password is not None)

# Recipient (use your own email for testing)
recipient_email = "sunghyj1@umbc.edu"

# Create email
message = EmailMessage()
message["Subject"] = "Essentials Hub - Test Email"
message["From"] = sender_email
message["To"] = recipient_email

message.set_content(
    "Hello!\n\n"
    "This is a test email sent from the Essentials Hub backend "
    "using Gmail SMTP.\n\n"
    "Email functionality is working!"
)

# Create SSL context using certifi
ssl_context = ssl.create_default_context(cafile=certifi.where())

try:
    with smtplib.SMTP("smtp.gmail.com", 587, timeout=30) as server:

        # Enable debugging to see SMTP communication
        server.set_debuglevel(1)

        # Establish encrypted connection
        server.starttls(context=ssl_context)

        # Authenticate
        server.login(sender_email, app_password)

        # Send email
        server.send_message(message)

    print("Email sent successfully!")

except Exception as error:
    print(f"Failed to send email: {type(error).__name__}: {error}")

test_first_name = "John"
test_last_name = "Jo"

msg = monthly_reminder_email(
    f"{test_first_name} {test_last_name}",
    recipient_email,
    sender_email
)

send(msg, sender_email)
print("Test email sent!")

import os
import smtplib
import ssl
from smtplib import SMTPResponseException
from dotenv import load_dotenv
from email_templates import invitation_email, removal_email, monthly_reminder_email, monthly_notification_email
from sqlalchemy import select
from models import User
from apscheduler.schedulers.background import BackgroundScheduler

load_dotenv()
sender_email = os.getenv("GMAIL_ADDRESS")
receiver_email = os.getenv("GMAIL_USER")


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


# Call when an Admin invites a new user
def send_invite(invited_user_email):
    msg = invitation_email(invited_user_email, sender_email)
    try:
        send(msg, sender_email)
        print("Email successfuly sent!")
    except SMTPResponseException as e:
        print(f"ERROR: {e.smtp_error}")


# Call when an Admin removes an existing user
def send_removal(removed_user_name, removed_user_email):
    msg = removal_email(removed_user_name, removed_user_email, sender_email)
    try:
        send(msg, sender_email)
        print("Email successfuly sent!")
    except SMTPResponseException as e:
        print(f"ERROR: {e.smtp_error}")


# Set up the monthly email reminders
def send_monthly_reminders():
    contributors = select(User).where(User.access_role == "Contributor")
    for c in contributors:
        msg = monthly_reminder_email(c.first_name + c.last_name, c.email, sender_email)
        try:
            send(msg, sender_email)
            print("Email successfuly sent!")
        except SMTPResponseException as e:
            print(f"ERROR: {e.smtp_error}")


# Set up the monthly email notifications
def send_monthly_notifications():
    viewers = User.query.all()
    for v in viewers:
        msg = monthly_notification_email(v.first_name + v.last_name, v.email, sender_email)
        try:
            send(msg, sender_email)
            print("Email successfuly sent!")
        except SMTPResponseException as e:
            print(f"ERROR: {e.smtp_error}")


# Schedule the monthly emails
scheduler = BackgroundScheduler()
scheduler.add_job(send_monthly_reminders, "cron", day=1, hour=9, minute=0) # 9am on the 1st day of each month
scheduler.add_job(send_monthly_notifications, "cron", day=7, hour=9, minute=0) # 9am on the 7th day of each month



if __name__ == "__main__":
    try:
        scheduler.start()
        print("Scheduler started. Waiting for scheduled run times...")
    except (KeyboardInterrupt, SystemExit):
        scheduler.shutdown()
        print("Scheduler stopped.")
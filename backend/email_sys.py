import os
import smtplib
import ssl
from smtplib import SMTPResponseException
from dotenv import load_dotenv
from email_templates import invitation_email, removal_email, monthly_reminder_email, monthly_notification_email
from contextlib import asynccontextmanager
from fastapi import FastAPI
from sqlalchemy import select
from database import SessionLocal
from models import User
from apscheduler.schedulers.background import BackgroundScheduler

load_dotenv()
sender_email = os.getenv("GMAIL_ADDRESS")


# Helper function to decide whether we're in debug or normal mode
def send(msg, sender_email, debug=False):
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
        print(f"\033[92mINFO\033[00m:\t  Invitation sent to {invited_user_email}")
    except SMTPResponseException as e:
        print(f"\033[91mERROR\033[00m:\t  Error sending invitation to {invited_user_email}: {e.smtp_error}")


# Call when an Admin removes an existing user
def send_removal(removed_user_name, removed_user_email):
    msg = removal_email(removed_user_name, removed_user_email, sender_email)
    try:
        send(msg, sender_email)
        print(f"\033[92mINFO\033[00m:\t  Removal notification sent to {removed_user_email}")
    except SMTPResponseException as e:
        print(f"\033[91mERROR\033[00m:\t  Error sending removal notification to {removed_user_email}: {e.smtp_error}")


# Set up the monthly email reminders
def send_monthly_reminders():
    with SessionLocal() as session:
        statement = select(User).where(User.access_role == "contributor")
        contributors = session.scalars(statement).all()

        for c in contributors:
            full_name = f"{c.first_name or ''} {c.last_name or ''}"
            msg = monthly_reminder_email(full_name, c.email, sender_email)
            try:
                send(msg, sender_email)
                print(f"\033[92mINFO\033[00m:\t  Reminder sent to {c.email}")
            except SMTPResponseException as e:
                print(f"\033[91mERROR\033[00m:\t  Error sending notification to {c.email}: {e.smtp_error}")


# Set up the monthly email notifications
def send_monthly_notifications():
    with SessionLocal() as session:
        statement = select(User) # get all users
        users = session.scalars(statement).all()
        
        for u in users:
            full_name = f"{u.first_name or ''} {u.last_name or ''}"
            msg = monthly_notification_email(full_name, u.email, sender_email)
            try:
                send(msg, sender_email)
                print(f"\033[92mINFO\033[00m:\t  Notification sent to {u.email}")
            except SMTPResponseException as e:
                print(f"\033[91mERROR\033[00m:\t  Error sending notification to {u.email}: {e.smtp_error}")


# Set up the scheduler and connect to FastAPI
scheduler = BackgroundScheduler()
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Schedule the monthly emails
    scheduler.add_job(send_monthly_reminders, "cron", day=1, hour=9, minute=0, id="monthly_reminder") # 9am on the 1st day of each month
    scheduler.add_job(send_monthly_notifications, "cron", day=7, hour=9, minute=0, id="monthly_notification") # 9am on the 7th day of each month
    
    # Start the scheduler alongside uvicorn
    scheduler.start()
    print("\033[92mINFO\033[00m:\t  Scheduler started.")

    yield # while the FastAPI server is running

    # Stop the scheduler alongside uvicorn
    scheduler.shutdown()
    print("\033[92mINFO\033[00m:\t  Scheduler stopped.")
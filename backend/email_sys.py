import os
import smtplib
import ssl
from smtplib import SMTPResponseException
from database import SessionLocal
from contextlib import asynccontextmanager
from fastapi import FastAPI
from dotenv import load_dotenv
from email_templates import invitation_email, removal_email, monthly_reminder_email, monthly_notification_email
from sqlalchemy import select
from models import User
from apscheduler.schedulers.background import BackgroundScheduler

load_dotenv()
sender_email = os.getenv("GMAIL_ADDRESS")
receiver_email = os.getenv("GMAIL_USER")


# Helper function to actually send the email
def send(msg, sender_email):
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
        raise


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
    with SessionLocal() as session:
        statement = select(User).where(
            User.access_role == "Contributor"
        )

        contributors = session.scalars(
            statement
        ).all()

        for c in contributors:
            full_name = (
                f"{c.first_name or ''} "
                f"{c.last_name or ''}"
            ).strip()

            msg = monthly_reminder_email(
                full_name,
                c.email,
                sender_email
            )

            try:
                send(msg, sender_email)

                print(
                    f"Reminder sent to {c.email}"
                )

            except SMTPResponseException as e:
                print(
                    f"ERROR sending reminder "
                    f"to {c.email}: "
                    f"{e.smtp_error}"
                )


# Set up the monthly email notifications
def send_monthly_notifications():
    with SessionLocal() as session:
        statement = select(User)

        users = session.scalars(
            statement
        ).all()

        for u in users:
            full_name = (
                f"{u.first_name or ''} "
                f"{u.last_name or ''}"
            ).strip()

            msg = monthly_notification_email(
                full_name,
                u.email,
                sender_email
            )

            try:
                send(msg, sender_email)

                print(
                    f"Notification sent to "
                    f"{u.email}"
                )

            except SMTPResponseException as e:
                print(
                    f"ERROR sending notification "
                    f"to {u.email}: "
                    f"{e.smtp_error}"
                )

scheduler = BackgroundScheduler()


@asynccontextmanager
async def lifespan(app: FastAPI):
    scheduler.add_job(
        send_monthly_reminders,
        "cron",
        day=1,
        hour=9,
        minute=0,
        id="monthly_reminder",
        replace_existing=True
    )

    scheduler.add_job(
        send_monthly_notifications,
        "cron",
        day=7,
        hour=9,
        minute=0,
        id="monthly_notification",
        replace_existing=True
    )

    scheduler.start()
    print("Scheduler started.")

    yield

    scheduler.shutdown()
    print("Scheduler stopped.")
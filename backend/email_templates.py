from email.message import EmailMessage
import datetime
import os


def frontend_url(path):
    base_url = os.getenv(
        "FRONTEND_BASE_URL",
        "http://localhost:8080"
    ).rstrip("/")

    return f"{base_url}/{path.lstrip('/')}"


def invitation_email(user_email, sender_email):
    msg = EmailMessage()
    msg["to"] = user_email
    msg["from"] = sender_email
    msg["subject"] = "Essentials Hub - Invitation"

    text = f"""\
    Hello!\n\n
    You have been invited to the Essentials Hub dashboard!\n\n
    Please use this link to create your account: {frontend_url("create-account-page/create-account-page.html")}
    """

    html = f"""\
    <html>
        <body>
            <p>Hello!<br><br>
            You have been invited to the Essentials Hub dashboard.<br><br>
            Please use this link to create your account:
            <a href="{frontend_url("create-account-page/create-account-page.html")}">Create account</a>
            </p>
        </body>
    </html>
    """

    msg.set_content(text)
    msg.add_alternative(html, subtype="html")
    return msg


def removal_email(user_name, user_email, sender_email):
    msg = EmailMessage()
    msg["to"] = f"{user_name} <{user_email}>"
    msg["from"] = sender_email
    msg["subject"] = "Essentials Hub - Access Revoked"
    
    text = f"""\
    {user_name},\n\n
    You have been removed from the Essentials Hub dashboard and will no longer be able to access it.
    """
    
    html = f"""\
    <html>
        <body>
            <p>{user_name},<br><br>
            You have been removed from the Essentials Hub dashboard and will no longer be able to access it.
            </p>
        </body>
    </html>
    """
    
    msg.set_content(text)
    msg.add_alternative(html, subtype="html")
    return msg


def monthly_reminder_email(contributor_name, contributor_email, sender_email):
    msg = EmailMessage()
    msg["to"] = f"{contributor_name} <{contributor_email}>"
    msg["from"] = sender_email
    msg["subject"] = "Essentials Hub - Data-Upload Reminder"

    today = datetime.date.today()
    first_day = today.replace(day=1)
    last_month = first_day - datetime.timedelta(days=1)
    due_date = first_day.replace(day=7)
    
    text = f"""\
    {contributor_name},\n\n
    Please upload your department's data for the month of {last_month.strftime("%B")} \
        before {due_date.strftime("%m/%d")}.\n\n
    Follow this link: {frontend_url("file-upload-page/file-upload-page.html")}
    """
    
    html = f"""\
    <html>
        <body>
            <p>{contributor_name},<br><br>
            Please upload your department's data for {last_month.strftime("%B")}
            before {due_date.strftime("%m/%d")}.<br><br>
            Follow this link: 
            <a href="{frontend_url("file-upload-page/file-upload-page.html")}">Upload data</a>
            </p>
        </body>
    </html>
    """
    
    msg.set_content(text)
    msg.add_alternative(html, subtype="html")
    return msg


def monthly_notification_email(viewer_name, viewer_email, sender_email):
    msg = EmailMessage()
    msg["to"] = f"{viewer_name} <{viewer_email}>"
    msg["from"] = sender_email
    msg["subject"] = "Essentials Hub - New Data Notification"
    
    today = datetime.date.today()
    first_day = today.replace(day=1)
    last_month = first_day - datetime.timedelta(days=1)
    
    text = f"""\
    {viewer_name},\n\n
    There is new data to view on your Essentials Hub dashboard for the month of {last_month.strftime("%B")}.\n\n
    Please sign into your account here: {frontend_url("login-page/login-page.html")}
    """
    
    html = f"""\
    <html>
        <body>
            <p>{viewer_name},<br><br>
            There is new data to view on your Essentials Hub dashboard for the month of {last_month.strftime("%B")}.<br><br>
            Please sign into your account here: 
            <a href="{frontend_url("login-page/login-page.html")}">Sign in</a>
            </p>
        </body>
    </html>
    """
    
    msg.set_content(text)
    msg.add_alternative(html, subtype="html")
    return msg
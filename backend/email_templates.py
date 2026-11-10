from email.message import EmailMessage
import datetime
import time

def invitation_email(user_name, user_email, sender_email):
    msg = EmailMessage()
    msg["to"] = f"{user_name} <{user_email}>"
    msg["from"] = sender_email
    msg["subject"] = "Essentials Hub - Invitation"

    text = f"""\
    {user_name},\n\n
    You have been invited to the Essentials Hub dashboard!\n\n
    Please use this link to create your account: http://localhost:8080/create-account-page/create-account-page.html
    """

    html = f"""\
    <html>
        <body>
            <p>{user_name},<br><br>
            You have been invited to the Essentials Hub dashboard.<br><br>
            Please use this link to create your account:
            <a href="http://localhost:8080/create-account-page/create-account-page.html">Create account</a>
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
    Please upload your department's data for {last_month.strftime("%B")} before {due_date.strftime("%m/%d")}.\n\n
    Follow this link: http://localhost:8080/file-upload-page/file-upload-page-contributor.html
    """
    
    html = f"""\
    <html>
        <body>
            <p>{contributor_name},<br><br>
            Please upload your department's data for {last_month.strftime("%B")}
            before {due_date.strftime("%m/%d")}.<br><br>
            Follow this link: 
            <a href="http://localhost:8080/file-upload-page/file-upload-page-contributor.html">Upload data</a>
            </p>
        </body>
    </html>
    """
    
    msg.set_content(text)
    msg.add_alternative(html, subtype="html")
    return msg


def monthly_notification_email(viewer_name, viewer_email, sender_email):
    pass
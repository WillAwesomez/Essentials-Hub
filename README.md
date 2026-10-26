# Essentials Hub

Essentials Hub is a dashboard for gathering, managing, and visualizing data related to UMBC Retriever Essentials services.

The application currently uses:

- HTML, CSS, and JavaScript for the frontend
- FastAPI for the backend API
- SQLAlchemy for database access
- MySQL for persistent data storage

---

## Local Development Setup

The application currently runs using **two local development servers**:

```text
Frontend
http://localhost:8080

        ↓ API requests

Backend / FastAPI
http://127.0.0.1:8000

        ↓

Local MySQL Server
essentials_hub database
```

Both servers must be running when testing frontend features that communicate with the backend.

---

## 1. Prerequisites

Install the following before running the project:

- Python 3.10 or newer
- MySQL Server 8.0
- MySQL Workbench 8.0
- Git
- Visual Studio Code

For detailed MySQL setup instructions, see:

```text
database/README.md
```

For detailed backend environment setup instructions, see:

```text
backend/README.md
```

---

## 2. Clone or Update the Repository

To clone the project:

```powershell
git clone https://github.com/worstess/Essentials-Hub.git
cd Essentials-Hub
```

If the repository is already installed locally:

```powershell
git switch main
git pull origin main
```

Open the repository in Visual Studio Code:

```powershell
code .
```

---

## 3. Set Up the Database

Open MySQL Workbench and connect to your local MySQL Server.

Execute:

```text
database/schema.sql
```

The script creates the local:

```text
essentials_hub
```

database and its required tables.

Detailed database instructions are available in:

```text
database/README.md
```

---

## 4. Configure the Backend

Open a terminal from the repository root:

```powershell
cd backend
```

Create a virtual environment if one does not already exist:

```powershell
python -m venv .venv
```

Activate it:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install the required packages:

```powershell
python -m pip install -r requirements.txt
```

Create:

```text
backend/.env
```

using:

```text
backend/.env.example
```

as the template.

Example:

```env
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_HOST=localhost
DB_PORT=3306
DB_NAME=essentials_hub
```

Do not commit the `.env` file.

---

## 5. Start the Backend Server

From inside the `backend` directory:

```powershell
python -m uvicorn main:app --reload
```

The FastAPI backend should now be available at:

```text
http://127.0.0.1:8000
```

FastAPI interactive documentation is available at:

```text
http://127.0.0.1:8000/docs
```

Keep this terminal running while using the application.

A successful startup should include:

```text
Application startup complete.
```

If the terminal displays:

```text
GET /favicon.ico 404 Not Found
```

this can currently be ignored. Browsers automatically request a favicon, but the FastAPI backend does not currently provide one.

---

## 6. Start the Frontend Server

Open a **second terminal**.

This terminal must be located at the repository root:

```text
Essentials-Hub/
```

If the terminal is currently inside `backend`, return to the repository root:

```powershell
cd ..
```

Start the frontend development server:

```powershell
python -m http.server 8080
```

The frontend is now available through:

```text
http://localhost:8080
```

Keep this terminal running as well.

### Important

Do not run the frontend server from inside:

```text
backend/
```

It must run from the repository root so that it can access folders such as:

```text
login-page/
create-account-page/
file-upload-page/
visualizations-page/
```

---

## 7. Open Application Pages

After both servers are running, frontend pages can be opened directly in the browser.

### Create Account

```text
http://localhost:8080/create-account-page/create-account-page.html
```

### Login

```text
http://localhost:8080/login-page/login-page.html
```

### File Upload

```text
http://localhost:8080/file-upload-page/file-upload-page.html
```

### Visualizations

```text
http://localhost:8080/visualizations-page/visualizations-page.html
```

---

## 8. Why Two Servers Are Required

The frontend and backend currently run separately during development.

The frontend server provides the HTML, CSS, JavaScript, and image files:

```text
http://localhost:8080
```

The frontend JavaScript sends API requests to FastAPI:

```text
http://127.0.0.1:8000
```

FastAPI then communicates with the local MySQL database.

For example:

```text
Create Account Page
localhost:8080
        ↓
POST /api/users
        ↓
FastAPI
127.0.0.1:8000
        ↓
MySQL
```

The same pattern is used for login and CSV uploads.

---

## 9. Current Backend-Connected Features

### Account Creation

The create-account page sends new account information to:

```text
POST /api/users
```

The backend:

- checks for duplicate email addresses
- securely hashes the password
- creates the user in MySQL
- assigns the default `viewer` role

---

### Login

The login page sends credentials to:

```text
POST /api/auth/login
```

The backend:

- looks up the account
- verifies the entered password against the stored password hash
- rejects invalid credentials
- returns the user information when authentication succeeds

---

### CSV Data Upload

The file-upload page sends CSV files to:

```text
POST /api/uploads
```

The backend currently:

- verifies the uploaded file is a CSV
- validates required CSV columns
- validates required values and data types
- checks that referenced students exist
- checks that referenced services exist
- rejects the entire upload if any record is invalid
- inserts valid usage records into the `service_usage` table

Uploaded usage CSV files currently require:

```csv
student_id,service_id,usage_date
1,1,2026-10-01
2,2,2026-10-02
```

The referenced students and services must already exist in the local database.

---

## 10. Typical Development Startup

Two terminals should normally remain open.

### Terminal 1 — Backend

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
python -m uvicorn main:app --reload
```

### Terminal 2 — Frontend

From the repository root:

```powershell
python -m http.server 8080
```

Then open the desired page through:

```text
http://localhost:8080
```

---

## 11. Common Problems

### `File not found` on localhost:8080

Make sure:

```powershell
python -m http.server 8080
```

was started from the repository root rather than the `backend` directory.

Correct:

```text
Essentials-Hub>
python -m http.server 8080
```

Incorrect:

```text
Essentials-Hub\backend>
python -m http.server 8080
```

---

### Frontend says `Unable to connect to the server`

Make sure FastAPI is running in a separate terminal:

```powershell
python -m uvicorn main:app --reload
```

Then verify:

```text
http://127.0.0.1:8000/docs
```

loads successfully.

---

### Frontend seems to use old JavaScript

Perform a hard refresh:

```text
Ctrl + Shift + R
```

Chrome DevTools can also be opened with:

```text
F12
```

Under the **Network** tab, enabling **Disable cache** can help while developing.

---

### `favicon.ico 404 Not Found`

This is currently harmless.

The browser automatically requests a favicon, but one is not currently configured for the development server.

---

### MySQL access error

Check:

```text
backend/.env
```

and verify that the username, password, host, port, and database match the local MySQL configuration.

See:

```text
backend/README.md
```

for additional backend troubleshooting.

---

## 12. Security Notes

Do not commit:

- `.env`
- database passwords
- virtual environments
- real student information
- personally identifiable information

Each developer should use their own local MySQL credentials and local development database.
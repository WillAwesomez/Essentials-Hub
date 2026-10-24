# Essentials Hub Backend

The Essentials Hub backend is built with **Python**, **FastAPI**, **SQLAlchemy**, **PyMySQL**, and **MySQL**.

This README explains how to set up and run the backend locally.

It is intended as a **setup guide**, not a detailed explanation of how the backend code works, else we would be here until next Christmas.

---

## 1. Prerequisites

Before setting up the backend, make sure the following software is installed:

- Python 3.10 or newer
- MySQL Server 8.0
- MySQL Workbench 8.0
- Git
- Visual Studio Code

The MySQL database must also be created using the project's:

```text
database/schema.sql
```

For detailed MySQL setup instructions, see:

```text
database/README.md
```

You guys should already have this all setup.
---

## 2. Clone or Update the Repository

If you do not already have the project repository:

```powershell
git clone https://github.com/worstess/Essentials-Hub.git
cd Essentials-Hub
```

If you already have the repository:

```powershell
git switch main
git pull
```

Open the repository in Visual Studio Code:

```powershell
code .
```

---

## 3. Open the Backend Directory

From the repository root:

```powershell
cd backend
```

Backend commands in this README should be run from inside the `backend` directory.

The backend directory contains files such as:

```text
backend/
├── .env.example
├── README.md
├── database.py
├── main.py
├── models.py
├── requirements.txt
├── schemas.py
└── upload_validation.py
```

---

## 4. Create a Python Virtual Environment

Each teammate should use their own local Python virtual environment.

From inside the `backend` directory:

```powershell
python -m venv .venv
```

This creates:

```text
backend/.venv/
```

The virtual environment contains the Python packages required by the backend.

The `.venv` directory is ignored by Git and should **not** be committed.

---

## 5. Activate the Virtual Environment

On Windows PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

After activation, the terminal should begin with:

```text
(.venv)
```

For example:

```text
(.venv) PS C:\...\Essentials-Hub\backend>
```

If `(.venv)` appears, the virtual environment is active.

For Mac Users, 
```powershell
source venv/bin/activate
```

### If PowerShell blocks activation

If PowerShell displays an execution-policy warning, make sure the virtual environment actually activated before changing any system settings.

If `(.venv)` appears at the beginning of the terminal prompt, the environment is active.

---

## 6. Install Backend Dependencies

With the virtual environment activated, run:

```powershell
python -m pip install -r requirements.txt
```

The current backend dependencies include:

```text
fastapi
uvicorn
SQLAlchemy
PyMySQL
python-dotenv
python-multipart
```

You guys should use `requirements.txt` rather than manually installing each package individually.

---

## 7. Create the Local MySQL Database

The backend connects to a local MySQL database named:

```text
essentials_hub
```

Open **MySQL Workbench** and connect to your local MySQL Server.

Then open:

```text
database/schema.sql
```

and execute the entire script.

The script automatically creates the database:

```sql
CREATE DATABASE IF NOT EXISTS essentials_hub;

USE essentials_hub;
```

After running the script, refresh the **SCHEMAS** panel in MySQL Workbench.

You should see:

```text
essentials_hub
```

with the project tables underneath it.

For full database setup and verification instructions, see:

```text
database/README.md
```
Again, you guys should already have this part setup.

---

## 8. Configure a MySQL User

The backend needs a MySQL account that has permission to access the local `essentials_hub` database.

Each teammate may use their own local MySQL account.

For example, you guys may use:

```text
root
```

or you may use a separate account such as:

```text
backend-user
```

The username does **not** need to be identical between team members.

The account only needs appropriate access to your local `essentials_hub` database.

Do not share MySQL passwords between team members.

---

## 9. Create the `.env` File

The repository contains:

```text
.env.example
```

This is a template showing which environment variables the backend requires.

Create a new file inside the `backend` directory named:

```text
.env
```

The structure should be:

```env
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_HOST=localhost
DB_PORT=3306
DB_NAME=essentials_hub
```

Replace the username and password with the credentials for your own local MySQL account.

For example:

```env
DB_USER=your_local_user
DB_PASSWORD=your_local_password
DB_HOST=localhost
DB_PORT=3306
DB_NAME=essentials_hub
```

### Important

Never commit your real `.env` file.

The repository's `.gitignore` prevents:

```text
backend/.env
```

from being committed.

The following file **should** remain in GitHub:

```text
backend/.env.example
```

because it contains only placeholders and helps other teammates configure their environment.

---

## 10. Verify That `.env` Is Ignored

From the repository root, you can verify that Git is ignoring the local `.env` file:

```powershell
git check-ignore -v backend/.env
```

Git should report that `.gitignore` is ignoring the file.

You can also run:

```powershell
git status
```

Your real:

```text
backend/.env
```

should not appear as an untracked or staged file.

---

## 11. Start the Backend Server

Make sure:

1. MySQL Server is running.
2. The `essentials_hub` database exists.
3. Your `.env` file contains valid MySQL credentials.
4. Your virtual environment is activated.
5. You are inside the `backend` directory.

Then run:

```powershell
python -m uvicorn main:app --reload
```

If successful, the terminal should display output similar to:

```text
INFO: Uvicorn running on http://127.0.0.1:8000
INFO: Application startup complete.
```

The `--reload` option automatically restarts the development server when Python files are changed.

---

## 12. Verify That the Backend Is Running

Open a browser and visit:

```text
http://127.0.0.1:8000/
```

You should receive a response indicating that the Essentials Hub backend is running.

FastAPI's interactive API documentation is available at:

```text
http://127.0.0.1:8000/docs
```

The `/docs` page can be used to test the currently implemented API endpoints.

---

## 13. Verify the MySQL Connection

A successful FastAPI startup confirms that the backend application loaded, but database-dependent endpoints should also be tested.

Open:

```text
http://127.0.0.1:8000/docs
```

and test one of the database-backed endpoints, such as:

```text
GET /api/services
```

or:

```text
GET /api/departments
```

If the endpoint executes without a database connection error, the backend is successfully communicating with your local MySQL Server.

An empty JSON list such as:

```json
[]
```

does not necessarily indicate a problem.

It may simply mean that the corresponding MySQL table currently contains no records.

---

## 14. Current Development URLs

When running locally, the backend uses:

```text
Backend:
http://127.0.0.1:8000
```

FastAPI documentation:

```text
http://127.0.0.1:8000/docs
```

These URLs refer to the backend running on your own computer.

Other team members cannot access your local server through `127.0.0.1`; they must run their own copy of the backend locally unless the application is later deployed to a shared server.

---

## 15. Stopping the Backend

In the terminal where Uvicorn is running, press:

```text
Ctrl + C
```

This stops the development server.

You can restart it at any time with:

```powershell
python -m uvicorn main:app --reload
```

---

## 16. Deactivating the Virtual Environment

When finished working on the backend, you may deactivate the Python virtual environment with:

```powershell
deactivate
```

The `(.venv)` prefix should disappear from the terminal prompt.

The next time you work on the backend, reactivate it with:

```powershell
.\.venv\Scripts\Activate.ps1
```

---

## 17. Updating Backend Dependencies

If another team member adds a new dependency to:

```text
requirements.txt
```

pull the latest project changes and run:

```powershell
python -m pip install -r requirements.txt
```

again.

This installs any newly added packages into your existing virtual environment.

You normally do not need to recreate `.venv` every time the project changes.

---

## 18. Important Files

### `main.py`

Starts the FastAPI application and currently contains the project's API routes.

### `database.py`

Creates the SQLAlchemy connection to the local MySQL database using values from `.env`.

### `models.py`

Contains SQLAlchemy ORM models representing project database tables and relationships.

### `schemas.py`

Contains Pydantic schemas describing data sent to and returned from API endpoints.

### `upload_validation.py`

Contains CSV upload validation logic.

### `requirements.txt`

Lists the Python packages needed to run the backend.

### `.env.example`

Shows the required environment variables without containing real credentials.

### `.env`

Contains each of the teammate's private local database credentials.

This file must never be committed.

---

## 19. Common Setup Problems

### `ModuleNotFoundError`

Example:

```text
ModuleNotFoundError: No module named 'sqlalchemy'
```

Make sure the virtual environment is activated:

```text
(.venv)
```

Then install the requirements:

```powershell
python -m pip install -r requirements.txt
```

---

### `Could not import module "main"`

Make sure the terminal is inside the backend directory:

```powershell
cd backend
```

Then run:

```powershell
python -m uvicorn main:app --reload
```

---

### MySQL `Access denied`

Example:

```text
Access denied for user ...
```

Check the following values in:

```text
backend/.env
```

```env
DB_USER=
DB_PASSWORD=
DB_HOST=localhost
DB_PORT=3306
DB_NAME=essentials_hub
```

Make sure the username and password match a valid local MySQL account with access to the `essentials_hub` database.

---

### Backend connects but returns no data

Check the corresponding table in MySQL Workbench.

For example:

```sql
USE essentials_hub;

SELECT * FROM services;
```

If the table contains zero rows, an empty API response is expected.

---

### Changes to Python files do not appear

If Uvicorn is running with:

```text
--reload
```

it should normally restart automatically.

If necessary, stop the server with:

```text
Ctrl + C
```

and restart it:

```powershell
python -m uvicorn main:app --reload
```

---

## 20. Security and Development Notes

Do not commit:

- `.env`
- MySQL passwords
- personal credentials
- `.venv`
- real student information
- personally identifiable information

Each teammate should use their own local development credentials.

The local MySQL database itself is not stored in GitHub.

GitHub contains the SQL schema and application code needed for each teammate to recreate the development environment on their own computer.

---

## Quick Setup Reference

For those who already have MySQL and the repository configured:

```powershell
git switch main
git pull

cd backend

python -m venv .venv
.\.venv\Scripts\Activate.ps1

python -m pip install -r requirements.txt
```

Create:

```text
backend/.env
```

using `.env.example`, then make sure `database/schema.sql` has been executed in MySQL Workbench.

Finally:

```powershell
python -m uvicorn main:app --reload
```

Open:

```text
http://127.0.0.1:8000/docs
```

If the API documentation loads and database-backed endpoints execute successfully, the local backend setup is complete.
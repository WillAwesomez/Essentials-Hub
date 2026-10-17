# Essentials Hub Backend

The backend is built with FastAPI, SQLAlchemy, PyMySQL, and MySQL.

## Initial Setup

From the repository root:

```powershell
cd backend

Create a Python virtual Environment
`python -m venv .venv`

Activate the virtual environment:
`.\.venv\Scripts\Activate.ps1`

Your terminal should now being with:
`(.venv)`

Intall the required Python packages:

`python -m pip install -r requirements.txt`

Copy `.env.example` and create a new file named `.env`.

The `.env` file should contain local MySQL credentials filled out from the example:

`DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_HOST=localhost
DB_PORT=3306
DB_NAME=essentials_hub`

DO NOT commit `.env` to GitHub





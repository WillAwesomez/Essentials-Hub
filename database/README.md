# Essentials Hub Database

This directory contains the database schema for the Essentials Hub project.

The database is implemented using **MySQL 8.0**. The `schema.sql` file creates
the `essentials_hub` database and the tables and relationships currently defined
by the project ERD.

The purpose of this README is to make sure every team member uses the same
basic database setup so that testing and debugging are consistent across
development machines.

---

## 1. Required Software

For consistency, all team members should use the following software:

- MySQL Server 8.0
- MySQL Workbench 8.0
- Git
- Visual Studio Code

### MySQL Server and MySQL Workbench

For Windows, use the official MySQL Installer:

https://dev.mysql.com/downloads/installer/

Recommended installer:

`mysql-installer-web-community-8.0.46.0.msi`

Use this version if you have an internet connection while installing.

If you need an offline installer, use:

`mysql-installer-community-8.0.46.0.msi`

During installation, choose **Developer Default** if available. This installs
MySQL Server and development tools such as MySQL Workbench.

If MySQL Workbench needs to be installed separately, use:

https://dev.mysql.com/downloads/workbench/

Use the MySQL Workbench 8.0 Community release.

### Important

Do not use the MySQL Enterprise Edition for this project.

The Community versions of MySQL Server and MySQL Workbench are sufficient for
development and are the versions the team should use.

---

## 2. Clone the Repository

Open Visual Studio Code.

Open the integrated terminal using:

`Ctrl + ``

Navigate to the directory where you want to store the repository.

Example:

```powershell
cd "C:\Users\YourName\Documents\GitHub"
```

Clone the Essentials Hub repository:

```powershell
git clone https://github.com/worstess/Essentials-Hub.git
```

Move into the repository:

```powershell
cd Essentials-Hub
```

Open the repository in VS Code:

```powershell
code .
```

---

## 3. Switch to the Database Branch

The database is currently being developed on:

`feature/database-setup`

Switch to that branch:

```powershell
git switch feature/database-setup
```

Then retrieve the latest version:

```powershell
git pull
```

You can verify the current branch with:

```powershell
git branch
```

The active branch should appear similar to:

```text
* feature/database-setup
  main
```

After this branch is eventually merged into `main`, switching to the feature
branch will no longer be necessary.

---

## 4. Locate the Database Files

In VS Code, the repository should contain:

```text
Essentials-Hub/
|
+-- database/
|   +-- README.md
|   +-- schema.sql
|
+-- README.md
```

The important database file is:

`database/schema.sql`

This file contains the SQL instructions needed to create the local
`essentials_hub` database.

The actual MySQL database itself is NOT stored in GitHub.

Each developer creates their own local database by executing `schema.sql`.

---

## 5. Configure MySQL

Open **MySQL Workbench**.

Connect to your local MySQL Server.

For a normal local installation, the connection will usually use:

- Hostname: `localhost`
- Port: `3306`
- Username: `root`

Use the MySQL root password that you created during installation.

Do not share or commit your MySQL password to GitHub.

---

## 6. Execute the Database Schema

In MySQL Workbench:

1. Open `database/schema.sql`.
2. Make sure you are connected to your local MySQL Server.
3. Execute the entire SQL script.

The beginning of the script contains:

```sql
CREATE DATABASE IF NOT EXISTS essentials_hub;

USE essentials_hub;
```

This means the database will be created automatically if it does not already
exist.

After the script finishes, refresh the **SCHEMAS** panel in MySQL Workbench.

Expand:

`essentials_hub` -> `Tables`

---

## 7. Expected Tables

After executing `schema.sql`, the following tables should exist:

- `departments`
- `users`
- `services`
- `students`
- `service_usage`
- `food_usage`
- `swipe_usage`
- `workshop_usage`
- `scholarship_usage`
- `counseling_usage`
- `form_usage`

There should currently be **11 tables**.

---

## 8. Verify the Setup

Open a new SQL query tab in MySQL Workbench and run:

```sql
USE essentials_hub;

SHOW TABLES;
```

You can also verify individual table structures:

```sql
DESCRIBE departments;
DESCRIBE users;
DESCRIBE services;
DESCRIBE students;
DESCRIBE service_usage;
DESCRIBE food_usage;
DESCRIBE swipe_usage;
DESCRIBE workshop_usage;
DESCRIBE scholarship_usage;
DESCRIBE counseling_usage;
DESCRIBE form_usage;
```

If all tables appear and the commands execute without errors, the database
schema was created successfully.

---

## 9. Database Structure

The main relationships currently implemented are:

- A department can have multiple users.
- A department can provide multiple services.
- A student can have multiple service usage records.
- A service can have multiple service usage records.
- `service_usage` connects students with the services they use.
- Specialized usage tables extend `service_usage` with data specific to
  different types of services.

The specialized usage tables are:

- `food_usage`
- `swipe_usage`
- `workshop_usage`
- `scholarship_usage`
- `counseling_usage`
- `form_usage`

Each specialized table uses `usage_id` as both:

- its primary key
- a foreign key referencing `service_usage.usage_id`

Conceptually:

```text
students                     services
    \                           /
     \                         /
          service_usage
                |
     +----------+----------+
     |          |          |
 food_usage  swipe_usage  workshop_usage
     |
     +-- other specialized usage tables
```

---

## 10. Important Development Notes

The MySQL database itself is not stored in GitHub.

GitHub stores the SQL source files that define how the database should be
created.

Do not commit:

- MySQL database files
- Database passwords
- Personal credentials
- `.env` files containing secrets
- Real student information
- Personally identifiable information

The current schema is based on the project's current ERD and may change as
additional stakeholder requirements and source data become available.

---

## 11. Testing the Pull Request

Before the database branch is merged into `main`, team members should:

1. Clone or update the repository.
2. Switch to `feature/database-setup`.
3. Execute `database/schema.sql` on their own local MySQL Server.
4. Confirm that all 11 tables are created.
5. Report any setup errors or unexpected behavior to the team.
6. Review the pull request on GitHub.

Do not merge the database pull request until the team has completed the agreed
review and testing process.
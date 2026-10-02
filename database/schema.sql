-- Essentials Hub Database Schema
-- CMSC 447 - Principles of Software Engineering
-- Section 3 Team 5

CREATE DATABASE IF NOT EXISTS essentials_hub;

USE essentials_hub;

CREATE TABLE IF NOT EXISTS departments (
    department_id INT AUTO_INCREMENT,
    department_name VARCHAR(100) NOT NULL,
    location VARCHAR(255),
    director VARCHAR(100),
    coordinator VARCHAR(100),
    assistant_director VARCHAR(100),

    PRIMARY KEY (department_id), 
    UNIQUE (department_name)   
);

CREATE TABLE IF NOT EXISTS users (
    user_id INT AUTO_INCREMENT,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    position VARCHAR(100),
    department_id INT,
    access_role VARCHAR(50) NOT NULL,

    PRIMARY KEY (user_id),
    UNIQUE (email),

    CONSTRAINT fk_users_department
        FOREIGN KEY (department_id)
        REFERENCES departments(department_id)
        ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS services (
    service_id INT AUTO_INCREMENT,
    service_name VARCHAR(100) NOT NULL,
    category VARCHAR(100),
    department_id INT NOT NULL,

    PRIMARY KEY (service_id),

    CONSTRAINT fk_services_department
        FOREIGN KEY (department_id)
        REFERENCES departments(department_id)
        ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS students (
    student_id INT AUTO_INCREMENT,
    academic_status VARCHAR(50),
    major VARCHAR(100),
    minor VARCHAR(100),
    gpa DECIMAL(3, 2),

    PRIMARY KEY (student_id)
);
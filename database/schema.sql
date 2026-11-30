-- Essentials Hub Database Schema
-- CMSC 447 - Principles of Software Engineering
-- Section 6 Team 5

CREATE DATABASE IF NOT EXISTS essentials_hub;

USE essentials_hub;

CREATE TABLE IF NOT EXISTS invited_users (
    user_id INT AUTO_INCREMENT,
    email VARCHAR(255) NOT NULL,
    access_role VARCHAR(50) NOT NULL,

    PRIMARY KEY (user_id),
    UNIQUE (email)
);

CREATE TABLE IF NOT EXISTS departments (
    department_id INT AUTO_INCREMENT,
    department_name VARCHAR(100) NOT NULL,
    location VARCHAR(255),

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
    campus_id VARCHAR(7) NOT NULL,
    academic_status VARCHAR(50),
    major VARCHAR(100),
    minor VARCHAR(100),
    gpa DECIMAL(3, 2),

    first_generation BOOLEAN NOT NULL DEFAULT FALSE,
    transfer_student BOOLEAN NOT NULL DEFAULT FALSE,
    international_student BOOLEAN NOT NULL DEFAULT FALSE,

    PRIMARY KEY (student_id),
    UNIQUE (campus_id)
);

CREATE TABLE IF NOT EXISTS service_usage (
    usage_id INT AUTO_INCREMENT,
    usage_date DATE NOT NULL,
    student_id INT NOT NULL,
    service_id INT NOT NULL,

    PRIMARY KEY (usage_id),

    CONSTRAINT fk_service_usage_student
        FOREIGN KEY (student_id)
        REFERENCES students(student_id),

    CONSTRAINT fk_service_usage_service
        FOREIGN KEY (service_id)
        REFERENCES services(service_id)
);

CREATE TABLE IF NOT EXISTS food_usage (
    usage_id INT,
    pounds_of_food DECIMAL(10, 2) NOT NULL,

    PRIMARY KEY (usage_id),

    CONSTRAINT fk_food_usage_service_usage
        FOREIGN KEY (usage_id)
        REFERENCES service_usage(usage_id)
        ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS swipe_usage (
    usage_id INT,
    number_of_swipes INT NOT NULL,

    PRIMARY KEY (usage_id),

    CONSTRAINT fk_swipe_usage_service_usage
        FOREIGN KEY (usage_id)
        REFERENCES service_usage(usage_id)
        ON DELETE CASCADE
);


CREATE TABLE IF NOT EXISTS workshop_usage (
    usage_id INT,
    workshop_name VARCHAR(100) NOT NULL,
    workshop_length INT NOT NULL,

    PRIMARY KEY (usage_id),

    CONSTRAINT fk_workshop_usage_service_usage
        FOREIGN KEY (usage_id)
        REFERENCES service_usage(usage_id)
        ON DELETE CASCADE
);


CREATE TABLE IF NOT EXISTS scholarship_usage (
    usage_id INT,
    scholarship_donor VARCHAR(100) NOT NULL,
    scholarship_value DECIMAL(10, 2) NOT NULL,

    PRIMARY KEY (usage_id),

    CONSTRAINT fk_scholarship_usage_service_usage
        FOREIGN KEY (usage_id)
        REFERENCES service_usage(usage_id)
        ON DELETE CASCADE
);


CREATE TABLE IF NOT EXISTS counseling_usage (
    usage_id INT,
    counselor_name VARCHAR(100) NOT NULL,
    session_length INT NOT NULL,
    session_topic VARCHAR(255) NOT NULL,

    PRIMARY KEY (usage_id),

    CONSTRAINT fk_counseling_usage_service_usage
        FOREIGN KEY (usage_id)
        REFERENCES service_usage(usage_id)
        ON DELETE CASCADE
);


CREATE TABLE IF NOT EXISTS form_usage (
    usage_id INT,
    form_name VARCHAR(100) NOT NULL,

    PRIMARY KEY (usage_id),

    CONSTRAINT fk_form_usage_service_usage
        FOREIGN KEY (usage_id)
        REFERENCES service_usage(usage_id)
        ON DELETE CASCADE
);

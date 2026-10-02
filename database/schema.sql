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


USE essentials_hub;


-- =====================================================
-- REMOVE PREVIOUS SAMPLE ANALYTICS DATA!!!
-- Makes this script safe to rerun
-- =====================================================

DELETE su
FROM service_usage su
JOIN services s
    ON su.service_id = s.service_id
WHERE
    (
        s.service_name = 'Food Pantry'
        AND su.usage_date IN (
            '2026-08-04',
            '2026-08-18',
            '2026-09-09',
            '2026-09-23',
            '2026-10-20',
            '2026-10-27'
        )
    )
    OR
    (
        s.service_name = 'Meal Swipe Program'
        AND su.usage_date IN (
            '2026-08-06',
            '2026-09-11',
            '2026-10-21'
        )
    )
    OR
    (
        s.service_name = 'Workshop Service'
        AND su.usage_date IN (
            '2026-08-14',
            '2026-09-16',
            '2026-10-22'
        )
    )
    OR
    (
        s.service_name = 'Scholarship Service'
        AND su.usage_date IN (
            '2026-08-08',
            '2026-08-22',
            '2026-09-10',
            '2026-09-24',
            '2026-10-23',
            '2026-10-28'
        )
    )
    OR
    (
        s.service_name = 'Counseling Service'
        AND su.usage_date IN (
            '2026-08-11',
            '2026-08-25',
            '2026-09-08',
            '2026-09-18',
            '2026-10-24',
            '2026-10-29'
        )
    )
    OR
    (
        s.service_name = 'Form Service'
        AND su.usage_date IN (
            '2026-08-13',
            '2026-09-13',
            '2026-09-20',
            '2026-10-25',
            '2026-10-30'
        )
    );


-- =====================================================
-- ENSURE RETRIEVER ESSENTIALS DEPARTMENT EXISTS!!!
-- =====================================================

INSERT INTO departments (
    department_name,
    location
)
SELECT
    'Retriever Essentials',
    'UMBC'
WHERE NOT EXISTS (
    SELECT 1
    FROM departments
    WHERE department_name = 'Retriever Essentials'
);

SET @department_id = (
    SELECT department_id
    FROM departments
    WHERE department_name = 'Retriever Essentials'
    LIMIT 1
);


-- =====================================================
-- ENSURE ANALYTICS SERVICES EXIST!!!
-- =====================================================

INSERT INTO services (
    service_name,
    category,
    department_id
)
SELECT
    'Food Pantry',
    'Food Assistance',
    @department_id
WHERE NOT EXISTS (
    SELECT 1
    FROM services
    WHERE service_name = 'Food Pantry'
);


INSERT INTO services (
    service_name,
    category,
    department_id
)
SELECT
    'Meal Swipe Program',
    'Food Assistance',
    @department_id
WHERE NOT EXISTS (
    SELECT 1
    FROM services
    WHERE service_name = 'Meal Swipe Program'
);


INSERT INTO services (
    service_name,
    category,
    department_id
)
SELECT
    'Workshop Service',
    'Workshops',
    @department_id
WHERE NOT EXISTS (
    SELECT 1
    FROM services
    WHERE service_name = 'Workshop Service'
);

INSERT INTO services (
    service_name,
    category,
    department_id
)
SELECT
    'Scholarship Service',
    'Financial Assistance',
    @department_id
WHERE NOT EXISTS (
    SELECT 1
    FROM services
    WHERE service_name = 'Scholarship Service'
);


INSERT INTO services (
    service_name,
    category,
    department_id
)
SELECT
    'Counseling Service',
    'Counseling',
    @department_id
WHERE NOT EXISTS (
    SELECT 1
    FROM services
    WHERE service_name = 'Counseling Service'
);


INSERT INTO services (
    service_name,
    category,
    department_id
)
SELECT
    'Form Service',
    'Forms',
    @department_id
WHERE NOT EXISTS (
    SELECT 1
    FROM services
    WHERE service_name = 'Form Service'
);


-- =====================================================
-- SET SERVICES!!!
-- =====================================================


SET @food_service = (
    SELECT service_id
    FROM services
    WHERE service_name = 'Food Pantry'
    LIMIT 1
);

SET @swipe_service = (
    SELECT service_id
    FROM services
    WHERE service_name = 'Meal Swipe Program'
    LIMIT 1
);

SET @workshop_service = (
    SELECT service_id
    FROM services
    WHERE service_name = 'Workshop Service'
    LIMIT 1
);

SET @scholarship_service = (
    SELECT service_id
    FROM services
    WHERE service_name = 'Scholarship Service'
    LIMIT 1
);

SET @counseling_service = (
    SELECT service_id
    FROM services
    WHERE service_name = 'Counseling Service'
    LIMIT 1
);

SET @form_service = (
    SELECT service_id
    FROM services
    WHERE service_name = 'Form Service'
    LIMIT 1
);


-- =====================================================
-- STUDENT TEST DATA!!!
-- =====================================================

ALTER TABLE students
ADD COLUMN first_generation BOOLEAN NOT NULL DEFAULT FALSE,
ADD COLUMN transfer_student BOOLEAN NOT NULL DEFAULT FALSE,
ADD COLUMN international_student BOOLEAN NOT NULL DEFAULT FALSE;

SELECT
    student_id,
    campus_id,
    first_generation,
    transfer_student,
    international_student
FROM students;

INSERT INTO students (
    student_id,
    campus_id,
    academic_status,
    major,
    minor,
    gpa,
    first_generation,
    transfer_student,
    international_student
)
VALUES
    (
        1,
        'AB12345',
        'Junior',
        'Computer Science',
        NULL,
        3.50,
        TRUE,
        FALSE,
        FALSE
    ),
    (
        2,
        'CD67890',
        'Senior',
        'Information Systems',
        NULL,
        3.20,
        FALSE,
        TRUE,
        FALSE
    ),
    (
        3,
        'EF54321',
        'Sophomore',
        'Biological Sciences',
        'Psychology',
        3.70,
        FALSE,
        FALSE,
        TRUE
    )
ON DUPLICATE KEY UPDATE
    campus_id = VALUES(campus_id),
    academic_status = VALUES(academic_status),
    major = VALUES(major),
    minor = VALUES(minor),
    gpa = VALUES(gpa),
    first_generation = VALUES(first_generation),
    transfer_student = VALUES(transfer_student),
    international_student = VALUES(international_student);


-- =====================================================
-- FOOD USAGE SAMPLE DATA!!!
-- =====================================================


INSERT INTO service_usage (
    usage_date,
    student_id,
    service_id
)
VALUES (
    '2026-08-04',
    1,
    @food_service
);

SET @usage_id = LAST_INSERT_ID();

INSERT INTO food_usage (
    usage_id,
    pounds_of_food
)
VALUES (
    @usage_id,
    45.00
);


INSERT INTO service_usage (
    usage_date,
    student_id,
    service_id
)
VALUES (
    '2026-08-18',
    2,
    @food_service
);

SET @usage_id = LAST_INSERT_ID();

INSERT INTO food_usage (
    usage_id,
    pounds_of_food
)
VALUES (
    @usage_id,
    55.00
);


INSERT INTO service_usage (
    usage_date,
    student_id,
    service_id
)
VALUES (
    '2026-09-09',
    1,
    @food_service
);

SET @usage_id = LAST_INSERT_ID();

INSERT INTO food_usage (
    usage_id,
    pounds_of_food
)
VALUES (
    @usage_id,
    65.00
);


INSERT INTO service_usage (
    usage_date,
    student_id,
    service_id
)
VALUES (
    '2026-09-23',
    3,
    @food_service
);

SET @usage_id = LAST_INSERT_ID();

INSERT INTO food_usage (
    usage_id,
    pounds_of_food
)
VALUES (
    @usage_id,
    70.00
);


INSERT INTO service_usage (
    usage_date,
    student_id,
    service_id
)
VALUES (
    '2026-10-20',
    2,
    @food_service
);

SET @usage_id = LAST_INSERT_ID();

INSERT INTO food_usage (
    usage_id,
    pounds_of_food
)
VALUES (
    @usage_id,
    80.00
);


INSERT INTO service_usage (
    usage_date,
    student_id,
    service_id
)
VALUES (
    '2026-10-27',
    3,
    @food_service
);

SET @usage_id = LAST_INSERT_ID();

INSERT INTO food_usage (
    usage_id,
    pounds_of_food
)
VALUES (
    @usage_id,
    85.00
);


-- =====================================================
-- SWIPE USAGE SAMPLE DATA!!!
-- =====================================================


INSERT INTO service_usage
    (usage_date, student_id, service_id)
VALUES
    ('2026-08-06', 1, @swipe_service);

SET @usage_id = LAST_INSERT_ID();

INSERT INTO swipe_usage
    (usage_id, number_of_swipes)
VALUES
    (@usage_id, 40);


INSERT INTO service_usage
    (usage_date, student_id, service_id)
VALUES
    ('2026-09-11', 2, @swipe_service);

SET @usage_id = LAST_INSERT_ID();

INSERT INTO swipe_usage
    (usage_id, number_of_swipes)
VALUES
    (@usage_id, 52);


INSERT INTO service_usage
    (usage_date, student_id, service_id)
VALUES
    ('2026-10-21', 3, @swipe_service);

SET @usage_id = LAST_INSERT_ID();

INSERT INTO swipe_usage
    (usage_id, number_of_swipes)
VALUES
    (@usage_id, 61);


-- =====================================================
-- WORKSHOP USAGE SAMPLE DATA!!!
-- =====================================================


INSERT INTO service_usage
    (usage_date, student_id, service_id)
VALUES
    ('2026-08-14', 1, @workshop_service);

SET @usage_id = LAST_INSERT_ID();

INSERT INTO workshop_usage
    (usage_id, workshop_name, workshop_length)
VALUES
    (@usage_id, 'Budgeting Basics', 60);


INSERT INTO service_usage
    (usage_date, student_id, service_id)
VALUES
    ('2026-09-16', 2, @workshop_service);

SET @usage_id = LAST_INSERT_ID();

INSERT INTO workshop_usage
    (usage_id, workshop_name, workshop_length)
VALUES
    (@usage_id, 'Nutrition Basics', 45);


INSERT INTO service_usage
    (usage_date, student_id, service_id)
VALUES
    ('2026-10-22', 3, @workshop_service);

SET @usage_id = LAST_INSERT_ID();

INSERT INTO workshop_usage
    (usage_id, workshop_name, workshop_length)
VALUES
    (@usage_id, 'Financial Wellness', 75);


-- =====================================================
-- SCHOLARSHIP SAMPLE DATA!!!
-- =====================================================


INSERT INTO service_usage
    (usage_date, student_id, service_id)
VALUES
    ('2026-08-08', 1, @scholarship_service);

SET @usage_id = LAST_INSERT_ID();

INSERT INTO scholarship_usage
    (usage_id, scholarship_donor, scholarship_value)
VALUES
    (@usage_id, 'Retriever Fund', 1000.00);


INSERT INTO service_usage
    (usage_date, student_id, service_id)
VALUES
    ('2026-08-22', 2, @scholarship_service);

SET @usage_id = LAST_INSERT_ID();

INSERT INTO scholarship_usage
    (usage_id, scholarship_donor, scholarship_value)
VALUES
    (@usage_id, 'Student Success Fund', 1500.00);


INSERT INTO service_usage
    (usage_date, student_id, service_id)
VALUES
    ('2026-09-10', 1, @scholarship_service);

SET @usage_id = LAST_INSERT_ID();

INSERT INTO scholarship_usage
    (usage_id, scholarship_donor, scholarship_value)
VALUES
    (@usage_id, 'Retriever Fund', 2000.00);


INSERT INTO service_usage
    (usage_date, student_id, service_id)
VALUES
    ('2026-09-24', 3, @scholarship_service);

SET @usage_id = LAST_INSERT_ID();

INSERT INTO scholarship_usage
    (usage_id, scholarship_donor, scholarship_value)
VALUES
    (@usage_id, 'Student Success Fund', 1500.00);


INSERT INTO service_usage
    (usage_date, student_id, service_id)
VALUES
    ('2026-10-23', 2, @scholarship_service);

SET @usage_id = LAST_INSERT_ID();

INSERT INTO scholarship_usage
    (usage_id, scholarship_donor, scholarship_value)
VALUES
    (@usage_id, 'Retriever Fund', 2500.00);


INSERT INTO service_usage
    (usage_date, student_id, service_id)
VALUES
    ('2026-10-28', 3, @scholarship_service);

SET @usage_id = LAST_INSERT_ID();

INSERT INTO scholarship_usage
    (usage_id, scholarship_donor, scholarship_value)
VALUES
    (@usage_id, 'Student Success Fund', 2000.00);


-- =====================================================
-- COUNSELING SAMPLE DATA!!!
-- =====================================================


INSERT INTO service_usage
    (usage_date, student_id, service_id)
VALUES
    ('2026-08-11', 1, @counseling_service);

SET @usage_id = LAST_INSERT_ID();

INSERT INTO counseling_usage
    (usage_id, counselor_name, session_length, session_topic)
VALUES
    (@usage_id, 'Dr. Smith', 45, 'Academic Stress');


INSERT INTO service_usage
    (usage_date, student_id, service_id)
VALUES
    ('2026-08-25', 2, @counseling_service);

SET @usage_id = LAST_INSERT_ID();

INSERT INTO counseling_usage
    (usage_id, counselor_name, session_length, session_topic)
VALUES
    (@usage_id, 'Dr. Lee', 60, 'Housing');


INSERT INTO service_usage
    (usage_date, student_id, service_id)
VALUES
    ('2026-09-08', 3, @counseling_service);

SET @usage_id = LAST_INSERT_ID();

INSERT INTO counseling_usage
    (usage_id, counselor_name, session_length, session_topic)
VALUES
    (@usage_id, 'Dr. Smith', 45, 'Academic Stress');


INSERT INTO service_usage
    (usage_date, student_id, service_id)
VALUES
    ('2026-09-18', 1, @counseling_service);

SET @usage_id = LAST_INSERT_ID();

INSERT INTO counseling_usage
    (usage_id, counselor_name, session_length, session_topic)
VALUES
    (@usage_id, 'Dr. Lee', 30, 'Food Insecurity');


INSERT INTO service_usage
    (usage_date, student_id, service_id)
VALUES
    ('2026-10-24', 2, @counseling_service);

SET @usage_id = LAST_INSERT_ID();

INSERT INTO counseling_usage
    (usage_id, counselor_name, session_length, session_topic)
VALUES
    (@usage_id, 'Dr. Smith', 60, 'Academic Stress');


INSERT INTO service_usage
    (usage_date, student_id, service_id)
VALUES
    ('2026-10-29', 3, @counseling_service);

SET @usage_id = LAST_INSERT_ID();

INSERT INTO counseling_usage
    (usage_id, counselor_name, session_length, session_topic)
VALUES
    (@usage_id, 'Dr. Lee', 45, 'Housing');


-- =====================================================
-- FORM SUBMISSION SAMPLE DATA!!!
-- =====================================================


INSERT INTO service_usage
    (usage_date, student_id, service_id)
VALUES
    ('2026-08-13', 1, @form_service);

SET @usage_id = LAST_INSERT_ID();

INSERT INTO form_usage
    (usage_id, form_name)
VALUES
    (@usage_id, 'Emergency Aid Form');


INSERT INTO service_usage
    (usage_date, student_id, service_id)
VALUES
    ('2026-09-13', 2, @form_service);

SET @usage_id = LAST_INSERT_ID();

INSERT INTO form_usage
    (usage_id, form_name)
VALUES
    (@usage_id, 'Pantry Registration');


INSERT INTO service_usage
    (usage_date, student_id, service_id)
VALUES
    ('2026-09-20', 3, @form_service);

SET @usage_id = LAST_INSERT_ID();

INSERT INTO form_usage
    (usage_id, form_name)
VALUES
    (@usage_id, 'Emergency Aid Form');


INSERT INTO service_usage
    (usage_date, student_id, service_id)
VALUES
    ('2026-10-25', 1, @form_service);

SET @usage_id = LAST_INSERT_ID();

INSERT INTO form_usage
    (usage_id, form_name)
VALUES
    (@usage_id, 'Emergency Aid Form');


INSERT INTO service_usage
    (usage_date, student_id, service_id)
VALUES
    ('2026-10-30', 2, @form_service);

SET @usage_id = LAST_INSERT_ID();

INSERT INTO form_usage
    (usage_id, form_name)
VALUES
    (@usage_id, 'Pantry Registration');


-- =====================================================
-- VERIFY ANALYTICS DATA!!!
-- =====================================================


SELECT *
FROM food_usage;

SELECT *
FROM swipe_usage;

SELECT *
FROM workshop_usage;

SELECT *
FROM scholarship_usage;

SELECT *
FROM counseling_usage;

SELECT *
FROM form_usage;

SELECT
    su.usage_id,
    su.usage_date,
    s.service_name,
    su.student_id
FROM service_usage su
JOIN services s
    ON su.service_id = s.service_id
ORDER BY su.usage_date;


UPDATE students
SET campus_id = 'AB12345'
WHERE student_id = 1;

UPDATE students
SET campus_id = 'CD67890'
WHERE student_id = 2;

UPDATE students
SET campus_id = 'EF54321'
WHERE student_id = 3;


ALTER TABLE students
MODIFY campus_id VARCHAR(7) NOT NULL;

ALTER TABLE students
ADD CONSTRAINT uq_students_campus_id
UNIQUE (campus_id);
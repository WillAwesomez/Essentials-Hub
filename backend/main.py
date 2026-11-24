from fastapi.middleware.cors import CORSMiddleware
from auth import hash_password, verify_password
from datetime import date
from upload_validation import (
    validate_csv,
    validate_food_usage,
    validate_swipe_usage,
    validate_workshop_usage,
    validate_scholarship_usage,
    validate_counseling_usage,
    validate_form_usage
)

from fastapi import FastAPI, File, HTTPException, UploadFile
from sqlalchemy import func, select
from sqlalchemy.orm import selectinload

from database import SessionLocal
from models import (
    Department,
    Service,
    ServiceUsage,
    Student,
    User,
    FoodUsage,
    SwipeUsage,
    WorkshopUsage,
    ScholarshipUsage,
    CounselingUsage,
    FormUsage
)
from schemas import (
    DepartmentResponse,
    FoodAnalyticsResponse,
    ScholarshipAnalyticsResponse,
    CounselingAnalyticsResponse,
    FormAnalyticsResponse,
    ServiceResponse,
    UsageResponse,
    UsageSummaryResponse,
    UserCreate,
    UserResponse,
    LoginRequest
)



app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:8080",
        "http://127.0.0.1:8080"
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "message": "Essentials Hub backend is running!"
    }


@app.get(
    "/api/services",
    response_model=list[ServiceResponse]
)
def get_services():
    with SessionLocal() as session:
        statement = (
            select(Service)
            .options(selectinload(Service.department))
        )

        result = session.execute(statement)
        services = result.scalars().all()

        return services


@app.get(
    "/api/services/{service_id}",
    response_model=ServiceResponse
)
def get_service(service_id: int):
    with SessionLocal() as session:
        service = session.get(Service, service_id)

        if service is None:
            raise HTTPException(
                status_code=404,
                detail="Service not found"
            )

        return service

@app.get(
    "/api/departments",
    response_model=list[DepartmentResponse]
)
def get_departments():
    with SessionLocal() as session:
        statement = select(Department)

        result = session.execute(statement)
        departments = result.scalars().all()

        return departments


@app.get(
    "/api/departments/{department_id}",
    response_model=DepartmentResponse
)
def get_department(department_id: int):
    with SessionLocal() as session:
        department = session.get(
            Department,
            department_id
        )

        if department is None:
            raise HTTPException(
                status_code=404,
                detail="Department not found"
            )

        return department


@app.get(
    "/api/usage",
    response_model=list[UsageResponse]
)
def get_usage(
    start_date: date | None = None,
    end_date: date | None = None
):
    if (
        start_date is not None
        and end_date is not None
        and start_date > end_date
    ):
        raise HTTPException(
            status_code=400,
            detail="Start date cannot be after end date"
        )

    with SessionLocal() as session:
        statement = (
            select(ServiceUsage)
            .options(
                selectinload(ServiceUsage.service)
            )
        )

        if start_date is not None:
            statement = statement.where(
                ServiceUsage.usage_date >= start_date
            )

        if end_date is not None:
            statement = statement.where(
                ServiceUsage.usage_date <= end_date
            )

        usages = session.scalars(statement).all()

        return usages


@app.get(
    "/api/usage/summary",
    response_model=UsageSummaryResponse
)
def get_usage_summary(
    start_date: date | None = None,
    end_date: date | None = None
):
    if (
        start_date is not None
        and end_date is not None
        and start_date > end_date
    ):
        raise HTTPException(
            status_code=400,
            detail="Start date cannot be after end date"
        )

    with SessionLocal() as session:
        statement = (
            select(
                Service.service_id,
                Service.service_name,
                func.count(ServiceUsage.usage_id).label("usage_count")
            )
            .join(
                ServiceUsage,
                Service.service_id == ServiceUsage.service_id
            )
        )

        if start_date is not None:
            statement = statement.where(
                ServiceUsage.usage_date >= start_date
            )

        if end_date is not None:
            statement = statement.where(
                ServiceUsage.usage_date <= end_date
            )

        statement = statement.group_by(
            Service.service_id,
            Service.service_name
        )

        result = session.execute(statement)
        rows = result.all()

        services = []

        for row in rows:
            services.append(
                {
                    "service_id": row.service_id,
                    "service_name": row.service_name,
                    "usage_count": row.usage_count
                }
            )

        total_usage = sum(
            service["usage_count"]
            for service in services
        )

        return {
            "total_usage": total_usage,
            "services": services
        }



@app.get(
    "/api/analytics/food",
    response_model=FoodAnalyticsResponse
)
def get_food_analytics(
    start_date: date | None = None,
    end_date: date | None = None
):
    if (
        start_date is not None
        and end_date is not None
        and start_date > end_date
    ):
        raise HTTPException(
            status_code=400,
            detail="Start date cannot be after end date"
        )

    with SessionLocal() as session:
        statement = (
            select(
                ServiceUsage.usage_date,
                func.sum(
                    FoodUsage.pounds_of_food
                ).label("pounds")
            )
            .join(
                FoodUsage,
                FoodUsage.usage_id
                == ServiceUsage.usage_id
            )
        )

        if start_date is not None:
            statement = statement.where(
                ServiceUsage.usage_date >= start_date
            )

        if end_date is not None:
            statement = statement.where(
                ServiceUsage.usage_date <= end_date
            )

        statement = (
            statement
            .group_by(ServiceUsage.usage_date)
            .order_by(ServiceUsage.usage_date)
        )

        rows = session.execute(statement).all()

        data = []

        for row in rows:
            data.append(
                {
                    "usage_date": row.usage_date,
                    "pounds": float(row.pounds)
                }
            )

        total_pounds = sum(
            item["pounds"]
            for item in data
        )

        return {
            "total_pounds": total_pounds,
            "data": data
        }


@app.get(
    "/api/analytics/scholarships",
    response_model=ScholarshipAnalyticsResponse
)
def get_scholarship_analytics(
    start_date: date | None = None,
    end_date: date | None = None
):
    if (
        start_date is not None
        and end_date is not None
        and start_date > end_date
    ):
        raise HTTPException(
            status_code=400,
            detail="Start date cannot be after end date"
        )

    with SessionLocal() as session:
        statement = (
            select(
                func.year(
                    ServiceUsage.usage_date
                ).label("year"),

                func.month(
                    ServiceUsage.usage_date
                ).label("month"),

                ScholarshipUsage.scholarship_donor,

                func.sum(
                    ScholarshipUsage.scholarship_value
                ).label("amount")
            )
            .join(
                ScholarshipUsage,
                ScholarshipUsage.usage_id
                == ServiceUsage.usage_id
            )
        )

        if start_date is not None:
            statement = statement.where(
                ServiceUsage.usage_date >= start_date
            )

        if end_date is not None:
            statement = statement.where(
                ServiceUsage.usage_date <= end_date
            )

        statement = (
            statement
            .group_by(
                func.year(ServiceUsage.usage_date),
                func.month(ServiceUsage.usage_date),
                ScholarshipUsage.scholarship_donor
            )
            .order_by(
                func.year(ServiceUsage.usage_date),
                func.month(ServiceUsage.usage_date)
            )
        )

        rows = session.execute(statement).all()

        data = []

        for row in rows:
            data.append(
                {
                    "year": row.year,
                    "month": row.month,
                    "donor": row.scholarship_donor,
                    "amount": float(row.amount)
                }
            )

        total_funding = sum(
            item["amount"]
            for item in data
        )

        return {
            "total_funding": total_funding,
            "data": data
        }


@app.get(
    "/api/analytics/counseling",
    response_model=CounselingAnalyticsResponse
)
def get_counseling_analytics(
    start_date: date | None = None,
    end_date: date | None = None
):
    if (
        start_date is not None
        and end_date is not None
        and start_date > end_date
    ):
        raise HTTPException(
            status_code=400,
            detail="Start date cannot be after end date"
        )

    with SessionLocal() as session:
        statement = (
            select(
                CounselingUsage.session_topic,
                func.count(
                    CounselingUsage.usage_id
                ).label("count")
            )
            .join(
                ServiceUsage,
                CounselingUsage.usage_id
                == ServiceUsage.usage_id
            )
        )

        if start_date is not None:
            statement = statement.where(
                ServiceUsage.usage_date >= start_date
            )

        if end_date is not None:
            statement = statement.where(
                ServiceUsage.usage_date <= end_date
            )

        statement = (
            statement
            .group_by(
                CounselingUsage.session_topic
            )
            .order_by(
                func.count(
                    CounselingUsage.usage_id
                ).desc()
            )
        )

        rows = session.execute(statement).all()

        topics = []

        for row in rows:
            topics.append(
                {
                    "topic": row.session_topic,
                    "count": row.count
                }
            )

        total_sessions = sum(
            topic["count"]
            for topic in topics
        )

        return {
            "total_sessions": total_sessions,
            "topics": topics
        }


@app.get(
    "/api/analytics/forms",
    response_model=FormAnalyticsResponse
)
def get_form_analytics(
    start_date: date | None = None,
    end_date: date | None = None
):
    if (
        start_date is not None
        and end_date is not None
        and start_date > end_date
    ):
        raise HTTPException(
            status_code=400,
            detail="Start date cannot be after end date"
        )

    with SessionLocal() as session:
        statement = (
            select(
                func.year(
                    ServiceUsage.usage_date
                ).label("year"),

                func.month(
                    ServiceUsage.usage_date
                ).label("month"),

                func.count(
                    FormUsage.usage_id
                ).label("count")
            )
            .join(
                FormUsage,
                FormUsage.usage_id
                == ServiceUsage.usage_id
            )
        )

        if start_date is not None:
            statement = statement.where(
                ServiceUsage.usage_date >= start_date
            )

        if end_date is not None:
            statement = statement.where(
                ServiceUsage.usage_date <= end_date
            )

        statement = (
            statement
            .group_by(
                func.year(ServiceUsage.usage_date),
                func.month(ServiceUsage.usage_date)
            )
            .order_by(
                func.year(ServiceUsage.usage_date),
                func.month(ServiceUsage.usage_date)
            )
        )

        rows = session.execute(statement).all()

        data = []

        for row in rows:
            data.append(
                {
                    "year": row.year,
                    "month": row.month,
                    "count": row.count
                }
            )

        total_submissions = sum(
            item["count"]
            for item in data
        )

        return {
            "total_submissions": total_submissions,
            "data": data
        }


@app.post("/api/uploads")
async def upload_file(
    file: UploadFile = File(...)
):
    if not file.filename:
        raise HTTPException(
            status_code=400,
            detail="No file was provided"
        )

    if not file.filename.lower().endswith(".csv"):
        raise HTTPException(
            status_code=400,
            detail="Only CSV files are supported"
        )

    contents = await file.read()

    headers, rows, errors = validate_csv(contents)

    if errors:
        raise HTTPException(
            status_code=400,
            detail=errors
        )

    # Set the service-usage type, based on the file's column headers
    su_type = None
    
    is_usage, errors = validate_food_usage(headers, rows)
    if is_usage:
        su_type = "food_usage"
        if errors:
            raise HTTPException(
                status_code=400,
                detail=errors
            )
    else:
        is_usage, errors = validate_swipe_usage(headers, rows)
        if is_usage:
            su_type = "swipe_usage"
            if errors:
                raise HTTPException(
                    status_code=400,
                    detail=errors
                )
        else:
            is_usage, errors = validate_workshop_usage(headers, rows)
            if is_usage:
                su_type = "workshop_usage"
                if errors:
                    raise HTTPException(
                        status_code=400,
                        detail=errors
                    )
            else:
                is_usage, errors = validate_scholarship_usage(headers, rows)
                if is_usage:
                    su_type = "scholarship_usage"
                    if errors:
                        raise HTTPException(
                            status_code=400,
                            detail=errors
                        )
                else:
                    is_usage, errors = validate_counseling_usage(headers, rows)
                    if is_usage:
                        su_type = "counseling_usage"
                        if errors:
                            raise HTTPException(
                                status_code=400,
                                detail=errors
                            )
                    else:
                        is_usage, errors = validate_form_usage(headers, rows)
                        if is_usage:
                            su_type = "form_usage"
                            if errors:
                                raise HTTPException(
                                    status_code=400,
                                    detail=errors
                                )

    if su_type is None:
        raise HTTPException(
            status_code=400,
            detail="Unrecognized service usage"
        )

    with SessionLocal() as session:
        database_errors = []

        # Validate every database reference first
        for row_number, row in enumerate(rows, start=2):
            campus_id = str(row["campus_id"])
            service_name = str(row["service_name"])

            statement = select(Student).where(
                Student.campus_id == campus_id
            )
            student = session.scalar(statement)

            if student is None:
                database_errors.append(
                    f"Row {row_number}: "
                    f"campus_id '{campus_id}' does not exist"
                )

            statement = select(Service).where(
                Service.service_name == service_name
            )
            service = session.scalar(statement)

            if service is None:
                database_errors.append(
                    f"Row {row_number}: "
                    f"service_name '{service_name}' does not exist"
                )

        # Do not insert anything if any row is invalid
        if database_errors:
            raise HTTPException(
                status_code=400,
                detail=database_errors
            )

        # All rows are valid, so now create the records in the correct service-usage table
        usage_records = []

        match su_type:
            case "food_usage":
                for row in rows:
                    statement = select(Student).where(Student.campus_id == str(row["campus_id"]))
                    student = session.scalar(statement)
                    
                    statement = select(Service).where(Service.service_name == str(row["service_name"]))
                    service = session.scalar(statement)

                    usage = FoodUsage(
                        student_id=student.student_id, # use foreign key
                        service_id=service.service_id, # use foreign key
                        usage_date=date.fromisoformat(
                            row["usage_date"]
                        ),
                        pounds_of_food=float(row["pounds_of_food"])
                    )
                
                    usage_records.append(usage)

            case "swipe_usage":
                for row in rows:
                    statement = select(Student).where(Student.campus_id == str(row["campus_id"]))
                    student = session.scalar(statement)
                    
                    statement = select(Service).where(Service.service_name == str(row["service_name"]))
                    service = session.scalar(statement)

                    usage = SwipeUsage(
                        student_id=student.student_id, # use foreign key
                        service_id=service.service_id, # use foreign key
                        usage_date=date.fromisoformat(
                            row["usage_date"]
                        ),
                        number_of_swipes=int(row["number_of_swipes"])
                    )
                
                    usage_records.append(usage)

            case "workshop_usage":
                for row in rows:
                    statement = select(Student).where(Student.campus_id == str(row["campus_id"]))
                    student = session.scalar(statement)
                    
                    statement = select(Service).where(Service.service_name == str(row["service_name"]))
                    service = session.scalar(statement)

                    usage = WorkshopUsage(
                        student_id=student.student_id, # use foreign key
                        service_id=service.service_id, # use foreign key
                        usage_date=date.fromisoformat(
                            row["usage_date"]
                        ),
                        workshop_name=str(row["workshop_name"]),
                        workshop_length=int(row["workshop_length"])
                    )
                
                    usage_records.append(usage)

            case "scholarship_usage":
                for row in rows:
                    statement = select(Student).where(Student.campus_id == str(row["campus_id"]))
                    student = session.scalar(statement)
                    
                    statement = select(Service).where(Service.service_name == str(row["service_name"]))
                    service = session.scalar(statement)

                    usage = ScholarshipUsage(
                        student_id=student.student_id, # use foreign key
                        service_id=service.service_id, # use foreign key
                        usage_date=date.fromisoformat(
                            row["usage_date"]
                        ),
                        scholarship_donor=str(row["scholarship_donor"]),
                        scholarship_value=float(row["scholarship_value"])
                    )
                
                    usage_records.append(usage)

            case "counseling_usage":
                for row in rows:
                    statement = select(Student).where(Student.campus_id == str(row["campus_id"]))
                    student = session.scalar(statement)
                    
                    statement = select(Service).where(Service.service_name == str(row["service_name"]))
                    service = session.scalar(statement)

                    usage = CounselingUsage(
                        student_id=student.student_id, # use foreign key
                        service_id=service.service_id, # use foreign key
                        usage_date=date.fromisoformat(
                            row["usage_date"]
                        ),
                        counselor_name=str(row["counselor_name"]),
                        session_length=int(row["session_length"]),
                        session_topic=str(row["session_topic"])
                    )
                
                    usage_records.append(usage)

            case "form_usage":
                for row in rows:
                    statement = select(Student).where(Student.campus_id == str(row["campus_id"]))
                    student = session.scalar(statement)
                    
                    statement = select(Service).where(Service.service_name == str(row["service_name"]))
                    service = session.scalar(statement)
                    
                    usage = FormUsage(
                        student_id=student.student_id, # use foreign key
                        service_id=service.service_id, # use foreign key
                        usage_date=date.fromisoformat(
                            row["usage_date"]
                        ),
                        form_name=str(row["form_name"])
                    )
                
                    usage_records.append(usage)

        session.add_all(usage_records)
        session.commit()

    return {
        "message": "CSV data uploaded successfully",
        "filename": file.filename,
        "rows": len(rows)
    }


@app.post(
    "/api/users",
    response_model=UserResponse,
    status_code=201
)
def create_user(user_data: UserCreate):
    with SessionLocal() as session:
        statement = select(User).where(
            User.email == user_data.email
        )

        existing_user = session.scalar(statement)

        if existing_user is not None:
            raise HTTPException(
                status_code=409,
                detail="An account with this email already exists"
            )

        new_user = User(
            first_name=user_data.first_name,
            last_name=user_data.last_name,
            email=user_data.email,
            password_hash=hash_password(
                user_data.password
            ),
            position=None,
            department_id=None,
            access_role="viewer"
        )

        session.add(new_user)
        session.commit()
        session.refresh(new_user)

        return new_user


@app.post("/api/auth/login")
def login(login_data: LoginRequest):
    with SessionLocal() as session:
        statement = select(User).where(
            User.email == login_data.email
        )

        user = session.scalar(statement)

        if user is None:
            raise HTTPException(
                status_code=401,
                detail="Invalid email or password"
            )

        if not verify_password(
            login_data.password,
            user.password_hash
        ):
            raise HTTPException(
                status_code=401,
                detail="Invalid email or password"
            )

        return {
            "message": "Login successful",
            "user": {
                "user_id": user.user_id,
                "first_name": user.first_name,
                "last_name": user.last_name,
                "email": user.email,
                "access_role": user.access_role
            }
        }
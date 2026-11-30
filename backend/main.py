from fastapi.middleware.cors import CORSMiddleware
from auth import hash_password, verify_password, authenticate_viewer, authenticate_contributor, authenticate_administrator
from datetime import date, timedelta
from upload_validation import (
    validate_csv,
    validate_food_usage,
    validate_swipe_usage,
    validate_workshop_usage,
    validate_scholarship_usage,
    validate_counseling_usage,
    validate_form_usage
)
from email_sys import send_invite, send_removal, lifespan
from smtplib import SMTPResponseException
from dotenv import load_dotenv
import os

from fastapi import FastAPI, File, HTTPException, UploadFile, Depends, Request
from fastapi.responses import Response
from starlette.middleware.sessions import SessionMiddleware

from sqlalchemy import func, select
from sqlalchemy.orm import selectinload
from database import SessionLocal
from models import (
    Department,
    FoodUsage,
    ScholarshipUsage,
    CounselingUsage,
    FormUsage,
    SwipeUsage,
    WorkshopUsage,
    Service,
    ServiceUsage,
    Student,
    User,
    InvitedUser
)
from schemas import (
    DepartmentResponse,
    FoodAnalyticsResponse,
    SwipeAnalyticsResponse,
    WorkshopAnalyticsResponse,
    ScholarshipAnalyticsResponse,
    CounselingAnalyticsResponse,
    FormAnalyticsResponse,
    ServiceResponse,
    UsageResponse,
    UsageSummaryResponse,
    UserInvite,
    UserCreate,
    UserResponse,
    LoginRequest,
    UserUpdate,
    UserInfo,
    UserRoleUpdate,
    InsightsResponse
)

load_dotenv()


def calculate_percent_change(
    current_value: float,
    previous_value: float
):
    if previous_value == 0:
        if current_value == 0:
            return 0.0

        return None

    change = (
        (current_value - previous_value)
        / previous_value
    ) * 100

    return round(change, 1)


app = FastAPI(lifespan=lifespan)

# Session middleware first (inner layer)
app.add_middleware(
    SessionMiddleware,
    secret_key=os.getenv("SM_KEY"),
    https_only=False # enable in production
)

# CORS middleware second (outer layer)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:8080"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/", dependencies=[Depends(authenticate_viewer)])
def home():
    return {
        "message": f"Essentials Hub backend is running!"
    }


@app.get(
    "/api/services",
    response_model=list[ServiceResponse],
    dependencies=[Depends(authenticate_viewer)]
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
    response_model=ServiceResponse,
    dependencies=[Depends(authenticate_viewer)]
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
    response_model=list[DepartmentResponse],
    dependencies=[Depends(authenticate_viewer)]
)
def get_departments():
    with SessionLocal() as session:
        statement = select(Department)

        result = session.execute(statement)
        departments = result.scalars().all()

        return departments


@app.get(
    "/api/departments/{department_id}",
    response_model=DepartmentResponse,
    dependencies=[Depends(authenticate_viewer)]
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
    response_model=list[UsageResponse],
    dependencies=[Depends(authenticate_viewer)]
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
    response_model=UsageSummaryResponse,
    dependencies=[Depends(authenticate_viewer)]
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
    response_model=FoodAnalyticsResponse,
    dependencies=[Depends(authenticate_viewer)]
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
    "/api/analytics/swipes",
    response_model=SwipeAnalyticsResponse
)
def get_swipe_analytics(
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
                    SwipeUsage.number_of_swipes
                ).label("swipes")
            )
            .join(
                SwipeUsage,
                SwipeUsage.usage_id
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
                    "swipes": row.swipes
                }
            )

        total_swipes = sum(
            item["swipes"]
            for item in data
        )

        return {
            "total_swipes": total_swipes,
            "data": data
        }


@app.get(
    "/api/analytics/workshops",
    response_model=WorkshopAnalyticsResponse
)
def get_workshop_analytics(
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
                WorkshopUsage.workshop_name,
                func.count(
                    WorkshopUsage.usage_id
                ).label("count")
            )
            .join(
                ServiceUsage,
                WorkshopUsage.usage_id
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
                WorkshopUsage.workshop_name
            )
            .order_by(
                func.count(
                    WorkshopUsage.usage_id
                ).desc()
            )
        )

        rows = session.execute(statement).all()

        data = []

        for row in rows:
            data.append(
                {
                    "workshop_name": row.workshop_name,
                    "count": row.count
                }
            )

        total_workshop_usages = sum(
            item["count"]
            for item in data
        )

        return {
            "total_workshop_usages":
                total_workshop_usages,
            "data": data
        }


@app.get(
    "/api/analytics/scholarships",
    response_model=ScholarshipAnalyticsResponse,
    dependencies=[Depends(authenticate_viewer)]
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
    response_model=CounselingAnalyticsResponse,
    dependencies=[Depends(authenticate_viewer)]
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
    response_model=FormAnalyticsResponse,
    dependencies=[Depends(authenticate_viewer)]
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


@app.get(
    "/api/analytics/insights",
    response_model=InsightsResponse
)
def get_insights():
    today = date.today()

    # First day of the current month
    current_month_start = date(
        today.year,
        today.month,
        1
    )

    # Most recently completed month
    current_period_end = (
        current_month_start
        - timedelta(days=1)
    )

    current_period_start = date(
        current_period_end.year,
        current_period_end.month,
        1
    )

    # Month before the most recently completed month
    previous_period_end = (
        current_period_start
        - timedelta(days=1)
    )

    previous_period_start = date(
        previous_period_end.year,
        previous_period_end.month,
        1
    )

    with SessionLocal() as session:

        def get_month_total(
            model,
            value_column,
            start_date,
            end_date
        ):
            statement = (
                select(
                    func.coalesce(
                        func.sum(value_column),
                        0
                    )
                )
                .select_from(model)
                .join(
                    ServiceUsage,
                    model.usage_id
                    == ServiceUsage.usage_id
                )
                .where(
                    ServiceUsage.usage_date
                    >= start_date,
                    ServiceUsage.usage_date
                    <= end_date
                )
            )

            value = session.scalar(statement)

            return float(value or 0)

        def get_month_count(
            model,
            start_date,
            end_date
        ):
            statement = (
                select(
                    func.count(model.usage_id)
                )
                .select_from(model)
                .join(
                    ServiceUsage,
                    model.usage_id
                    == ServiceUsage.usage_id
                )
                .where(
                    ServiceUsage.usage_date
                    >= start_date,

                    ServiceUsage.usage_date
                    <= end_date
                )
            )

            value = session.scalar(statement)

            return float(value or 0)
        current_food = get_month_total(
            FoodUsage,
            FoodUsage.pounds_of_food,
            current_period_start,
            current_period_end
        )

        previous_food = get_month_total(
            FoodUsage,
            FoodUsage.pounds_of_food,
            previous_period_start,
            previous_period_end
        )

        current_workshops = get_month_count(
            WorkshopUsage,
            current_period_start,
            current_period_end
        )

        previous_workshops = get_month_count(
            WorkshopUsage,
            previous_period_start,
            previous_period_end
        )

        current_forms = get_month_count(
            FormUsage,
            current_period_start,
            current_period_end
        )

        previous_forms = get_month_count(
            FormUsage,
            previous_period_start,
            previous_period_end
        )

        current_scholarships = get_month_total(
            ScholarshipUsage,
            ScholarshipUsage.scholarship_value,
            current_period_start,
            current_period_end
        )

        previous_scholarships = get_month_total(
            ScholarshipUsage,
            ScholarshipUsage.scholarship_value,
            previous_period_start,
            previous_period_end
        )

        current_swipes = get_month_total(
            SwipeUsage,
            SwipeUsage.number_of_swipes,
            current_period_start,
            current_period_end
        )

        previous_swipes = get_month_total(
            SwipeUsage,
            SwipeUsage.number_of_swipes,
            previous_period_start,
            previous_period_end
        )

        current_counseling_minutes = (
            get_month_total(
                CounselingUsage,
                CounselingUsage.session_length,
                current_period_start,
                current_period_end
            )
        )

        previous_counseling_minutes = (
            get_month_total(
                CounselingUsage,
                CounselingUsage.session_length,
                previous_period_start,
                previous_period_end
            )
        )

        current_counseling_hours = (
            current_counseling_minutes / 60
        )

        previous_counseling_hours = (
            previous_counseling_minutes / 60
        )

        return {
            "current_period":
                current_period_start.strftime(
                    "%B %Y"
                ),

            "previous_period":
                previous_period_start.strftime(
                    "%B %Y"
                ),

            "food": {
                "current_value":
                    current_food,

                "previous_value":
                    previous_food,

                "change_percent":
                    calculate_percent_change(
                        current_food,
                        previous_food
                    )
            },

            "swipes": {
                "current_value":
                    current_swipes,

                "previous_value":
                    previous_swipes,

                "change_percent":
                    calculate_percent_change(
                        current_swipes,
                        previous_swipes
                    )
            },

            "counseling_hours": {
                "current_value":
                    current_counseling_hours,

                "previous_value":
                    previous_counseling_hours,

                "change_percent":
                    calculate_percent_change(
                        current_counseling_hours,
                        previous_counseling_hours
                    )
            },
            
            "workshops": {
                "current_value":
                    current_workshops,

                "previous_value":
                    previous_workshops,

                "change_percent":
                    calculate_percent_change(
                        current_workshops,
                        previous_workshops
                    )
            },

            "forms": {
                "current_value":
                    current_forms,

                "previous_value":
                    previous_forms,

                "change_percent":
                    calculate_percent_change(
                        current_forms,
                        previous_forms
                    )
            },

            "scholarships": {
                "current_value":
                    current_scholarships,

                "previous_value":
                    previous_scholarships,

                "change_percent":
                    calculate_percent_change(
                        current_scholarships,
                        previous_scholarships
                    )
            }
        }


@app.get(
    "/api/analytics/insights",
    response_model=InsightsResponse
)
def get_insights():
    today = date.today()

    # First day of the current month
    current_month_start = date(
        today.year,
        today.month,
        1
    )

    # Most recently completed month
    current_period_end = (
        current_month_start
        - timedelta(days=1)
    )

    current_period_start = date(
        current_period_end.year,
        current_period_end.month,
        1
    )

    # Month before the most recently completed month
    previous_period_end = (
        current_period_start
        - timedelta(days=1)
    )

    previous_period_start = date(
        previous_period_end.year,
        previous_period_end.month,
        1
    )

    with SessionLocal() as session:

        def get_month_total(
            model,
            value_column,
            start_date,
            end_date
        ):
            statement = (
                select(
                    func.coalesce(
                        func.sum(value_column),
                        0
                    )
                )
                .select_from(model)
                .join(
                    ServiceUsage,
                    model.usage_id
                    == ServiceUsage.usage_id
                )
                .where(
                    ServiceUsage.usage_date
                    >= start_date,
                    ServiceUsage.usage_date
                    <= end_date
                )
            )

            value = session.scalar(statement)

            return float(value or 0)

        def get_month_count(
            model,
            start_date,
            end_date
        ):
            statement = (
                select(
                    func.count(model.usage_id)
                )
                .select_from(model)
                .join(
                    ServiceUsage,
                    model.usage_id
                    == ServiceUsage.usage_id
                )
                .where(
                    ServiceUsage.usage_date
                    >= start_date,

                    ServiceUsage.usage_date
                    <= end_date
                )
            )

            value = session.scalar(statement)

            return float(value or 0)
        current_food = get_month_total(
            FoodUsage,
            FoodUsage.pounds_of_food,
            current_period_start,
            current_period_end
        )

        previous_food = get_month_total(
            FoodUsage,
            FoodUsage.pounds_of_food,
            previous_period_start,
            previous_period_end
        )

        current_workshops = get_month_count(
            WorkshopUsage,
            current_period_start,
            current_period_end
        )

        previous_workshops = get_month_count(
            WorkshopUsage,
            previous_period_start,
            previous_period_end
        )

        current_forms = get_month_count(
            FormUsage,
            current_period_start,
            current_period_end
        )

        previous_forms = get_month_count(
            FormUsage,
            previous_period_start,
            previous_period_end
        )

        current_scholarships = get_month_total(
            ScholarshipUsage,
            ScholarshipUsage.scholarship_value,
            current_period_start,
            current_period_end
        )

        previous_scholarships = get_month_total(
            ScholarshipUsage,
            ScholarshipUsage.scholarship_value,
            previous_period_start,
            previous_period_end
        )

        current_swipes = get_month_total(
            SwipeUsage,
            SwipeUsage.number_of_swipes,
            current_period_start,
            current_period_end
        )

        previous_swipes = get_month_total(
            SwipeUsage,
            SwipeUsage.number_of_swipes,
            previous_period_start,
            previous_period_end
        )

        current_counseling_minutes = (
            get_month_total(
                CounselingUsage,
                CounselingUsage.session_length,
                current_period_start,
                current_period_end
            )
        )

        previous_counseling_minutes = (
            get_month_total(
                CounselingUsage,
                CounselingUsage.session_length,
                previous_period_start,
                previous_period_end
            )
        )

        current_counseling_hours = (
            current_counseling_minutes / 60
        )

        previous_counseling_hours = (
            previous_counseling_minutes / 60
        )

        return {
            "current_period":
                current_period_start.strftime(
                    "%B %Y"
                ),

            "previous_period":
                previous_period_start.strftime(
                    "%B %Y"
                ),

            "food": {
                "current_value":
                    current_food,

                "previous_value":
                    previous_food,

                "change_percent":
                    calculate_percent_change(
                        current_food,
                        previous_food
                    )
            },

            "swipes": {
                "current_value":
                    current_swipes,

                "previous_value":
                    previous_swipes,

                "change_percent":
                    calculate_percent_change(
                        current_swipes,
                        previous_swipes
                    )
            },

            "counseling_hours": {
                "current_value":
                    current_counseling_hours,

                "previous_value":
                    previous_counseling_hours,

                "change_percent":
                    calculate_percent_change(
                        current_counseling_hours,
                        previous_counseling_hours
                    )
            },
            
            "workshops": {
                "current_value":
                    current_workshops,

                "previous_value":
                    previous_workshops,

                "change_percent":
                    calculate_percent_change(
                        current_workshops,
                        previous_workshops
                    )
            },

            "forms": {
                "current_value":
                    current_forms,

                "previous_value":
                    previous_forms,

                "change_percent":
                    calculate_percent_change(
                        current_forms,
                        previous_forms
                    )
            },

            "scholarships": {
                "current_value":
                    current_scholarships,

                "previous_value":
                    previous_scholarships,

                "change_percent":
                    calculate_percent_change(
                        current_scholarships,
                        previous_scholarships
                    )
            }
        }


@app.post(
    "/api/uploads",
    dependencies=[Depends(authenticate_contributor)]
)
def upload_file(file: UploadFile = File(...)): 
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

    contents = file.file.read()

    headers, rows, errors = validate_csv(contents)

    if errors:
        raise HTTPException(
            status_code=400,
            detail=errors
        )

    # Determine which service-usage subtype
    # this CSV represents.
    usage_type = None

    validators = [
        ("food", validate_food_usage),
        ("swipe", validate_swipe_usage),
        ("workshop", validate_workshop_usage),
        ("scholarship", validate_scholarship_usage),
        ("counseling", validate_counseling_usage),
        ("form", validate_form_usage)
    ]

    for type_name, validator in validators:
        is_usage, subtype_errors = validator(
            headers,
            rows
        )

        if is_usage:
            usage_type = type_name

            if subtype_errors:
                raise HTTPException(
                    status_code=400,
                    detail=subtype_errors
                )

            break

    if usage_type is None:
        raise HTTPException(
            status_code=400,
            detail="Unrecognized service usage"
        )

    with SessionLocal() as session:
        database_errors = []
        resolved_rows = []

        # Resolve contributor-facing identifiers
        # to internal database records first.
        for row_number, row in enumerate(
            rows,
            start=2
        ):
            campus_id = row["campus_id"].strip()
            service_name = row[
                "service_name"
            ].strip()

            student_statement = (
                select(Student)
                .where(
                    Student.campus_id
                    == campus_id
                )
            )

            student = session.scalar(
                student_statement
            )

            service_statement = (
                select(Service)
                .where(
                    Service.service_name
                    == service_name
                )
            )

            service = session.scalar(
                service_statement
            )

            if student is None:
                database_errors.append(
                    f"Row {row_number}: "
                    f"campus_id '{campus_id}' "
                    "does not exist"
                )

            if service is None:
                database_errors.append(
                    f"Row {row_number}: "
                    f"service_name "
                    f"'{service_name}' "
                    "does not exist"
                )

            resolved_rows.append(
                (row, student, service)
            )

        # All database references must be valid
        # before inserting anything
        if database_errors:
            raise HTTPException(
                status_code=400,
                detail=database_errors
            )

        for row, student, service in resolved_rows:
            usage = ServiceUsage(
                student_id=student.student_id,
                service_id=service.service_id,
                usage_date=date.fromisoformat(
                    row["usage_date"]
                )
            )

            session.add(usage)

            # Flush so MySQL generates usage_id
            # before inserting the subtype row
            session.flush()

            if usage_type == "food":
                subtype = FoodUsage(
                    usage_id=usage.usage_id,
                    pounds_of_food=float(
                        row["pounds_of_food"]
                    )
                )

            elif usage_type == "swipe":
                subtype = SwipeUsage(
                    usage_id=usage.usage_id,
                    number_of_swipes=int(
                        row["number_of_swipes"]
                    )
                )

            elif usage_type == "workshop":
                subtype = WorkshopUsage(
                    usage_id=usage.usage_id,
                    workshop_name=row[
                        "workshop_name"
                    ].strip(),
                    workshop_length=int(
                        row["workshop_length"]
                    )
                )

            elif usage_type == "scholarship":
                subtype = ScholarshipUsage(
                    usage_id=usage.usage_id,
                    scholarship_donor=row[
                        "scholarship_donor"
                    ].strip(),
                    scholarship_value=float(
                        row["scholarship_value"]
                    )
                )

            elif usage_type == "counseling":
                subtype = CounselingUsage(
                    usage_id=usage.usage_id,
                    counselor_name=row[
                        "counselor_name"
                    ].strip(),
                    session_length=int(
                        row["session_length"]
                    ),
                    session_topic=row[
                        "session_topic"
                    ].strip()
                )

            else:
                subtype = FormUsage(
                    usage_id=usage.usage_id,
                    form_name=row[
                        "form_name"
                    ].strip()
                )

            session.add(subtype)

        session.commit()

    return {
        "message": "CSV data uploaded successfully",
        "filename": file.filename,
        "rows": len(rows),
        "usage_type": usage_type
    }


@app.post("/api/users/invite")
def invite_user(user_data: UserInvite):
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

        statement = select(InvitedUser).where(
            InvitedUser.email == user_data.email
        )
        existing_user = session.scalar(statement)
    
        if existing_user is not None:
            raise HTTPException(
                status_code=409,
                detail="An account with this email has already been invited"
            )

        allowed_roles = {
            "Viewer",
            "Contributor",
            "Administrator"
        }

        new_role = user_data.access_role.strip().title()

        if new_role not in allowed_roles:
            raise HTTPException(
                status_code=400,
                detail="Invalid user role"
            )

        new_user = InvitedUser(
            email=user_data.email,
            access_role=new_role
        )

        session.add(new_user)
        session.commit()
        
        try:
            send_invite(new_user.email)

        except SMTPResponseException:
            session.delete(new_user)
            session.commit()
        
            raise HTTPException(
                status_code=500,
                detail="Unable to send invitation email"
            )
    

@app.post(
    "/api/users/create-account",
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

        statement = select(InvitedUser).where(
            InvitedUser.email == user_data.email
        )
        invited_user = session.scalar(statement)

        if invited_user is None:
            raise HTTPException(
                status_code=409,
                detail="This email has not been invited"
            )

        department_id = None
        if user_data.department_name is not None and user_data.department_name != "":
            dept_statement = select(Department).where(
                func.lower(Department.department_name) == user_data.department_name.strip().lower()
            )
            dept = session.scalar(dept_statement)

            if dept is None:
                raise HTTPException(
                    status_code=404,
                    detail=f"Department '{user_data.department_name}' not found"
                )

            department_id = dept.department_id

        new_user = User(
            first_name=user_data.first_name,
            last_name=user_data.last_name,
            email=user_data.email,
            password_hash=hash_password(
                user_data.password
            ),
            position=user_data.position,
            department_id=department_id,
            access_role=invited_user.access_role
        )

        session.add(new_user)

        # The invitation has now been redeemed,
        # so remove it from the pending invitations table.
        session.delete(invited_user)
        
        session.commit()
        session.refresh(new_user)

        return new_user


@app.post("/api/auth/login")
def login(login_data: LoginRequest, request: Request):
    with SessionLocal() as session:
        statement = select(User).where(
            User.email == login_data.email
        )
        user = session.scalar(statement)

        if user is None or not verify_password(login_data.password, user.password_hash):
            raise HTTPException(
                status_code=401,
                detail="Invalid email or password"
            )

        # Set up a session for the user
        request.session.clear() # clear old session data
        request.session["user_id"] = user.user_id
        request.session["access_role"] = user.access_role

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


@app.post(
    "/api/auth/logout",
    dependencies=[Depends(authenticate_viewer)]
)
async def logout(request: Request):
    request.session.clear()
    return {"message": "Logout successful"}


@app.get(
    "/api/auth/me",
    response_model=UserInfo,
    dependencies=[Depends(authenticate_viewer)]
)
def get_current_user(user: User = Depends(authenticate_viewer)):
    with SessionLocal() as session:
        statement = select(Department).where(
            Department.department_id == user.department_id
        )
        dept = session.scalar(statement)

        return UserInfo(
            user_id=user.user_id,
            first_name=user.first_name,
            last_name=user.last_name,
            email=user.email,
            department_name=dept.department_name if dept else "",
            position=user.position,
            access_role=user.access_role
        )


@app.get(
    "/api/users",
    response_model=list[UserInfo],
    dependencies=[Depends(authenticate_administrator)]
)
def get_users():
    with SessionLocal() as session:
        statement = (
            select(User)
            .order_by(
                User.last_name,
                User.first_name
            )
        )

        users = session.scalars(
            statement
        ).all()

        users_alt = []
        for user in users:
            dept_statement = select(Department).where(
                    Department.department_id == user.department_id
                )
            dept = session.scalar(dept_statement)
            
            department_name = None
            if dept is not None:
                department_name = dept.department_name

            user_alt = UserInfo(
                user_id=user.user_id,
                first_name=user.first_name,
                last_name=user.last_name,
                email=user.email,
                position=user.position,
                department_name=department_name,
                access_role=user.access_role
            )

            users_alt.append(user_alt)

        return users_alt


@app.patch(
    "/api/users/{user_id}/role",
    response_model=UserResponse,
    dependencies=[Depends(authenticate_administrator)]
)
def update_user_role(
    user_id: int,
    role_data: UserRoleUpdate
):
    allowed_roles = {
        "Viewer",
        "Contributor",
        "Administrator"
    }

    if role_data.access_role not in allowed_roles:
        raise HTTPException(
            status_code=400,
            detail="Invalid user role"
        )

    with SessionLocal() as session:
        user = session.get(
            User,
            user_id
        )

        if user is None:
            raise HTTPException(
                status_code=404,
                detail="User not found"
            )

        user.access_role = role_data.access_role

        session.commit()
        session.refresh(user)

        return user


@app.delete(
    "/api/users/{user_id}",
    status_code=200,
    dependencies=[Depends(authenticate_administrator)]
)
def delete_user(user_id: int):
    with SessionLocal() as session:
        user = session.get(
            User,
            user_id
        )

        if user is None:
            raise HTTPException(
                status_code=404,
                detail="User not found"
            )

        removed_name = (
            f"{user.first_name} "
            f"{user.last_name}"
        )

        send_removal(removed_name, user.email)
        session.delete(user)
        session.commit()

        return {
            "message": (
                f"{removed_name} was removed successfully"
            )
        }


@app.patch(
    "/api/profile",
    dependencies=[Depends(authenticate_viewer)]
)
def update_account(user_data: UserUpdate, user: User = Depends(authenticate_viewer)):
    with SessionLocal() as session:
        updated_user = session.get(
            User,
            user.user_id
        )

        department_id = None
        if user_data.department_name is not None and user_data.department_name != "":
            dept_statement = select(Department).where(
                func.lower(Department.department_name) == user_data.department_name.strip().lower()
            )
            dept = session.scalar(dept_statement)

            if dept is None:
                raise HTTPException(
                    status_code=404,
                    detail=f"Department '{user_data.department_name}' not found"
                )

            department_id = dept.department_id

        if updated_user.first_name != user_data.first_name: updated_user.first_name = user_data.first_name
        if updated_user.last_name != user_data.last_name: updated_user.last_name = user_data.last_name
        if updated_user.department_id != department_id: updated_user.department_id = department_id

        if user_data.position is None or user_data.position == "":
            updated_user.position = None
        else:
            if updated_user.position != user_data.position: updated_user.position = user_data.position
        
        if user_data.password is not None and user_data.password != "":
            if not verify_password(user_data.password, updated_user.password_hash):
                updated_user.password_hash = hash_password(user_data.password)

        session.commit()
        session.refresh(updated_user)
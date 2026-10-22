from datetime import date

from fastapi import FastAPI, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from database import SessionLocal
from models import Department, Service, ServiceUsage
from schemas import (
    DepartmentResponse,
    ServiceResponse,
    UsageResponse
)


app = FastAPI()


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
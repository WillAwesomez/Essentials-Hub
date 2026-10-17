from fastapi import FastAPI, HTTPException
from sqlalchemy import select

from database import SessionLocal
from models import Service
from schemas import ServiceResponse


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
        statement = select(Service)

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
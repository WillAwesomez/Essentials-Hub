from pydantic import BaseModel, ConfigDict
from datetime import date


class DepartmentSummary(BaseModel):
    department_id: int
    department_name: str

    model_config = ConfigDict(from_attributes=True)


class DepartmentResponse(BaseModel):
    department_id: int
    department_name: str
    location: str | None

    model_config = ConfigDict(from_attributes=True)


class ServiceResponse(BaseModel):
    service_id: int
    service_name: str
    category: str | None
    department_id: int
    department: DepartmentSummary

    model_config = ConfigDict(from_attributes=True)


class ServiceSummary(BaseModel):
    service_id: int
    service_name: str
    category: str | None

    model_config = ConfigDict(from_attributes=True)


class UsageResponse(BaseModel):
    usage_id: int
    usage_date: date
    service: ServiceSummary

    model_config = ConfigDict(from_attributes=True)

class ServiceUsageSummary(BaseModel):
    service_id: int
    service_name: str
    usage_count: int


class UsageSummaryResponse(BaseModel):
    total_usage: int
    services: list[ServiceUsageSummary]
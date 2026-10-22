from pydantic import BaseModel, ConfigDict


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
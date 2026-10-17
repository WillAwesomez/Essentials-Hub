from pydantic import BaseModel, ConfigDict


class ServiceResponse(BaseModel):
    service_id: int
    service_name: str
    category: str | None
    department_id: int

    model_config = ConfigDict(from_attributes=True)
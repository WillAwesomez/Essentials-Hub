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


class UserCreate(BaseModel):
    first_name: str
    last_name: str
    email: str
    password: str


class LoginRequest(BaseModel):
    email: str
    password: str


class UserResponse(BaseModel):
    user_id: int
    first_name: str
    last_name: str
    email: str
    position: str | None
    department_id: int | None
    access_role: str

    model_config = ConfigDict(from_attributes=True)


class UserUpdate(BaseModel):
    first_name: str
    last_name: str
    email: str
    password: str
    position: str | None
    department_name: str | None

    model_config = ConfigDict(from_attributes=True)


class UserInfo(BaseModel):
    user_id: int
    first_name: str
    last_name: str
    email: str
    position: str | None
    department_name: str | None
    access_role: str

    model_config = ConfigDict(from_attributes=True)


class FoodUsageDataPoint(BaseModel):
    usage_date: date
    pounds: float


class FoodAnalyticsResponse(BaseModel):
    total_pounds: float
    data: list[FoodUsageDataPoint]


class ScholarshipDataPoint(BaseModel):
    year: int
    month: int
    donor: str
    amount: float


class ScholarshipAnalyticsResponse(BaseModel):
    total_funding: float
    data: list[ScholarshipDataPoint]


class CounselingTopicDataPoint(BaseModel):
    topic: str
    count: int


class CounselingAnalyticsResponse(BaseModel):
    total_sessions: int
    topics: list[CounselingTopicDataPoint]


class FormSubmissionDataPoint(BaseModel):
    year: int
    month: int
    count: int


class FormAnalyticsResponse(BaseModel):
    total_submissions: int
    data: list[FormSubmissionDataPoint]


class UserUpdate(BaseModel):
    first_name: str
    last_name: str
    password: str | None = None
    position: str | None
    department_name: str | None

    model_config = ConfigDict(from_attributes=True)


class UserInfo(BaseModel):
    user_id: int
    first_name: str
    last_name: str
    email: str
    position: str | None
    department_name: str | None
    access_role: str

    model_config = ConfigDict(from_attributes=True)
    

class UserRoleUpdate(BaseModel):
    access_role: str
from pydantic import AfterValidator, BaseModel, ConfigDict, Field
from typing import Annotated
from datetime import date
from sanitization import reject_sqli, validate_name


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


class UserInvite(BaseModel):
    email: str
    access_role: str


class UserCreate(BaseModel):
    first_name: Annotated[str, Field(min_length=1, max_length=100), AfterValidator(validate_name)]
    last_name: Annotated[str, Field(min_length=1, max_length=100), AfterValidator(validate_name)]
    email: str
    password: str
    department_name: str | None = Field(default=None, max_length=100)
    position: Annotated[str | None, Field(default=None, max_length=100), AfterValidator(reject_sqli)]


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


class FoodUsageDataPoint(BaseModel):
    usage_date: date
    pounds: float


class FoodAnalyticsResponse(BaseModel):
    total_pounds: float
    data: list[FoodUsageDataPoint]


class SwipeUsageDataPoint(BaseModel):
    usage_date: date
    swipes: int


class SwipeAnalyticsResponse(BaseModel):
    total_swipes: int
    data: list[SwipeUsageDataPoint]


class WorkshopUsageDataPoint(BaseModel):
    workshop_name: str
    count: int


class WorkshopAnalyticsResponse(BaseModel):
    total_workshop_usages: int
    data: list[WorkshopUsageDataPoint]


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
    first_name: Annotated[str, Field(min_length=1, max_length=100), AfterValidator(validate_name)]
    last_name: Annotated[str, Field(min_length=1, max_length=100), AfterValidator(validate_name)]
    password: str | None = None
    position: Annotated[str | None, Field(default=None, max_length=100), AfterValidator(reject_sqli)]
    department_name: str | None = Field(default=None, max_length=100)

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


class InsightMetric(BaseModel):
    current_value: float
    previous_value: float
    change_percent: float | None


class InsightsResponse(BaseModel):
    current_period: str
    previous_period: str

    food: InsightMetric
    swipes: InsightMetric
    counseling_hours: InsightMetric
    workshops: InsightMetric
    forms: InsightMetric
    scholarships: InsightMetric
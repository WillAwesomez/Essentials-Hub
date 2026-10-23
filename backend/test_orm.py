from sqlalchemy import select
from sqlalchemy.orm import selectinload

from database import SessionLocal
from models import ServiceUsage


with SessionLocal() as session:
    statement = (
        select(ServiceUsage)
        .options(
            selectinload(ServiceUsage.service),
            selectinload(ServiceUsage.student)
        )
    )

    usages = session.scalars(statement).all()

    print("Number of usage records:", len(usages))

    for usage in usages:
        print(
            usage.usage_id,
            usage.usage_date,
            usage.service.service_name,
            usage.student.student_id
        )
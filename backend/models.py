from datetime import date
from decimal import Decimal

from sqlalchemy import Date, ForeignKey, Numeric, String
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


class Base(DeclarativeBase):
    pass


class InvitedUser(Base):
    __tablename__ = "invited_users"

    user_id: Mapped[int] = mapped_column(
        primary_key=True,
        autoincrement=True
    )

    email: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
        unique=True
    )

    access_role: Mapped[str] = mapped_column(
        String(50),
        nullable=False
    )


class Department(Base):
    __tablename__ = "departments"

    department_id: Mapped[int] = mapped_column(
        primary_key=True,
        autoincrement=True
    )

    department_name: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
        unique=True
    )

    location: Mapped[str | None] = mapped_column(
        String(255),
        nullable=True
    )

    services: Mapped[list["Service"]] = relationship(
        back_populates="department"
    )

    users: Mapped[list["User"]] = relationship(
    back_populates="department"
    )


class User(Base):
    __tablename__ = "users"

    user_id: Mapped[int] = mapped_column(
        primary_key=True,
        autoincrement=True
    )

    first_name: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    last_name: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    email: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
        unique=True
    )

    password_hash: Mapped[str] = mapped_column(
        String(255),
        nullable=False
    )

    position: Mapped[str | None] = mapped_column(
        String(100),
        nullable=True
    )

    department_id: Mapped[int | None] = mapped_column(
        ForeignKey("departments.department_id"),
        nullable=True
    )

    access_role: Mapped[str] = mapped_column(
        String(50),
        nullable=False
    )

    department: Mapped["Department | None"] = relationship(
        back_populates="users"
    )


class Service(Base):
    __tablename__ = "services"

    service_id: Mapped[int] = mapped_column(
        primary_key=True,
        autoincrement=True
    )

    service_name: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    category: Mapped[str | None] = mapped_column(
        String(100),
        nullable=True
    )

    department_id: Mapped[int] = mapped_column(
        ForeignKey("departments.department_id"),
        nullable=False
    )

    department: Mapped["Department"] = relationship(
        back_populates="services"
    )

    usage_records: Mapped[list["ServiceUsage"]] = relationship(
        back_populates="service"
    )


class Student(Base):
    __tablename__ = "students"

    student_id: Mapped[int] = mapped_column(
        primary_key=True,
        autoincrement=True
    )

    academic_status: Mapped[str | None] = mapped_column(
        String(50),
        nullable=True
    )

    major: Mapped[str | None] = mapped_column(
        String(100),
        nullable=True
    )

    minor: Mapped[str | None] = mapped_column(
        String(100),
        nullable=True
    )

    gpa: Mapped[Decimal | None] = mapped_column(
        Numeric(3, 2),
        nullable=True
    )

    usage_records: Mapped[list["ServiceUsage"]] = relationship(
        back_populates="student"
    )



class ServiceUsage(Base):
    __tablename__ = "service_usage"

    usage_id: Mapped[int] = mapped_column(
        primary_key=True,
        autoincrement=True
    )

    usage_date: Mapped[date] = mapped_column(
        Date,
        nullable=False
    )

    student_id: Mapped[int] = mapped_column(
        ForeignKey("students.student_id"),
        nullable=False
    )

    service_id: Mapped[int] = mapped_column(
        ForeignKey("services.service_id"),
        nullable=False
    )

    student: Mapped["Student"] = relationship(
        back_populates="usage_records"
    )

    service: Mapped["Service"] = relationship(
        back_populates="usage_records"
    )


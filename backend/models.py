from sqlalchemy import ForeignKey, String
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


class Base(DeclarativeBase):
    pass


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
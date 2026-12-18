from datetime import datetime
from decimal import Decimal

from sqlalchemy import (
    DateTime,
    ForeignKey,
    Integer,
    Numeric,
    String,
    Text,
    func,
)
from sqlalchemy.orm import DeclarativeBase, mapped_column


class Base(DeclarativeBase):
    pass


class User(Base):
    __tablename__ = "users"

    id = mapped_column(Integer, primary_key=True, index=True)
    name = mapped_column(String(100), nullable=False)
    email = mapped_column(String(255), unique=True, nullable=False, index=True)
    hashed_password = mapped_column(String(255), nullable=False)
    role = mapped_column(String(20), default="user", nullable=False)


class Event(Base):
    __tablename__ = "events"

    id = mapped_column(Integer, primary_key=True, index=True)
    code = mapped_column(String(50), unique=True, nullable=False, index=True)
    title = mapped_column(String(200), nullable=False)
    description = mapped_column(Text, nullable=True)
    location = mapped_column(String(255), nullable=False)
    event_date = mapped_column(DateTime(timezone=True), nullable=False)
    total_seats = mapped_column(Integer, nullable=False)
    available_seats = mapped_column(Integer, nullable=False)
    ticket_price = mapped_column(Numeric(10, 2), nullable=False)


class Booking(Base):
    __tablename__ = "bookings"

    id = mapped_column(Integer, primary_key=True, index=True)
    user_id = mapped_column(Integer, ForeignKey("users.id"), nullable=False)
    event_id = mapped_column(Integer, ForeignKey("events.id"), nullable=False)
    ticket_count = mapped_column(Integer, nullable=False)
    total_price = mapped_column(Numeric(10, 2), nullable=False)
    booked_at = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )
    status = mapped_column(String(20), default="confirmed", nullable=False)
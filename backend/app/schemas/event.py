
from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, Field, ConfigDict


class EventCreate(BaseModel):
    code: str = Field(min_length=2, max_length=50)
    title: str = Field(min_length=2, max_length=200)
    description: str | None = None
    location: str = Field(min_length=2, max_length=255)
    event_date: datetime
    total_seats: int = Field(gt=0)
    ticket_price: Decimal = Field(gt=0, max_digits=10, decimal_places=2)


class EventUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    location: str | None = None
    event_date: datetime | None = None
    total_seats: int | None = Field(default=None, gt=0)
    ticket_price: Decimal | None = Field(
        default=None, gt=0, max_digits=10, decimal_places=2
    )


class EventResponse(BaseModel):
    id: int
    code: str
    title: str
    description: str | None
    location: str
    event_date: datetime
    total_seats: int
    available_seats: int
    ticket_price: Decimal

    model_config = ConfigDict(from_attributes=True)


from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Booking, Event, User
from app.services.auth import decode_access_token


router = APIRouter(
    prefix="/api/bookings",
    tags=["Bookings"],
)

oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl="/api/auth/login"
)


# Request body for creating a booking
class BookingCreate(BaseModel):
    event_id: int
    ticket_count: int = Field(gt=0)


# Identify the logged-in user using the existing JWT system
def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
):
    try:
        payload = decode_access_token(token)
        user_id = payload.get("sub")

        if not user_id:
            raise HTTPException(
                status_code=401,
                detail="Invalid authentication token",
            )

        user = db.query(User).filter(
            User.id == int(user_id)
        ).first()

        if not user:
            raise HTTPException(
                status_code=401,
                detail="User not found",
            )

        return user

    except HTTPException:
        raise
    except (ValueError, Exception) as exc:
        # Invalid, expired, or malformed JWT
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token",
        ) from exc


# Create a booking
@router.post("/", status_code=status.HTTP_201_CREATED)
def create_booking(
    booking_data: BookingCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    event = (
        db.query(Event)
        .filter(Event.id == booking_data.event_id)
        .with_for_update()
        .first()
    )

    if not event:
        raise HTTPException(
            status_code=404,
            detail="Event not found",
        )

    if event.available_seats < booking_data.ticket_count:
        raise HTTPException(
            status_code=400,
            detail="Not enough seats available",
        )

    total_price = (
        Decimal(str(event.ticket_price))
        * booking_data.ticket_count
    )

    booking = Booking(
        user_id=current_user.id,
        event_id=event.id,
        ticket_count=booking_data.ticket_count,
        total_price=total_price,
        status="confirmed",
    )

    event.available_seats -= booking_data.ticket_count

    try:
        db.add(booking)
        db.commit()
        db.refresh(booking)
    except Exception:
        db.rollback()
        raise

    return {
        "id": booking.id,
        "user_id": booking.user_id,
        "event_id": booking.event_id,
        "event_title": event.title,
        "location": event.location,
        "event_date": event.event_date,
        "ticket_count": booking.ticket_count,
        "total_price": booking.total_price,
        "booked_at": booking.booked_at,
        "status": booking.status,
    }


# Get bookings belonging to the logged-in user
@router.get("/my-bookings")
def get_my_bookings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    results = (
        db.query(Booking, Event)
        .join(Event, Booking.event_id == Event.id)
        .filter(Booking.user_id == current_user.id)
        .order_by(Booking.booked_at.desc())
        .all()
    )

    return [
        {
            "id": booking.id,
            "user_id": booking.user_id,
            "event_id": booking.event_id,
            "event_title": event.title,
            "location": event.location,
            "event_date": event.event_date,
            "ticket_count": booking.ticket_count,
            "total_price": booking.total_price,
            "booked_at": booking.booked_at,
            "status": booking.status,
        }
        for booking, event in results
    ]


# Cancel a booking
@router.post("/{booking_id}/cancel")
def cancel_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    booking = (
        db.query(Booking)
        .filter(
            Booking.id == booking_id,
            Booking.user_id == current_user.id,
        )
        .first()
    )

    if not booking:
        raise HTTPException(
            status_code=404,
            detail="Booking not found",
        )

    if booking.status == "cancelled":
        raise HTTPException(
            status_code=400,
            detail="Booking is already cancelled",
        )

    event = (
        db.query(Event)
        .filter(Event.id == booking.event_id)
        .with_for_update()
        .first()
    )

    if event:
        event.available_seats += booking.ticket_count

    booking.status = "cancelled"

    db.commit()
    db.refresh(booking)

    return {
        "message": "Booking cancelled successfully",
        "booking_id": booking.id,
        "status": booking.status,
    }

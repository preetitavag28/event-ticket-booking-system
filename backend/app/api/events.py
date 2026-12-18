
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Event
from app.schemas.event import EventCreate, EventUpdate, EventResponse
from app.services.dependencies import get_admin_user

router = APIRouter(prefix="/api/events", tags=["Events"])


@router.post("/", response_model=EventResponse, status_code=201)
def create_event(
    event_data: EventCreate,
    db: Session = Depends(get_db),
    admin=Depends(get_admin_user),
):
    existing = db.query(Event).filter(
        Event.code == event_data.code
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Event code already exists",
        )

    event = Event(
        **event_data.model_dump(),
        available_seats=event_data.total_seats,
    )

    db.add(event)
    db.commit()
    db.refresh(event)

    return event


@router.get("/", response_model=list[EventResponse])
def list_events(
    search: str | None = Query(default=None),
    db: Session = Depends(get_db),
):
    query = db.query(Event)

    if search:
        query = query.filter(
            Event.title.ilike(f"%{search}%")
            | Event.location.ilike(f"%{search}%")
        )

    return query.order_by(Event.event_date).all()


@router.get("/{event_id}", response_model=EventResponse)
def get_event(
    event_id: int,
    db: Session = Depends(get_db),
):
    event = db.query(Event).filter(Event.id == event_id).first()

    if not event:
        raise HTTPException(status_code=404, detail="Event not found")

    return event


@router.put("/{event_id}", response_model=EventResponse)
def update_event(
    event_id: int,
    event_data: EventUpdate,
    db: Session = Depends(get_db),
    admin=Depends(get_admin_user),
):
    event = db.query(Event).filter(Event.id == event_id).first()

    if not event:
        raise HTTPException(status_code=404, detail="Event not found")

    updates = event_data.model_dump(exclude_unset=True)

    if "total_seats" in updates:
        booked_seats = event.total_seats - event.available_seats

        if updates["total_seats"] < booked_seats:
            raise HTTPException(
                status_code=400,
                detail="Total seats cannot be less than booked seats",
            )

        event.available_seats = updates["total_seats"] - booked_seats

    for key, value in updates.items():
        setattr(event, key, value)

    db.commit()
    db.refresh(event)

    return event


@router.delete("/{event_id}", status_code=204)
def delete_event(
    event_id: int,
    db: Session = Depends(get_db),
    admin=Depends(get_admin_user),
):
    event = db.query(Event).filter(Event.id == event_id).first()

    if not event:
        raise HTTPException(status_code=404, detail="Event not found")

    db.delete(event)
    db.commit()

    return None

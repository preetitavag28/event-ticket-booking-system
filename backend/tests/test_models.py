
from app.models import User, Event, Booking


def test_user_model_has_required_columns():
    columns = User.__table__.columns

    assert "id" in columns
    assert "name" in columns
    assert "email" in columns
    assert "hashed_password" in columns
    assert "role" in columns
    assert columns["email"].unique is True


def test_event_model_has_required_columns():
    columns = Event.__table__.columns

    assert "id" in columns
    assert "code" in columns
    assert "title" in columns
    assert "description" in columns
    assert "location" in columns
    assert "event_date" in columns
    assert "total_seats" in columns
    assert "available_seats" in columns
    assert "ticket_price" in columns
    assert columns["code"].unique is True


def test_booking_model_has_required_columns():
    columns = Booking.__table__.columns

    assert "id" in columns
    assert "user_id" in columns
    assert "event_id" in columns
    assert "ticket_count" in columns
    assert "total_price" in columns
    assert "booked_at" in columns
    assert "status" in columns


def test_booking_has_user_and_event_foreign_keys():
    foreign_keys = Booking.__table__.foreign_keys

    references = {foreign_key.target_fullname for foreign_key in foreign_keys}

    assert "users.id" in references
    assert "events.id" in references

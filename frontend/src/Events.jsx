
import React, { useEffect, useState } from "react";

const API_URL = "http://127.0.0.1:8000";

function Events({ token }) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadEvents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/api/events/`);

      if (!response.ok) {
        throw new Error("Unable to load events.");
      }

      const data = await response.json();
      setEvents(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const bookEvent = async (eventId) => {
    if (!token) {
      setMessage("Please log in before booking tickets.");
      return;
    }

    const ticketCount = Number(
      window.prompt("How many tickets would you like to book?", "1")
    );

    if (!Number.isInteger(ticketCount) || ticketCount < 1) {
      setMessage("Please enter a valid ticket quantity.");
      return;
    }

    try {
      setMessage("");

      const response = await fetch(`${API_URL}/api/bookings/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          event_id: eventId,
          ticket_count: ticketCount,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Booking failed.");
      }

      setMessage("Your tickets have been booked successfully!");
      await loadEvents();
    } catch (err) {
      setMessage(err.message);
    }
  };

  if (loading) return <p>Loading events...</p>;

  return (
    <section className="events-section" id="events">
      <h2>Explore Events</h2>
      <p>Discover exciting events and book your tickets.</p>

      {message && <p className="booking-message">{message}</p>}
      {error && <p className="booking-error">{error}</p>}

      {!error && events.length === 0 && (
        <p>No events available right now.</p>
      )}

      <div className="event-list">
        {events.map((event) => (
          <article className="event-card" key={event.id}>
            <h3>{event.title}</h3>

            <p>{event.description}</p>

            <p><strong>Location:</strong> {event.location}</p>

            <p>
              <strong>Date:</strong>{" "}
              {new Date(event.event_date).toLocaleString()}
            </p>

            <p>
              <strong>Ticket Price:</strong> ₹{event.ticket_price}
            </p>

            <p>
              <strong>Available Seats:</strong> {event.available_seats}
            </p>

            <button
              onClick={() => bookEvent(event.id)}
              disabled={event.available_seats < 1}
            >
              {event.available_seats < 1 ? "Sold Out" : "Book Now"}
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}

export default Events;

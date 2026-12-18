
import React, { useEffect, useState } from "react";

const API_URL = "http://127.0.0.1:8000";

function MyBookings({ token }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/api/bookings/my-bookings`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Could not load your bookings.");
      }

      const data = await response.json();
      setBookings(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      loadBookings();
    }
  }, [token]);

  const cancelBooking = async (bookingId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) return;

    try {
      setMessage("");

      const response = await fetch(
        `${API_URL}/api/bookings/${bookingId}/cancel`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(
          data.detail || "Unable to cancel this booking."
        );
      }

      setMessage("Booking cancelled successfully!");
      await loadBookings();
    } catch (err) {
      setMessage(err.message);
    }
  };

  if (!token) {
    return <p>Please log in to view your bookings.</p>;
  }

  return (
    <section className="my-bookings">
      <div className="bookings-heading">
        <div>
          <h2>My Bookings</h2>
          <p>Manage your event tickets in one place.</p>
        </div>

        <button
          onClick={loadBookings}
          className="refresh-btn"
          disabled={loading}
        >
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      {message && (
        <p className="booking-message">{message}</p>
      )}

      {loading && <p>Loading your bookings...</p>}

      {error && (
        <p className="booking-error">{error}</p>
      )}

      {!loading && !error && bookings.length === 0 && (
        <div className="empty-bookings">
          <h3>No bookings yet!</h3>
          <p>Explore events and book your first ticket.</p>
        </div>
      )}

      {!loading && !error && bookings.length > 0 && (
        <div className="booking-list">
          {bookings.map((booking) => (
            <div className="booking-card" key={booking.id}>
              <div className="booking-card-top">
                <h3>Booking #{booking.id}</h3>

                <span
                  className={`status ${String(
                    booking.status
                  ).toLowerCase()}`}
                >
                  {booking.status}
                </span>
              </div>

              <div className="booking-details">
                <h3 className="booked-event-name">
                  {booking.event_title || `Event #${booking.event_id}`}
                </h3>

                <p>
                  <strong>Location:</strong>{" "}
                  {booking.location || "Not available"}
                </p>

                <p>
                  <strong>Event Date:</strong>{" "}
                  {booking.event_date
                    ? new Date(booking.event_date).toLocaleString()
                    : "Not available"}
                </p>

                <p>
                  <strong>Tickets:</strong>{" "}
                  {booking.ticket_count}
                </p>

                <p>
                  <strong>Total Price:</strong>{" "}
                  ₹{Number(booking.total_price).toFixed(2)}
                </p>

                <p>
                  <strong>Booked On:</strong>{" "}
                  {booking.booked_at
                    ? new Date(booking.booked_at).toLocaleString()
                    : "Not available"}
                </p>
              </div>

              {String(booking.status).toLowerCase() !==
                "cancelled" && (
                <button
                  className="cancel-booking-btn"
                  onClick={() => cancelBooking(booking.id)}
                >
                  Cancel Booking
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default MyBookings;

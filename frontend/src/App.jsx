
import { useEffect, useState } from "react";
import AuthModal from "./AuthModal";
import MyBookings from "./MyBookings";
import "./App.css";

const API_URL = "http://127.0.0.1:8000";

function App() {
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAuth, setShowAuth] = useState(false);
  const [token, setToken] = useState(
    () => localStorage.getItem("access_token")
  );

  const [showBookings, setShowBookings] = useState(false);
  const [bookingEvent, setBookingEvent] = useState(null);
  const [ticketCount, setTicketCount] = useState(1);
  const [message, setMessage] = useState("");

  async function loadEvents(searchText = "") {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/api/events/?search=${encodeURIComponent(searchText)}`
      );

      if (!response.ok) {
        throw new Error("Could not load events.");
      }

      const data = await response.json();
      setEvents(data);
    } catch (err) {
      setError(
        "Unable to connect to the server. Please check that your backend is running."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEvents();
  }, []);

  function handleSearch(event) {
    event.preventDefault();
    setShowBookings(false);
    loadEvents(search);
  }

  function handleLogin(newToken) {
    localStorage.setItem("access_token", newToken);
    setToken(newToken);
    setShowAuth(false);
  }

  function handleLogout() {
    localStorage.removeItem("access_token");
    setToken(null);
    setShowBookings(false);
    setMessage("You have logged out successfully.");
  }

  async function handleBooking() {
    if (!token) {
      setBookingEvent(null);
      setShowAuth(true);
      setMessage("Please log in before booking tickets.");
      return;
    }

    if (!bookingEvent) return;

    try {
      const response = await fetch(`${API_URL}/api/bookings/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          event_id: bookingEvent.id,
          ticket_count: Number(ticketCount),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Booking failed.");
      }

      setMessage(
        `Booking successful! Booking ID: ${data.id}. Total: ₹${Number(
          data.total_price
        ).toFixed(2)}`
      );

      setBookingEvent(null);
      setTicketCount(1);
      loadEvents(search);
    } catch (err) {
      setMessage(err.message);
    }
  }

  function formatDate(date) {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  return (
    <div className="app">
      <header className="navbar">
        <a
          className="brand"
          href="#home"
          onClick={() => setShowBookings(false)}
        >
          <span className="brand-icon">T</span>
          Ticket<span>Ease</span>
        </a>

        <nav className="nav-links">
          <a
            className={!showBookings ? "active" : ""}
            href="#home"
            onClick={() => setShowBookings(false)}
          >
            Home
          </a>

          <a
            href="#events"
            onClick={() => setShowBookings(false)}
          >
            Explore Events
          </a>

          <a
            href="#about"
            onClick={() => setShowBookings(false)}
          >
            About
          </a>

          {token && (
            <button
              className="login-btn"
              onClick={() => setShowBookings(true)}
            >
              My Bookings
            </button>
          )}
        </nav>

        <div className="nav-actions">
          {token ? (
            <button className="login-btn" onClick={handleLogout}>
              Logout
            </button>
          ) : (
            <>
              <button
                className="login-btn"
                onClick={() => setShowAuth(true)}
              >
                Login
              </button>

              <button
                className="signup-btn"
                onClick={() => setShowAuth(true)}
              >
                Sign Up
              </button>
            </>
          )}
        </div>
      </header>

      {showBookings && token ? (
        <main>
          <MyBookings token={token} />
        </main>
      ) : (
        <main>
          <section className="hero" id="home">
            <div className="hero-content">
              <p className="eyebrow">MAKE EVERY MOMENT COUNT</p>

              <h1>
                Discover events.
                <br />
                <span>Create memories.</span>
              </h1>

              <p className="hero-description">
                Find exciting events around you and book your tickets
                effortlessly. Your next unforgettable experience starts here.
              </p>

              <a href="#events" className="hero-btn">
                Explore Events <span>→</span>
              </a>
            </div>

            <div className="hero-art">
              <div className="art-circle">
                <span className="art-ticket">🎟️</span>
                <span className="art-star star-one">✦</span>
                <span className="art-star star-two">✧</span>
                <span className="art-star star-three">✦</span>
              </div>
              <div className="art-caption">
                YOUR NEXT EXPERIENCE AWAITS
              </div>
            </div>
          </section>

          <section className="features">
            <div>
              <span className="feature-icon">🎫</span>
              <div>
                <h3>Easy Booking</h3>
                <p>Book tickets in a few clicks</p>
              </div>
            </div>

            <div>
              <span className="feature-icon">✨</span>
              <div>
                <h3>Discover Events</h3>
                <p>Find experiences you'll love</p>
              </div>
            </div>

            <div>
              <span className="feature-icon">🔒</span>
              <div>
                <h3>Secure Experience</h3>
                <p>Your bookings in one place</p>
              </div>
            </div>
          </section>

          <section className="events-section" id="events">
            <div className="section-heading">
              <div>
                <p className="eyebrow">FIND YOUR NEXT EXPERIENCE</p>
                <h2>Explore Events</h2>
                <p className="section-subtitle">
                  Discover something exciting happening soon.
                </p>
              </div>

              <form className="search-form" onSubmit={handleSearch}>
                <span>⌕</span>
                <input
                  type="search"
                  placeholder="Search events or locations..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
                <button type="submit">Search</button>
              </form>
            </div>

            {message && (
              <div className="notice">
                <span>{message}</span>
                <button onClick={() => setMessage("")}>×</button>
              </div>
            )}

            {loading && <p className="message">Loading events...</p>}

            {!loading && error && (
              <div className="error-message">
                {error}
                <button onClick={() => loadEvents(search)}>
                  Try again
                </button>
              </div>
            )}

            {!loading && !error && events.length === 0 && (
              <div className="empty-state">
                <span>🎟️</span>
                <h3>No events found</h3>
                <p>Try another search or check back later.</p>
              </div>
            )}

            {!loading && !error && events.length > 0 && (
              <div className="event-grid">
                {events.map((event) => (
                  <article className="event-card" key={event.id}>
                    <div className="event-image">
                      <span className="event-image-icon">🎉</span>
                      <span className="event-date">
                        {formatDate(event.event_date)}
                      </span>
                    </div>

                    <div className="event-info">
                      <p className="event-location">
                        📍 {event.location}
                      </p>

                      <h3>{event.title}</h3>

                      <p className="event-description">
                        {event.description ||
                          "Join us for a memorable experience."}
                      </p>

                      <div className="event-bottom">
                        <div>
                          <span className="price-label">
                            Ticket price
                          </span>
                          <strong>
                            ₹{Number(event.ticket_price).toFixed(2)}
                          </strong>
                        </div>

                        <button
                          className="book-btn"
                          disabled={event.available_seats < 1}
                          onClick={() => {
                            setBookingEvent(event);
                            setTicketCount(1);
                          }}
                        >
                          {event.available_seats > 0
                            ? "Book Now →"
                            : "Sold Out"}
                        </button>
                      </div>

                      <p className="seats">
                        {event.available_seats} seats available
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="bottom-banner" id="about">
            <div>
              <p className="eyebrow">DON'T MISS OUT</p>
              <h2>Your next great experience is waiting.</h2>
              <p>Explore events and make your moments memorable.</p>
            </div>
            <a href="#events">Find Events →</a>
          </section>
        </main>
      )}

      <footer>
        <a className="brand footer-brand" href="#home">
          <span className="brand-icon">T</span>
          Ticket<span>Ease</span>
        </a>
        <p>© 2026 TicketEase. All rights reserved.</p>
        <p>Made for memorable experiences.</p>
      </footer>

      {showAuth && (
        <AuthModal
          onClose={() => setShowAuth(false)}
          onLogin={handleLogin}
        />
      )}

      {bookingEvent && (
        <div
          className="modal-overlay"
          onClick={() => setBookingEvent(null)}
        >
          <div
            className="booking-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setBookingEvent(null)}
            >
              ×
            </button>

            <p className="eyebrow">RESERVE YOUR SEAT</p>
            <h2>{bookingEvent.title}</h2>
            <p className="booking-location">
              📍 {bookingEvent.location}
            </p>

            <label htmlFor="ticketCount">Number of tickets</label>
            <input
              id="ticketCount"
              type="number"
              min="1"
              max={bookingEvent.available_seats}
              value={ticketCount}
              onChange={(event) =>
                setTicketCount(
                  Math.max(
                    1,
                    Math.min(
                      bookingEvent.available_seats,
                      Number(event.target.value) || 1
                    )
                  )
                )
              }
            />

            <div className="booking-total">
              <span>Total price</span>
              <strong>
                ₹
                {(
                  Number(bookingEvent.ticket_price) *
                  Number(ticketCount)
                ).toFixed(2)}
              </strong>
            </div>

            <button
              className="auth-submit"
              onClick={handleBooking}
              disabled={
                !ticketCount ||
                ticketCount > bookingEvent.available_seats
              }
            >
              Confirm Booking
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;

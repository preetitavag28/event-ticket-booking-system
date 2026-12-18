# 🎟️ TicketEase – Event Ticket Booking System

A full-stack web application that allows users to discover events, book tickets, manage reservations, and cancel bookings through a simple and user-friendly interface.

## 🚀 Overview

TicketEase is designed to make event booking simple and convenient. Users can explore available events, securely register or log in, book tickets, and manage their bookings.

The application uses React for the frontend, FastAPI for the backend, and PostgreSQL for database management.

## ✨ Features

- **User Authentication:** Secure registration and login using JWT authentication.
- **Explore Events:** Browse available events and search by event or location.
- **Ticket Booking:** Select the number of tickets and calculate the total price.
- **My Bookings:** View personal booking history and reservation details.
- **Cancel Bookings:** Cancel reservations and automatically restore available seats.
- **Seat Availability:** Track available seats after bookings and cancellations.
- **REST API:** Backend APIs documented using Swagger UI.

## 🛠️ Tech Stack

| Frontend | Backend | Database |
|---|---|---|
| React.js | Python | PostgreSQL |
| Vite | FastAPI | Neon PostgreSQL |
| JavaScript | SQLAlchemy | |
| CSS | JWT Authentication | |

**Tools:** Git, GitHub, VS Code, Swagger UI.

## 📁 Project Structure

```text
event-ticket-booking-system/
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth.py
│   │   │   ├── bookings.py
│   │   │   └── events.py
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── models/
│   │   ├── config.py
│   │   ├── database.py
│   │   └── main.py
│   ├── tests/
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── AuthModal.jsx
│   │   └── MyBookings.jsx
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/preetitavag28/event-ticket-booking-system.git

cd event-ticket-booking-system
```

### 2. Backend Setup

Open a terminal:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv .venv
```

Activate it on Windows:

```powershell
.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Configure Environment Variables

Create a `.env` file inside the `backend` folder.

Add your own database credentials and secret key:

```env
DATABASE_URL=your_postgresql_database_url
SECRET_KEY=your_secret_key
```

Make sure these variable names match your backend configuration. Never upload your actual `.env` file to GitHub.

### 4. Run the Backend

From the `backend` directory:

```bash
uvicorn app.main:app --reload
```

Backend URL:

http://127.0.0.1:8000

Swagger API Documentation:

http://127.0.0.1:8000/docs

### 5. Frontend Setup

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Frontend URL:

http://localhost:5173

## 🔗 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | User login |
| GET | `/api/events/` | List events |
| GET | `/api/events/{event_id}` | Get event details |
| POST | `/api/bookings/` | Create a booking |
| GET | `/api/bookings/my-bookings` | View user bookings |
| POST | `/api/bookings/{booking_id}/cancel` | Cancel a booking |

## 🧪 Testing

The backend includes automated tests using pytest.

Run tests from the backend directory:

```bash
pytest
```

## 🎯 Future Improvements

- Online payment integration.
- Email booking confirmations.
- Admin dashboard for event management.
- QR-code-based ticket generation.
- Deployment for public access.

## 👩‍💻 Author

**Preeti Adiveppa Tavag**

MCA Graduate | Aspiring Software Developer

- GitHub: [preetitavag28](https://github.com/preetitavag28)

---

⭐ If you find this project interesting, feel free to explore the repository!

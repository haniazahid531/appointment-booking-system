# Appointment Booking System

A complete MERN appointment booking system with **two connected dashboards**:

1. **Customer Dashboard** - customers book appointments and track their turn.
2. **Admin Dashboard** - admin handles all client requests and updates appointment status.

This is built as a portfolio-ready full-stack project for GitHub, LinkedIn, Fiverr, and Upwork.

## Main Idea

The project is not only a simple booking form. It works like a real appointment queue system:

- A customer logs in and books a service.
- The system gives the customer a ticket number.
- The customer can see how many people are ahead.
- The customer can see estimated waiting time.
- The admin receives the appointment request in the admin dashboard.
- The admin can mark the appointment as pending, confirmed, in-progress, completed, or cancelled.
- The customer dashboard updates according to admin actions.

## Customer Features

- Register as a customer
- Login/logout with JWT authentication
- Browse available services
- Search services
- Book an appointment
- Get a ticket number after booking
- View queue position
- View waiting list count
- View estimated time left before turn
- View admin status updates
- Cancel appointment
- Reschedule appointment
- View personal appointment history

## Admin Features

- Login as admin
- View all customer appointment requests
- See customer name, email, phone, service, date, time, and notes
- See ticket number and queue position
- Filter appointments by date
- Filter appointments by status
- Update appointment status:
  - pending
  - confirmed
  - in-progress
  - completed
  - cancelled
- Manage the active queue from the admin dashboard

## Tech Stack

- Frontend: React, Vite, React Router, Axios, CSS
- Backend: Node.js, Express.js
- Database: MongoDB with Mongoose
- Auth: JWT + bcryptjs
- Roles: Customer and Admin

## Folder Structure

```bash
appointment-booking-system/
  client/        # React frontend
  server/        # Express + MongoDB backend
  README.md
  package.json
```

## Setup Instructions

### 1. Clone the project

```bash
git clone https://github.com/your-username/appointment-booking-system.git
cd appointment-booking-system
```

### 2. Install dependencies

```bash
npm run install-all
```

### 3. Configure backend environment

Create a `.env` file inside the `server` folder by copying `server/.env.example`.

```bash
cd server
cp .env.example .env
```

Then update values if needed:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/appointment_booking_system
JWT_SECRET=replace_this_with_a_secure_secret
JWT_EXPIRES_IN=7d
```

### 4. Configure frontend environment

Create a `.env` file inside the `client` folder by copying `client/.env.example`.

```bash
cd ../client
cp .env.example .env
```

Default value:

```env
VITE_API_URL=http://localhost:5000/api
```

### 5. Seed demo data

Make sure MongoDB is running, then run this command from the root folder:

```bash
npm run seed
```

This creates demo services, a demo customer, a second customer, sample appointments, and an admin account.

### 6. Run the project

From the root folder:

```bash
npm run dev
```

Frontend: `http://localhost:5173`  
Backend: `http://localhost:5000`

## Demo Login Accounts

### Customer Login

```txt
Email: customer@example.com
Password: customer123
```

### Admin Login

```txt
Email: admin@example.com
Password: admin12345
```

## API Routes

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Services

- `GET /api/services`

### Customer Appointment Routes

- `POST /api/appointments`
- `GET /api/appointments/my`
- `PATCH /api/appointments/:id/cancel`
- `PATCH /api/appointments/:id/reschedule`

### Admin Appointment Routes

- `GET /api/appointments/admin/all`
- `GET /api/appointments/admin/all?date=YYYY-MM-DD`
- `GET /api/appointments/admin/all?status=pending`
- `PATCH /api/appointments/admin/:id/status`

## Suggested GitHub Description

A MERN appointment booking and queue management system with customer/admin login, ticket numbers, waiting list, estimated wait time, and admin request handling.

## Suggested LinkedIn Post

I built an Appointment Booking System using the MERN stack.

This project has two connected dashboards:

Customer side:
- Register/login
- Browse services
- Book appointments
- Get ticket number
- Track queue position
- See estimated waiting time
- Cancel or reschedule appointments

Admin side:
- View all customer requests
- See client details and notes
- Track active queue
- Filter appointments
- Update status as pending, confirmed, in-progress, completed, or cancelled

Tech used: React, Vite, Node.js, Express.js, MongoDB, Mongoose, JWT, and bcryptjs.

This helped me practice authentication, role-based dashboards, protected routes, CRUD APIs, queue logic, and full-stack frontend/backend integration.

#MERN #ReactJS #NodeJS #MongoDB #WebDevelopment #PortfolioProject

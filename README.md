# Mini Booking Management System

A mini booking management system for a co-working space built with Laravel and React.

## Stack

- Backend: Laravel 12, Sanctum, Resources, Form Requests, Service/Repository pattern
- Frontend: React, Tailwind CSS, React Hook Form, Axios
- Database: MySQL for application runtime
- Testing: SQLite in-memory for isolated automated tests

## Features

- List rooms with pagination
- List room bookings with pagination
- Basic authentication via Laravel Sanctum token
- Create, update, and delete bookings
- Prevent overlapping bookings in the same room
- Validation via Laravel Form Requests
- API response formatting via Laravel Resources
- Booking activity logs for create, update, delete, and validation failures

## Project Structure

### Backend

- `app/Http/Controllers/Api`: REST API controllers
- `app/Http/Requests`: request validation classes
- `app/Http/Resources`: API transformers
- `app/Repositories`: data access layer
- `app/Services`: business logic layer

### Frontend

- `resources/js/pages/booking`: booking-specific pages
- `resources/js/pages/room`: room-specific pages
- `resources/js/components`: shared UI components
- `resources/js/context/AuthContext.jsx`: authentication state
- `resources/js/context/BookingContext.jsx`: booking and room state
- `resources/js/context/FeedbackContext.jsx`: global feedback state

## Setup

### 1. Install dependencies

```bash
composer install
npm install
```

### 2. Configure environment

Update `.env` with your MySQL credentials:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=booking_management
DB_USERNAME=root
DB_PASSWORD=
```

### 3. Run migrations and seeders

```bash
php artisan migrate --seed
```

### 4. Start the app

```bash
php artisan serve
npm run dev
```

## Demo Credentials

- Admin: `admin@example.com` / `password`
- Viewer: `viewer@example.com` / `password`

The viewer account is a non-admin user for checking room availability and reviewing available time slots. Only the admin account can create, update, or delete rooms and bookings.

## API Endpoints

- `POST /api/login`
- `POST /api/logout`
- `GET /api/rooms`
- `GET /api/rooms/{id}/bookings`
- `POST /api/bookings`
- `PUT /api/bookings/{id}`
- `DELETE /api/bookings/{id}`

Protected write endpoints require a Bearer token issued by `POST /api/login` and are guarded by `auth:sanctum`.

## Tests

Automated tests run against SQLite in-memory regardless of the default MySQL application configuration:

```bash
php artisan test
```

## Logging

Booking activity is written to:

```text
storage/logs/booking.log
```

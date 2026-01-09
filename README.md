# Western Orchestral Music Performance Seat Booking System

A comprehensive web-based seat booking system for orchestral performances with user registration, authentication, seat selection, and payment processing.

## demensonsration video

https://github.com/user-attachments/assets/e933335e-44d9-4195-b2bc-171cf39788f1


## Features Implemented

### Basic Features (Completed)
- **User Registration**: Collect user information with password validation (min 8 chars)
- **User Authentication**: Two roles (Admin/User), login with credentials
- **Event Dashboard**: Display events with full details
- **Seat Booking**: SVG-based interactive seat selection with color coding
- **Payment Page**: Payment form with dummy payment acceptance
- **Admin Seat Management**: Create venues and manage seat availability
- **Admin Event Management**: Add and manage events

### Credit Features (Completed)
- **Remember Login**: Option to remember User ID
- **Profile Management**: Update profile info, email, password, and profile image
- **Event Search**: Search/filter events with autocomplete suggestions
- **Multiple Seat Selection**: Book multiple seats simultaneously
- **Transaction History**: View all booking history with details
- **Admin Features**: Manage 2 venues, multiple pricing tiers, search/filter events

### Advanced Features (Completed)
- **Profile Image Upload**: Users can upload profile images
- **Password Hashing**: Bcrypt secure password storage
- **Admin User Management**: View all user accounts

## Technology Stack

- **Frontend**: HTML5, JavaScript (ES6+), Tailwind CSS
- **Backend**: Node.js, Express.js
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Session-based with bcrypt hashing
- **File Upload**: Multer for image uploads

## Project Structure

```
project/
├── public/
│   ├── index.html
│   ├── css/
│   │   └── styles.css
│   └── js/
│       ├── app.js
│       ├── router.js
│       ├── services/
│       │   └── authService.js
│       └── pages/
│           ├── login.js
│           ├── register.js
│           ├── dashboard.js
│           ├── booking.js
│           ├── payment.js
│           ├── history.js
│           ├── profile.js
│           └── admin.js
├── server/
│   ├── index.js
│   ├── config.js
│   ├── middleware/
│   │   └── auth.js
│   └── routes/
│       ├── auth.js
│       ├── events.js
│       ├── bookings.js
│       ├── user.js
│       └── admin.js
├── uploads/
├── build.js
├── package.json
└── README.md
```

## Installation & Setup

### Prerequisites
- Node.js (v18+)
- npm or yarn
- Supabase account with a database

### Steps

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Build Project**
   ```bash
   npm run build
   ```
   This will:
   - Initialize the database schema
   - Create admin account (ID: `admin`, Password: `adminpass`)
   - Create sample venue and events

3. **Start Server**
   ```bash
   npm start
   ```

4. **Access Application**
   - Open browser: `http://localhost:3000`

## Default Admin Account

- **User ID**: `admin`
- **Password**: `adminpass`

## Database Schema

### Users Table
- Stores user accounts with bcrypt password hashing
- Fields: id, user_id, password_hash, nickname, email, gender, birthdate, profile_image, role

### Events Table
- Stores event information
- Fields: id, title, description, event_date, event_time, venue, cover_image

### Venues Table
- Stores venue/hall information
- Fields: id, name, floor_number, svg_map

### Seats Table
- Stores seat information with pricing
- Fields: id, venue_id, seat_number, section, row_number, pricing_tier, base_price, is_active, x_position, y_position

### Bookings Table
- Records user bookings with payment info
- Fields: id, user_id, event_id, total_amount, payment_status, payment_method, payment_details, ticket_code

### Booking_Seats Table
- Junction table linking bookings to seats
- Fields: id, booking_id, seat_id, event_id, price

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/check` - Check authentication status

### Events
- `GET /api/events` - Get all events (with search/filter)
- `GET /api/events/search-suggestions` - Event search autocomplete
- `GET /api/events/:id` - Get specific event details

### Bookings
- `GET /api/bookings/seats/:eventId` - Get seats for event
- `POST /api/bookings/create` - Create booking
- `GET /api/bookings/history` - Get user booking history

### User
- `GET /api/user/profile` - Get user profile
- `PUT /api/user/profile` - Update user profile
- `POST /api/user/profile-image` - Upload profile image

### Admin (requires admin role)
- `POST /api/admin/events` - Create event
- `PUT /api/admin/events/:id` - Update event
- `POST /api/admin/venues` - Create venue
- `GET /api/admin/venues` - Get all venues
- `PUT /api/admin/venues/:id` - Update venue
- `POST /api/admin/seats` - Create seats
- `PUT /api/admin/seats/:id` - Update seat
- `GET /api/admin/seats/:venueId` - Get seats by venue
- `GET /api/admin/bookings` - Get all bookings
- `GET /api/admin/users` - Get all users

## Features Detail

### Seat Booking
- Interactive SVG map display
- Color-coded seats (Green: Available, Blue: Selected, Red: Booked)
- Hover tooltips showing seat info and price
- Multiple seat selection support
- Real-time price calculation

### Payment Processing
- Dummy payment form (accepts any test data)
- Generates unique ticket codes
- Payment status tracking

### Admin Dashboard
- Event management (create, edit)
- Venue and seat management
- Booking transaction view
- User account management

## Security Features

- Bcrypt password hashing
- Session-based authentication with cookies
- Role-based access control (Admin/User)
- Input validation
- SQL injection prevention (via Supabase)

## Notes

- Images uploaded are stored in `/uploads` directory
- Payment processing is simulated (for demo purposes)
- Venue creation requires proper Supabase auth setup (can be done via admin interface)
- All seat prices are configurable by admins

## Future Enhancements

- Payment gateway integration (Stripe, PayPal)
- Email notifications for bookings
- Advanced reporting and analytics
- Seat categorization (VIP, Standard, Economy)
- Capacity management
- Reservation holds

# Quick Start Guide

## Western Orchestral Music Performance Seat Booking System

### Prerequisites
- Node.js v18+ installed
- npm installed (comes with Node.js)

### 3-Step Setup

**Step 1: Install Dependencies**
```bash
npm install
```

**Step 2: Build & Initialize**
```bash
npm run build
```

This creates:
- Admin account (ID: `admin`, Password: `adminpass`)
- Sample venue with 40 seats
- Sample events

**Step 3: Start Server**
```bash
npm start
```

Open browser: **http://localhost:3000**

---

## Testing the System

### Test User Registration
1. Go to http://localhost:3000
2. Click "Register"
3. Fill out form:
   - User ID: `testuser`
   - Password: `TestPass123` (min 8 chars)
   - Email: `test@example.com`
   - Nickname: `Test User`
4. Click Register

### Test Admin Features
1. Login as: `admin` / `adminpass`
2. Click "Admin" in navigation
3. Create events, manage venues, view bookings

### Test Seat Booking
1. Login as regular user
2. Click "Events"
3. Click "Book Seats"
4. Select seats (green = available, blue = selected, red = booked)
5. Go to payment
6. Enter any test card details
7. Complete booking

### View Booking History
1. Click "Bookings" in navigation
2. View all your bookings with details

---

## Key Accounts

| Role | User ID | Password | Purpose |
|------|---------|----------|---------|
| Admin | admin | adminpass | Manage events, venues, users |
| User | (create) | (create) | Book seats, manage profile |

---

## Main Features

✓ **Events**: Search, filter, view details
✓ **Booking**: Interactive SVG seat map, multiple seat selection
✓ **Payment**: Dummy payment form with ticket generation
✓ **Profile**: Upload image, change password, update info
✓ **Admin**: Create events, manage venues, view all bookings
✓ **Search**: Event search with autocomplete

---

## File Structure
```
public/          - Frontend (HTML, CSS, JS)
server/          - Backend (Express, routes)
build.js         - Build script
package.json     - Dependencies
README.md        - Full documentation
DEPLOYMENT.md    - Deployment guide
```

---

## Troubleshooting

**Port 3000 in use?**
```bash
PORT=3001 npm start
```

**Build errors?**
```bash
npm install
npm run build
```

**Database issues?**
Check `.env` file has correct Supabase credentials

---

## Default Admin Credentials
- **User ID**: `admin`
- **Password**: `adminpass`

Use admin account to:
- Create and manage events
- Create and manage venues
- Manage seat availability
- View all bookings
- View all user accounts

---

## Next Steps

1. Create a test user account
2. Create events and venues (as admin)
3. Test booking flow
4. View transaction history
5. Explore admin features

---

**Questions?** See README.md for detailed documentation
**Deployment?** See DEPLOYMENT.md for hosting options

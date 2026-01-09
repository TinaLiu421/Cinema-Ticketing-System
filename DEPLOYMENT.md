# Deployment Guide

## Western Orchestral Music Performance Seat Booking System

### Environment Setup

1. **Node.js Version**: Requires Node.js v18 or higher
2. **Package Manager**: npm (comes with Node.js)

### Installation Steps

#### Step 1: Install Dependencies
```bash
npm install
```

#### Step 2: Build Project
```bash
npm run build
```

This will:
- Copy all frontend files to the `dist` directory
- Initialize the Supabase database with:
  - Default admin account (ID: `admin`, Password: `adminpass`)
  - Sample venue with 40 seats (4 sections × 10 seats)
  - Two sample events

#### Step 3: Start the Server
```bash
npm start
```

The server will run on `http://localhost:3000`

### Database Configuration

The `.env` file contains:
```
VITE_SUPABASE_URL=<your-supabase-url>
VITE_SUPABASE_ANON_KEY=<your-supabase-key>
```

These are automatically configured and connected to the Supabase instance.

### Default Credentials

**Admin Account:**
- User ID: `admin`
- Password: `adminpass`
- Role: Administrator

Use this account to:
- Create and manage events
- Create and manage venues
- Manage seat availability and pricing
- View all bookings and user accounts

### First Time Setup

1. After running `npm start`, open `http://localhost:3000` in your browser
2. Login with admin credentials
3. Create venues and configure seats (the default venue is system-created)
4. Create events
5. Create a test user account to test booking flow

### Features Checklist

#### Basic Features
- [x] User registration with validation
- [x] User authentication (admin/user roles)
- [x] Event dashboard display
- [x] SVG-based seat booking
- [x] Payment page with dummy processing
- [x] Admin seat management
- [x] Admin event management

#### Credit Features
- [x] Remember login functionality
- [x] User profile management with image upload
- [x] Event search with autocomplete
- [x] Multiple seat selection
- [x] Transaction history
- [x] Multiple pricing tiers

#### Advanced Features
- [x] Profile image upload
- [x] Bcrypt password hashing
- [x] Admin user management

### Directory Structure

```
project/
├── public/              # Frontend files
│   ├── index.html      # Main HTML
│   ├── css/            # Tailwind CSS
│   └── js/             # Client-side JavaScript
├── server/             # Backend files
│   ├── index.js        # Express server
│   ├── config.js       # Database config
│   ├── middleware/     # Authentication middleware
│   └── routes/         # API routes
├── uploads/            # User uploads (images)
├── dist/               # Built files (created after npm run build)
├── build.js            # Build script
└── package.json        # Dependencies
```

### API Endpoints Summary

**Authentication:**
- POST `/api/auth/register`
- POST `/api/auth/login`
- POST `/api/auth/logout`
- GET `/api/auth/check`

**Events:**
- GET `/api/events`
- GET `/api/events/search-suggestions`
- GET `/api/events/:id`

**Bookings:**
- GET `/api/bookings/seats/:eventId`
- POST `/api/bookings/create`
- GET `/api/bookings/history`

**User:**
- GET `/api/user/profile`
- PUT `/api/user/profile`
- POST `/api/user/profile-image`

**Admin:**
- POST `/api/admin/events`
- PUT `/api/admin/events/:id`
- POST `/api/admin/venues`
- GET `/api/admin/venues`
- PUT `/api/admin/venues/:id`
- POST `/api/admin/seats`
- PUT `/api/admin/seats/:id`
- GET `/api/admin/seats/:venueId`
- GET `/api/admin/bookings`
- GET `/api/admin/users`

### Troubleshooting

#### Issue: "Cannot find module" errors
**Solution:** Run `npm install` to ensure all dependencies are installed

#### Issue: Database connection errors
**Solution:** Verify `.env` file contains correct Supabase credentials

#### Issue: Port 3000 already in use
**Solution:** Change port by setting environment variable:
```bash
PORT=3001 npm start
```

#### Issue: Images not uploading
**Solution:** Ensure the `uploads/` directory exists and is writable

### Performance Considerations

- Images are stored locally in `/uploads` directory
- Consider implementing cloud storage (S3, Cloudinary) for production
- Add caching headers for static assets
- Consider database indexing for large datasets
- Implement rate limiting for API endpoints

### Security Notes

- Passwords are hashed using bcrypt (rounds: 10)
- Session cookies are used for authentication
- CORS headers are not restrictive (can be tightened)
- Input validation is performed on server-side
- Row-level security is implemented in Supabase

### Hosting Options

#### Local/Development
```bash
npm start
```

#### Production (Vercel/Heroku)
1. Push code to GitHub
2. Connect repository to hosting platform
3. Set environment variables
4. Deploy

#### Docker Deployment
Create a `Dockerfile`:
```dockerfile
FROM node:18
WORKDIR /app
COPY . .
RUN npm install
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

### Maintenance

- Regularly check disk space for uploaded images
- Monitor database growth
- Clear old sessions periodically
- Backup Supabase database regularly
- Update dependencies: `npm update`

### Support

For issues or questions:
1. Check the README.md for feature details
2. Review API endpoint documentation
3. Check browser console for client-side errors
4. Check server logs for backend errors

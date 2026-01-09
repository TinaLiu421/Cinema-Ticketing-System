import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { createEvent, updateEvent } from '../database/eventsDb.js';
import { getAllVenues, createVenue, createSeatsInBatch, getSeatsByVenue, getAllBookings } from '../database/bookingsDb.js';
import { getAllUsers } from '../database/userDb.js';
import { authenticateAdmin } from '../middleware/auth.js';
import client from '../dbclient.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../../uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'event-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error('Only image files are allowed'));
  }
});

router.post('/events', authenticateAdmin, upload.single('coverImage'), async (req, res) => {
  try {
    const { title, description, eventDate, eventTime, venue } = req.body;

    if (!title || !eventDate || !eventTime || !venue) {
      return res.status(400).json({ error: 'All required fields must be filled' });
    }

    const coverImage = req.file ? `/uploads/${req.file.filename}` : null;

    const event = await createEvent({
      title,
      description,
      event_date: eventDate,
      event_time: eventTime,
      venue,
      cover_image: coverImage
    });

    res.json({ success: true, event });
  } catch (error) {
    console.error('Create event error:', error);
    res.status(500).json({ error: 'Failed to create event' });
  }
});

router.put('/events/:id', authenticateAdmin, upload.single('coverImage'), async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, eventDate, eventTime, venue } = req.body;

    const updates = { title, description, event_date: eventDate, event_time: eventTime, venue };

    if (req.file) {
      updates.cover_image = `/uploads/${req.file.filename}`;
    }

    await updateEvent(id, updates);

    res.json({ success: true });
  } catch (error) {
    console.error('Update event error:', error);
    res.status(500).json({ error: 'Failed to update event' });
  }
});

router.post('/venues', authenticateAdmin, async (req, res) => {
  try {
    const { name, floorNumber, svgMap } = req.body;

    if (!name || !floorNumber) {
      return res.status(400).json({ error: 'Venue name and floor number required' });
    }

    const venue = await createVenue({
      name,
      floor_number: floorNumber,
      svg_map: svgMap
    });

    res.json({ success: true, venue });
  } catch (error) {
    console.error('Create venue error:', error);
    res.status(500).json({ error: 'Failed to create venue' });
  }
});

router.get('/venues', authenticateAdmin, async (req, res) => {
  try {
    const venues = await getAllVenues();
    res.json({ venues });
  } catch (error) {
    console.error('Fetch venues error:', error);
    res.status(500).json({ error: 'Failed to fetch venues' });
  }
});

router.put('/venues/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { svgMap } = req.body;

    const { ObjectId } = await import('mongodb');
    const venues = client.db('orchestral_booking').collection('venues');
    
    await venues.updateOne(
      { _id: new ObjectId(id) },
      { $set: { svg_map: svgMap, updated_at: new Date() } }
    );

    res.json({ success: true });
  } catch (error) {
    console.error('Update venue error:', error);
    res.status(500).json({ error: 'Failed to update venue' });
  }
});

router.post('/seats', authenticateAdmin, async (req, res) => {
  try {
    const { seats } = req.body;

    if (!seats || seats.length === 0) {
      return res.status(400).json({ error: 'Seats data required' });
    }

    const count = await createSeatsInBatch(seats);

    res.json({ success: true, count });
  } catch (error) {
    console.error('Create seats error:', error);
    res.status(500).json({ error: 'Failed to create seats' });
  }
});

router.put('/seats/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive, basePrice, pricingTier } = req.body;

    const updates = {};
    if (isActive !== undefined) updates.is_active = isActive;
    if (basePrice !== undefined) updates.base_price = basePrice;
    if (pricingTier !== undefined) updates.pricing_tier = pricingTier;
    updates.updated_at = new Date();

    const { ObjectId } = await import('mongodb');
    const seats = client.db('orchestral_booking').collection('seats');
    
    await seats.updateOne(
      { _id: new ObjectId(id) },
      { $set: updates }
    );

    res.json({ success: true });
  } catch (error) {
    console.error('Update seat error:', error);
    res.status(500).json({ error: 'Failed to update seat' });
  }
});

router.get('/seats/:venueId', authenticateAdmin, async (req, res) => {
  try {
    const { venueId } = req.params;
    const seats = await getSeatsByVenue(venueId);
    res.json({ seats });
  } catch (error) {
    console.error('Fetch seats error:', error);
    res.status(500).json({ error: 'Failed to fetch seats' });
  }
});

router.get('/bookings', authenticateAdmin, async (req, res) => {
  try {
    const bookings = await getAllBookings();
    res.json({ bookings });
  } catch (error) {
    console.error('Fetch bookings error:', error);
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
});

router.get('/users', authenticateAdmin, async (req, res) => {
  try {
    const users = await getAllUsers();
    res.json({ users });
  } catch (error) {
    console.error('Fetch users error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

export default router;

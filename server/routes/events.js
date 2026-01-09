import express from 'express';
import { getAllEvents, getEventById, getSearchSuggestions } from '../database/eventsDb.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { search, date, venue } = req.query;

    const filters = {};
    if (search) filters.search = search;
    if (date) filters.date = date;
    if (venue) filters.venue = venue;

    const events = await getAllEvents(filters);

    res.json({ events });
  } catch (error) {
    console.error('Fetch events error:', error);
    res.status(500).json({ error: 'Failed to fetch events' });
  }
});

router.get('/search-suggestions', async (req, res) => {
  try {
    const { query } = req.query;

    if (!query || query.length < 2) {
      return res.json({ suggestions: [] });
    }

    const suggestions = await getSearchSuggestions(query);
    const titles = [...new Set(suggestions.map(e => e.title))];
    
    res.json({ suggestions: titles });
  } catch (error) {
    console.error('Search suggestions error:', error);
    res.status(500).json({ error: 'Failed to fetch suggestions' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { ObjectId } = await import('mongodb');

    // 验证 ID 格式
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid event ID format' });
    }

    const event = await getEventById(id);

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // 获取已预订的座位ID
    const client = (await import('../dbclient.js')).default;
    const bookings = client.db('orchestral_booking').collection('bookings');
    
    const bookedSeatsData = await bookings.aggregate([
      { $match: { event_id: new ObjectId(id), payment_status: 'completed' } },
      { $unwind: '$seats' },
      { $group: { _id: null, seat_ids: { $push: '$seats.seat_id' } } }
    ]).toArray();

    const bookedSeatIds = bookedSeatsData.length > 0 
      ? bookedSeatsData[0].seat_ids.map(id => id.toString()) 
      : [];

    res.json({ event, bookedSeatIds });
  } catch (error) {
    console.error('Fetch event error:', error);
    res.status(500).json({ error: 'Failed to fetch event' });
  }
});

export default router;

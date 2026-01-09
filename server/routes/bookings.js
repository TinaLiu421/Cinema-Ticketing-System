import express from 'express';
import { getSeatsForEvent, createBooking, getUserBookings } from '../database/bookingsDb.js';
import { getEventById } from '../database/eventsDb.js';
import { authenticate } from '../middleware/auth.js';
import client from '../dbclient.js';

const router = express.Router();

router.get('/seats/:eventId', async (req, res) => {
  try {
    const { eventId } = req.params;
    const { ObjectId } = await import('mongodb');

    // 验证 eventId 格式
    if (!ObjectId.isValid(eventId)) {
      return res.status(400).json({ error: 'Invalid event ID' });
    }

    const event = await getEventById(eventId);

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // 获取场馆信息
    const venues = client.db('orchestral_booking').collection('venues');
    const venue = await venues.findOne({ name: event.venue });

    if (!venue) {
      return res.status(404).json({ error: 'Venue not found' });
    }

    // 获取座位信息
    const seats = await getSeatsForEvent(eventId);

    // 获取预订信息（包含用户昵称）
    const bookings = client.db('orchestral_booking').collection('bookings');
    const users = client.db('orchestral_booking').collection('users');

    const bookedSeatsData = await bookings.aggregate([
      { $match: { event_id: new ObjectId(eventId), payment_status: 'completed' } },
      { $unwind: '$seats' },
      {
        $lookup: {
          from: 'users',
          localField: 'user_id',
          foreignField: 'user_id',
          as: 'user'
        }
      },
      { $unwind: { path: '$user', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          seat_id: '$seats.seat_id',
          bookedBy: '$user.nickname'
        }
      }
    ]).toArray();

    const bookedSeats = {};
    bookedSeatsData.forEach(item => {
      bookedSeats[item.seat_id.toString()] = {
        bookedBy: item.bookedBy || 'Unknown'
      };
    });

    res.json({ venue, seats, bookedSeats });
  } catch (error) {
    console.error('Fetch seats error:', error);
    res.status(500).json({ error: 'Failed to fetch seats' });
  }
});

router.post('/create', authenticate, async (req, res) => {
  try {
    const { eventId, seatIds, paymentMethod, paymentDetails } = req.body;
    const { ObjectId } = await import('mongodb');

    console.log('Received booking request:', { eventId, seatIds, paymentMethod });

    if (!eventId || !seatIds || seatIds.length === 0) {
      return res.status(400).json({ error: 'Event and seats required' });
    }

    // 验证 eventId 格式
    if (!ObjectId.isValid(eventId)) {
      return res.status(400).json({ error: 'Invalid event ID' });
    }

    // 检查座位是否已被预订
    const bookingsCol = client.db('orchestral_booking').collection('bookings');
    const seatsCol = client.db('orchestral_booking').collection('seats');

    const bookedSeatsData = await bookingsCol.aggregate([
      { $match: { event_id: new ObjectId(eventId), payment_status: 'completed' } },
      { $unwind: '$seats' },
      { $group: { _id: null, seat_ids: { $push: '$seats.seat_id' } } }
    ]).toArray();

    const bookedSeatIds = bookedSeatsData.length > 0 
      ? bookedSeatsData[0].seat_ids.map(id => id.toString()) 
      : [];

    const hasConflict = seatIds.some(id => bookedSeatIds.includes(id));
    if (hasConflict) {
      return res.status(400).json({ error: 'One or more seats already booked' });
    }

    // 获取座位信息和价格
    console.log('Looking for seats with IDs:', seatIds);
    
    const seatObjectIds = seatIds.map(id => {
      if (ObjectId.isValid(id)) {
        return new ObjectId(id);
      } else {
        console.error('Invalid seat ID:', id);
        return null;
      }
    }).filter(id => id !== null);
    
    console.log('Valid seat ObjectIds:', seatObjectIds);
    
    const seatsData = await seatsCol.find({ _id: { $in: seatObjectIds } }).toArray();
    
    console.log('Found seats from database:', seatsData.length);
    console.log('Seats data:', seatsData);

    const seatsForBooking = seatsData.map(seat => ({
      seat_id: seat._id.toString(),
      seat_number: seat.seat_number,
      price: seat.base_price
    }));

    console.log('Preparing to create booking...');
    console.log('User ID from cookies:', req.cookies.userId);
    console.log('req.userIdStr:', req.userIdStr);
    console.log('req.userId:', req.userId);
    console.log('Event ID:', eventId);
    console.log('Seats for booking:', seatsForBooking);

    // 创建预订
    const booking = await createBooking({
      user_id: req.cookies.userId || req.userIdStr || req.userId,
      event_id: eventId,
      seats: seatsForBooking,
      payment_method: paymentMethod,
      payment_details: paymentDetails
    });

    res.json({ success: true, booking, ticketCode: booking.ticket_code });
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({ error: 'Failed to create booking' });
  }
});

router.get('/history', authenticate, async (req, res) => {
  try {
    const userId = req.cookies.userId || req.userIdStr || req.userId;
    const bookings = await getUserBookings(userId);
    res.json({ bookings });
  } catch (error) {
    console.error('Fetch history error:', error);
    res.status(500).json({ error: 'Failed to fetch booking history' });
  }
});

export default router;

import client from '../dbclient.js';

const bookings = client.db('orchestral_booking').collection('bookings');
const seats = client.db('orchestral_booking').collection('seats');
const venues = client.db('orchestral_booking').collection('venues');

// 获取活动的座位信息
async function getSeatsForEvent(eventId) {
  try {
    const { ObjectId } = await import('mongodb');
    
    // 验证 ObjectId 格式
    if (!ObjectId.isValid(eventId)) {
      console.log(`无效的活动ID格式: ${eventId}`);
      return [];
    }
    
    // 获取该活动已预订的座位
    const bookedSeats = await bookings.aggregate([
      { $match: { event_id: new ObjectId(eventId), payment_status: 'completed' } },
      { $unwind: '$seats' },
      { $group: { _id: null, seat_ids: { $push: '$seats.seat_id' } } }
    ]).toArray();

    const bookedSeatIds = bookedSeats.length > 0 ? bookedSeats[0].seat_ids : [];

    // 获取所有座位
    const allSeats = await seats.find({ is_active: true }).toArray();

    // 标记已预订的座位
    const seatsWithStatus = allSeats.map(seat => ({
      ...seat,
      is_booked: bookedSeatIds.some(id => id.equals(seat._id))
    }));

    return seatsWithStatus;
  } catch (err) {
    console.error('查询座位失败！');
    console.error('详细错误:', err);
    return [];
  }
}

// 创建预订
async function createBooking(bookingData) {
  try {
    const { ObjectId } = await import('mongodb');
    const { user_id, event_id, seats: selectedSeats, payment_method, payment_details } = bookingData;

    console.log('Creating booking with data:', JSON.stringify(bookingData, null, 2));
    console.log('user_id:', user_id);
    console.log('event_id:', event_id);
    console.log('seats:', selectedSeats);
    console.log('seats length:', selectedSeats?.length);

    if (!user_id || !event_id || !selectedSeats || selectedSeats.length === 0) {
      console.error('Missing required fields:', { user_id, event_id, seats: selectedSeats });
      throw new Error('缺少必填字段');
    }

    // 计算总价
    const seatIds = selectedSeats.map(s => new ObjectId(s.seat_id));
    const seatDocs = await seats.find({ _id: { $in: seatIds } }).toArray();
    
    const total_amount = seatDocs.reduce((sum, seat) => sum + (seat.base_price || 0), 0);

    // 生成票务代码
    const ticket_code = `TKT-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    const newBooking = {
      user_id,
      event_id: new ObjectId(event_id),
      seats: selectedSeats.map(s => ({
        seat_id: new ObjectId(s.seat_id),
        seat_number: s.seat_number,
        price: s.price
      })),
      total_amount,
      payment_status: 'completed',
      payment_method: payment_method || 'credit_card',
      payment_details: payment_details || {},
      ticket_code,
      created_at: new Date(),
      updated_at: new Date()
    };

    const result = await bookings.insertOne(newBooking);
    console.log(`创建预订成功: ${ticket_code}`);
    
    return { id: result.insertedId, ...newBooking };
  } catch (err) {
    console.error('创建预订失败！');
    console.error('详细错误:', err);
    throw err;
  }
}

// 获取用户的预订历史
async function getUserBookings(userId) {
  try {
    const { ObjectId } = await import('mongodb');
    
    const userBookings = await bookings.aggregate([
      { $match: { user_id: userId } },
      {
        $lookup: {
          from: 'events',
          localField: 'event_id',
          foreignField: '_id',
          as: 'events'
        }
      },
      { $unwind: { path: '$events', preserveNullAndEmptyArrays: true } },
      { $unwind: { path: '$seats', preserveNullAndEmptyArrays: false } },
      {
        $lookup: {
          from: 'seats',
          localField: 'seats.seat_id',
          foreignField: '_id',
          as: 'seat_detail'
        }
      },
      { $unwind: { path: '$seat_detail', preserveNullAndEmptyArrays: true } },
      {
        $group: {
          _id: '$_id',
          user_id: { $first: '$user_id' },
          event_id: { $first: '$event_id' },
          events: { $first: '$events' },
          total_amount: { $first: '$total_amount' },
          payment_status: { $first: '$payment_status' },
          payment_method: { $first: '$payment_method' },
          ticket_code: { $first: '$ticket_code' },
          created_at: { $first: '$created_at' },
          booking_seats: {
            $push: {
              seat_id: '$seats.seat_id',
              seat_number: '$seats.seat_number',
              price: '$seats.price',
              seats: '$seat_detail'
            }
          }
        }
      },
      { $sort: { created_at: -1 } }
    ]).toArray();

    return userBookings;
  } catch (err) {
    console.error('查询预订历史失败！');
    console.error('详细错误:', err);
    return [];
  }
}

// 获取所有预订（管理员功能）
async function getAllBookings() {
  try {
    const allBookings = await bookings.aggregate([
      {
        $lookup: {
          from: 'events',
          localField: 'event_id',
          foreignField: '_id',
          as: 'event'
        }
      },
      { $unwind: { path: '$event', preserveNullAndEmptyArrays: true } },
      { $sort: { created_at: -1 } }
    ]).toArray();

    return allBookings;
  } catch (err) {
    console.error('查询所有预订失败！');
    console.error('详细错误:', err);
    return [];
  }
}

// 获取所有场馆
async function getAllVenues() {
  try {
    const venueList = await venues.find({}).toArray();
    return venueList;
  } catch (err) {
    console.error('查询场馆列表失败！');
    console.error('详细错误:', err);
    return [];
  }
}

// 根据场馆ID获取座位
async function getSeatsByVenue(venueId) {
  try {
    const { ObjectId } = await import('mongodb');
    const seatList = await seats.find({ venue_id: new ObjectId(venueId) }).toArray();
    return seatList;
  } catch (err) {
    console.error('查询座位失败！');
    console.error('详细错误:', err);
    return [];
  }
}

// 创建场馆
async function createVenue(venueData) {
  try {
    const { name, floor_number, svg_map } = venueData;

    if (!name) {
      throw new Error('场馆名称不能为空');
    }

    const newVenue = {
      name,
      floor_number: floor_number || 1,
      svg_map: svg_map || null,
      created_at: new Date(),
      updated_at: new Date()
    };

    const result = await venues.insertOne(newVenue);
    console.log(`创建场馆成功: ${name}`);
    
    return { id: result.insertedId, ...newVenue };
  } catch (err) {
    console.error('创建场馆失败！');
    console.error('详细错误:', err);
    throw err;
  }
}

// 创建座位
async function createSeat(seatData) {
  try {
    const { ObjectId } = await import('mongodb');
    const { 
      venue_id, 
      seat_number, 
      section, 
      row_number, 
      pricing_tier, 
      base_price,
      x_position,
      y_position 
    } = seatData;

    if (!venue_id || !seat_number) {
      throw new Error('缺少必填字段');
    }

    const newSeat = {
      venue_id: new ObjectId(venue_id),
      seat_number,
      section: section || 'A',
      row_number: row_number || 1,
      pricing_tier: pricing_tier || 'standard',
      base_price: base_price || 100,
      is_active: true,
      x_position: x_position || 0,
      y_position: y_position || 0,
      created_at: new Date(),
      updated_at: new Date()
    };

    const result = await seats.insertOne(newSeat);
    console.log(`创建座位成功: ${seat_number}`);
    
    return { id: result.insertedId, ...newSeat };
  } catch (err) {
    console.error('创建座位失败！');
    console.error('详细错误:', err);
    throw err;
  }
}

// 批量创建座位
async function createSeatsInBatch(seatsData) {
  try {
    const { ObjectId } = await import('mongodb');
    
    const seatsToInsert = seatsData.map(seat => ({
      venue_id: new ObjectId(seat.venue_id),
      seat_number: seat.seat_number,
      section: seat.section || 'A',
      row_number: seat.row_number || 1,
      pricing_tier: seat.pricing_tier || 'standard',
      base_price: seat.base_price || 100,
      is_active: true,
      x_position: seat.x_position || 0,
      y_position: seat.y_position || 0,
      created_at: new Date(),
      updated_at: new Date()
    }));

    const result = await seats.insertMany(seatsToInsert);
    console.log(`批量创建座位成功: ${result.insertedCount} 个座位`);
    
    return result.insertedCount;
  } catch (err) {
    console.error('批量创建座位失败！');
    console.error('详细错误:', err);
    throw err;
  }
}

export { 
  getSeatsForEvent, 
  createBooking, 
  getUserBookings, 
  getAllBookings,
  getAllVenues,
  getSeatsByVenue,
  createVenue,
  createSeat,
  createSeatsInBatch
};

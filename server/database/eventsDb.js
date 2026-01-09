import client from '../dbclient.js';

const events = client.db('orchestral_booking').collection('events');

// 获取所有活动
async function getAllEvents(filters = {}) {
  try {
    const query = {};
    
    // 搜索功能
    if (filters.search) {
      query.$or = [
        { title: { $regex: filters.search, $options: 'i' } },
        { description: { $regex: filters.search, $options: 'i' } },
        { venue: { $regex: filters.search, $options: 'i' } }
      ];
    }

    // 日期筛选
    if (filters.date) {
      query.event_date = filters.date;
    }

    const eventList = await events.find(query).sort({ event_date: 1, event_time: 1 }).toArray();
    return eventList;
  } catch (err) {
    console.error('查询活动列表失败！');
    console.error('详细错误:', err);
    return [];
  }
}

// 根据ID获取活动
async function getEventById(eventId) {
  try {
    const { ObjectId } = await import('mongodb');
    
    // 验证 ObjectId 格式
    if (!ObjectId.isValid(eventId)) {
      console.log(`无效的活动ID格式: ${eventId}`);
      return null;
    }
    
    const event = await events.findOne({ _id: new ObjectId(eventId) });
    return event;
  } catch (err) {
    console.error('查询活动失败！');
    console.error('详细错误:', err);
    return null;
  }
}

// 创建活动
async function createEvent(eventData) {
  try {
    const { title, description, event_date, event_time, venue, cover_image } = eventData;

    if (!title || !event_date || !event_time || !venue) {
      throw new Error('缺少必填字段');
    }

    const newEvent = {
      title,
      description: description || '',
      event_date,
      event_time,
      venue,
      cover_image: cover_image || null,
      created_at: new Date(),
      updated_at: new Date()
    };

    const result = await events.insertOne(newEvent);
    console.log(`创建活动成功: ${title}`);
    
    return { id: result.insertedId, ...newEvent };
  } catch (err) {
    console.error('创建活动失败！');
    console.error('详细错误:', err);
    throw err;
  }
}

// 更新活动
async function updateEvent(eventId, updateData) {
  try {
    const { ObjectId } = await import('mongodb');
    const updateFields = { ...updateData, updated_at: new Date() };

    const result = await events.updateOne(
      { _id: new ObjectId(eventId) },
      { $set: updateFields }
    );

    if (result.matchedCount === 0) {
      throw new Error('活动不存在');
    }

    console.log(`更新活动成功: ${eventId}`);
    return true;
  } catch (err) {
    console.error('更新活动失败！');
    console.error('详细错误:', err);
    throw err;
  }
}

// 删除活动
async function deleteEvent(eventId) {
  try {
    const { ObjectId } = await import('mongodb');
    const result = await events.deleteOne({ _id: new ObjectId(eventId) });

    if (result.deletedCount === 0) {
      throw new Error('活动不存在');
    }

    console.log(`删除活动成功: ${eventId}`);
    return true;
  } catch (err) {
    console.error('删除活动失败！');
    console.error('详细错误:', err);
    throw err;
  }
}

// 获取搜索建议
async function getSearchSuggestions(query) {
  try {
    if (!query || query.length < 2) {
      return [];
    }

    const suggestions = await events.find({
      $or: [
        { title: { $regex: query, $options: 'i' } },
        { venue: { $regex: query, $options: 'i' } }
      ]
    })
    .limit(5)
    .project({ title: 1, venue: 1 })
    .toArray();

    return suggestions;
  } catch (err) {
    console.error('获取搜索建议失败！');
    console.error('详细错误:', err);
    return [];
  }
}

export { 
  getAllEvents, 
  getEventById, 
  createEvent, 
  updateEvent, 
  deleteEvent,
  getSearchSuggestions 
};

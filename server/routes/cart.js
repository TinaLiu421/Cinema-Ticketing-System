import express from 'express';
import client from '../dbclient.js';

const router = express.Router();

// 添加到购物车
router.post('/add', async (req, res) => {
    try {
        const userId = req.cookies.userId;
        if (!userId) {
            return res.status(401).json({ error: 'Please login first' });
        }

        const { eventId, seats, totalPrice } = req.body;

        const db = client.db('orchestral_booking');
        const cartCollection = db.collection('cart');

        // 检查购物车中是否已有该活动的座位
        const existingItem = await cartCollection.findOne({
            user_id: userId,
            event_id: eventId  // 保存为字符串，不转换为数字
        });

        if (existingItem) {
            // 检查是否有重复的座位
            const existingSeatKeys = new Set(
                existingItem.seats.map(s => `${s.row}-${s.seat}`)
            );
            
            const newSeats = seats.filter(s => 
                !existingSeatKeys.has(`${s.row}-${s.seat}`)
            );
            
            if (newSeats.length === 0) {
                return res.status(400).json({ error: 'These seats are already in your cart' });
            }
            
            // 更新现有项目（只添加新座位）
            const newTotalPrice = newSeats.reduce((sum, seat) => sum + seat.price, 0);
            
            await cartCollection.updateOne(
                { _id: existingItem._id },
                {
                    $set: {
                        seats: [...existingItem.seats, ...newSeats],
                        total_price: existingItem.total_price + newTotalPrice,
                        updated_at: new Date()
                    }
                }
            );
        } else {
            // 创建新项目
            await cartCollection.insertOne({
                user_id: userId,
                event_id: eventId,  // 保存为字符串
                seats: seats,
                total_price: totalPrice,
                created_at: new Date(),
                updated_at: new Date()
            });
        }

        res.json({ success: true });
    } catch (error) {
        console.error('Add to cart error:', error);
        res.status(500).json({ error: 'Failed to add to cart' });
    }
});

// 获取购物车列表
router.get('/', async (req, res) => {
    try {
        const userId = req.cookies.userId;
        if (!userId) {
            return res.status(401).json({ error: 'Please login first' });
        }
        const db = client.db('orchestral_booking');
        const cartCollection = db.collection('cart');
        const eventsCollection = db.collection('events');
        const { ObjectId } = await import('mongodb');

        const cartItems = await cartCollection.find({ user_id: userId }).toArray();

        // 关联活动信息
        const itemsWithEvents = await Promise.all(
            cartItems.map(async (item) => {
                let event = null;
                
                try {
                    // event_id 应该是 ObjectId 字符串
                    if (ObjectId.isValid(item.event_id)) {
                        event = await eventsCollection.findOne({ _id: new ObjectId(item.event_id) });
                    }
                } catch (error) {
                    console.error('Error finding event:', error);
                }
                
                return {
                    ...item,
                    event: event
                };
            })
        );

        res.json({ items: itemsWithEvents });
    } catch (error) {
        console.error('Get cart error:', error);
        res.status(500).json({ error: 'Failed to get cart' });
    }
});

// 删除购物车项目
router.delete('/:itemId', async (req, res) => {
    try {
        const userId = req.cookies.userId;
        if (!userId) {
            return res.status(401).json({ error: 'Please login first' });
        }

        const { itemId } = req.params;
        const db = client.db('orchestral_booking');
        const cartCollection = db.collection('cart');
        const { ObjectId } = await import('mongodb');

        await cartCollection.deleteOne({
            _id: new ObjectId(itemId),
            user_id: userId
        });

        res.json({ success: true });
    } catch (error) {
        console.error('Delete cart item error:', error);
        res.status(500).json({ error: 'Failed to delete item' });
    }
});

// 更新购物车座位
router.put('/:itemId', async (req, res) => {
    try {
        const userId = req.cookies.userId;
        if (!userId) {
            return res.status(401).json({ error: 'Please login first' });
        }

        const { itemId } = req.params;
        const { seats, totalPrice } = req.body;
        const db = client.db('orchestral_booking');
        const cartCollection = db.collection('cart');
        const { ObjectId } = await import('mongodb');

        await cartCollection.updateOne(
            { _id: new ObjectId(itemId), user_id: userId },
            {
                $set: {
                    seats: seats,
                    total_price: totalPrice,
                    updated_at: new Date()
                }
            }
        );

        res.json({ success: true });
    } catch (error) {
        console.error('Update cart error:', error);
        res.status(500).json({ error: 'Failed to update cart' });
    }
});

// 清空购物车
router.delete('/', async (req, res) => {
    try {
        const userId = req.cookies.userId;
        if (!userId) {
            return res.status(401).json({ error: 'Please login first' });
        }
        const db = client.db('orchestral_booking');
        const cartCollection = db.collection('cart');

        await cartCollection.deleteMany({ user_id: userId });

        res.json({ success: true });
    } catch (error) {
        console.error('Clear cart error:', error);
        res.status(500).json({ error: 'Failed to clear cart' });
    }
});

// 获取购物车数量
router.get('/count', async (req, res) => {
    try {
        const userId = req.cookies.userId;
        if (!userId) {
            return res.json({ count: 0 });
        }
        const db = client.db('orchestral_booking');
        const cartCollection = db.collection('cart');

        const count = await cartCollection.countDocuments({ user_id: userId });

        res.json({ count });
    } catch (error) {
        console.error('Get cart count error:', error);
        res.status(500).json({ error: 'Failed to get cart count' });
    }
});

export default router;

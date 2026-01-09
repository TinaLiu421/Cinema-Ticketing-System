import express from 'express';
import QRCode from 'qrcode';
import client from '../dbclient.js';

const router = express.Router();

// 获取电子票
router.get('/ticket/:ticketCode', async (req, res) => {
    try {
        const { ticketCode } = req.params;
        const userId = req.cookies.userId;

        if (!userId) {
            return res.status(401).json({ error: 'Please login first' });
        }

        const db = client.db('orchestral_booking');
        const bookingsCollection = db.collection('bookings');
        const eventsCollection = db.collection('events');
        const { ObjectId } = await import('mongodb');

        // 查找订单并验证所有权
        const booking = await bookingsCollection.findOne({
            ticket_code: ticketCode,
            user_id: userId
        });

        if (!booking) {
            return res.status(404).json({ error: 'Ticket not found or access denied' });
        }

        // 获取活动信息
        const event = await eventsCollection.findOne({ _id: new ObjectId(booking.event_id) });

        if (!event) {
            return res.status(404).json({ error: 'Event not found' });
        }

        // 生成二维码（包含票务代码和基本信息）
        const qrData = JSON.stringify({
            ticketCode: booking.ticket_code,
            eventId: booking.event_id.toString(),
            userId: booking.user_id,
            seats: booking.seats.length,
            validatedAt: null
        });

        const qrCodeDataUrl = await QRCode.toDataURL(qrData, {
            width: 400,
            margin: 2,
            color: {
                dark: '#f59e0b',  // 琥珀色
                light: '#ffffff'
            }
        });

        // 返回票务信息和二维码
        res.json({
            booking: {
                ...booking,
                event: event
            },
            qrCode: qrCodeDataUrl
        });

    } catch (error) {
        console.error('Get ticket error:', error);
        res.status(500).json({ error: 'Failed to load ticket' });
    }
});

// 验证电子票（扫码入场用）
router.post('/ticket/validate', async (req, res) => {
    try {
        const { ticketCode } = req.body;

        const db = client.db('orchestral_booking');
        const bookingsCollection = db.collection('bookings');

        const booking = await bookingsCollection.findOne({
            ticket_code: ticketCode
        });

        if (!booking) {
            return res.status(404).json({ 
                valid: false, 
                error: 'Ticket not found' 
            });
        }

        if (booking.payment_status !== 'completed') {
            return res.status(400).json({ 
                valid: false, 
                error: 'Ticket payment not completed' 
            });
        }

        // 检查是否已经验证过
        if (booking.validated_at) {
            return res.json({
                valid: true,
                alreadyValidated: true,
                message: 'Ticket already validated',
                validatedAt: booking.validated_at
            });
        }

        // 标记为已验证
        await bookingsCollection.updateOne(
            { ticket_code: ticketCode },
            { 
                $set: { 
                    validated_at: new Date(),
                    updated_at: new Date()
                } 
            }
        );

        res.json({
            valid: true,
            alreadyValidated: false,
            message: 'Ticket validated successfully',
            booking: {
                ticket_code: booking.ticket_code,
                seats: booking.seats,
                total_amount: booking.total_amount
            }
        });

    } catch (error) {
        console.error('Validate ticket error:', error);
        res.status(500).json({ error: 'Failed to validate ticket' });
    }
});

export default router;

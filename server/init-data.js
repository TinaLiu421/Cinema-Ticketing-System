/*

import { dbPromise } from './config/mongodb';
import bcrypt from 'bcrypt';

async function initializeData() {
  console.log('Initializing database with sample data...');

  try {
    const db = await dbPromise; // 获取数据库实例

    // -------------------------- 1. 创建管理员用户 --------------------------
    const adminPasswordHash = await bcrypt.hash('adminpass', 10);
    const usersCollection = db.collection('users');

    // 检查管理员是否已存在（对应 Supabase 的 select + eq + maybeSingle）
    const existingAdmin = await usersCollection.findOne({ user_id: 'admin' });
    if (!existingAdmin) {
      await usersCollection.insertOne({
        user_id: 'admin',
        password_hash: adminPasswordHash,
        nickname: 'Administrator',
        email: 'admin@orchestral.com',
        role: 'admin',
        gender: null,
        birthdate: null,
        created_at: new Date()
      });
      console.log('✓ Admin account created');
    }

    // -------------------------- 2. 创建场馆和座位 --------------------------
    const venuesCollection = db.collection('venues');
    const existingVenue = await venuesCollection.findOne({ name: 'Grand Concert Hall' });

    if (!existingVenue) {
      // 插入场馆（对应 Supabase 的 insert + select + single）
      const venue = await venuesCollection.insertOne({
        name: 'Grand Concert Hall',
        floor_number: 1,
        created_at: new Date()
      });

      // 插入座位（批量插入，对应 Supabase 的 from('seats').insert(seats)）
      const seatsCollection = db.collection('seats');
      const seats = [];
      const sections = ['A', 'B', 'C', 'D'];
      const pricingTiers = ['economy', 'premium'];

      for (let s = 0; s < sections.length; s++) {
        const section = sections[s];
        const tier = pricingTiers[s % 2];
        const price = tier === 'premium' ? 150 : 100;

        for (let i = 1; i <= 10; i++) {
          seats.push({
            venue_id: venue.insertedId, // MongoDB 自动生成的 _id
            section: section,
            seat_number: `${section}${i}`,
            row_number: String(i),
            pricing_tier: tier,
            base_price: price,
            is_active: true,
            x_position: 100 + i * 25,
            y_position: 200 + s * 50,
            created_at: new Date()
          });
        }
      }

      await seatsCollection.insertMany(seats);
      console.log('✓ Venue and seats created');
    }

    // -------------------------- 3. 创建示例活动 --------------------------
    const eventsCollection = db.collection('events');
    const existingEvent = await eventsCollection.findOne(); // 对应 Supabase 的 limit(1)

    if (!existingEvent) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 7);
      const nextWeek = new Date(tomorrow.getTime() + 7 * 24 * 60 * 60 * 1000);

      await eventsCollection.insertMany([
        {
          title: 'Symphony Orchestra Concert',
          description: 'Experience the beauty of classical symphony with world-class musicians.',
          event_date: tomorrow.toISOString().split('T')[0],
          event_time: '19:30',
          venue: 'Grand Concert Hall',
          cover_image: null,
          created_at: new Date()
        },
        {
          title: 'Chamber Music Evening',
          description: 'Intimate performance of chamber works by Mozart and Beethoven.',
          event_date: nextWeek.toISOString().split('T')[0],
          event_time: '20:00',
          venue: 'Grand Concert Hall',
          cover_image: null,
          created_at: new Date()
        }
      ]);

      console.log('✓ Sample events created');
    }

    console.log('✓ Database initialization complete');
  } catch (error) {
    console.error('Initialization error:', error);
  }
}

initializeData();

*/

import { supabase } from './config.js';
import bcrypt from 'bcrypt';

async function initializeData() {
    console.log('Initializing database with sample data...');

    try {
        const adminPasswordHash = await bcrypt.hash('adminpass', 10);

        const { data: existingAdmin } = await supabase
            .from('users')
            .select('id')
            .eq('user_id', 'admin')
            .maybeSingle();

        if (!existingAdmin) {
            const { data: adminUser } = await supabase
                .from('users')
                .insert([{
                    user_id: 'admin',
                    password_hash: adminPasswordHash,
                    nickname: 'Administrator',
                    email: 'admin@orchestral.com',
                    role: 'admin'
                }])
                .select()
                .single();

            console.log('✓ Admin account created');
        }

        const { data: existingVenue } = await supabase
            .from('venues')
            .select('id')
            .eq('name', 'Grand Concert Hall')
            .maybeSingle();

        if (!existingVenue) {
            const { data: venue } = await supabase
                .from('venues')
                .insert([{
                    name: 'Grand Concert Hall',
                    floor_number: 1
                }])
                .select()
                .single();

            const seats = [];
            const sections = ['A', 'B', 'C', 'D'];
            const pricingTiers = ['economy', 'premium'];

            for (let s = 0; s < sections.length; s++) {
                const section = sections[s];
                const tier = pricingTiers[s % 2];
                const price = tier === 'premium' ? 150 : 100;

                for (let i = 1; i <= 10; i++) {
                    seats.push({
                        venue_id: venue.id,
                        section: section,
                        seat_number: `${section}${i}`,
                        row_number: String(i),
                        pricing_tier: tier,
                        base_price: price,
                        is_active: true,
                        x_position: 100 + i * 25,
                        y_position: 200 + s * 50
                    });
                }
            }

            await supabase.from('seats').insert(seats);
            console.log('✓ Venue and seats created');
        }

        const { data: existingEvent } = await supabase
            .from('events')
            .select('id')
            .limit(1);

        if (!existingEvent || existingEvent.length === 0) {
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 7);

            await supabase
                .from('events')
                .insert([
                    {
                        title: 'Symphony Orchestra Concert',
                        description: 'Experience the beauty of classical symphony with world-class musicians.',
                        event_date: tomorrow.toISOString().split('T')[0],
                        event_time: '19:30',
                        venue: 'Grand Concert Hall',
                        cover_image: null
                    },
                    {
                        title: 'Chamber Music Evening',
                        description: 'Intimate performance of chamber works by Mozart and Beethoven.',
                        event_date: new Date(tomorrow.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                        event_time: '20:00',
                        venue: 'Grand Concert Hall',
                        cover_image: null
                    }
                ]);

            console.log('✓ Sample events created');
        }

        console.log('✓ Database initialization complete');
    } catch (error) {
        console.error('Initialization error:', error);
    }
}

initializeData();

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import client from './server/dbclient.js';
import { createUser } from './server/database/userDb.js';
import { createEvent } from './server/database/eventsDb.js';
import { createVenue, createSeatsInBatch } from './server/database/bookingsDb.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

console.log('Building project...');

const srcDir = path.join(__dirname, 'public');
const distDir = path.join(__dirname, 'dist');

if (!fs.existsSync(distDir)) {
    fs.mkdirSync(distDir, { recursive: true });
}

function copyDir(src, dest) {
    if (!fs.existsSync(dest)) {
        fs.mkdirSync(dest, { recursive: true });
    }

    const files = fs.readdirSync(src);

    files.forEach(file => {
        const srcPath = path.join(src, file);
        const destPath = path.join(dest, file);

        if (fs.statSync(srcPath).isDirectory()) {
            copyDir(srcPath, destPath);
        } else {
            fs.copyFileSync(srcPath, destPath);
        }
    });
}

copyDir(srcDir, distDir);

async function initializeDatabase() {
    console.log('\nInitializing database...');

    try {
        const db = client.db('orchestral_booking');
        const users = db.collection('users');
        
        // 创建管理员账号
        const existingAdmin = await users.findOne({ user_id: 'admin' });

        if (!existingAdmin) {
            await createUser({
                user_id: 'admin',
                password: 'adminpass',
                nickname: 'Administrator',
                email: 'admin@orchestral.com',
                role: 'admin'
            });
            console.log('✓ Admin account created (ID: admin, Password: adminpass)');
        } else {
            console.log('✓ Admin account already exists');
        }

        // 创建场馆
        const venues = db.collection('venues');
        const existingVenue = await venues.findOne({ name: 'Grand Concert Hall' });

        let venueId;
        if (!existingVenue) {
            const venue = await createVenue({
                name: 'Grand Concert Hall',
                floor_number: 1
            });
            venueId = venue.id;
            console.log('✓ Venue created');

            // 创建座位 - 模拟真实剧院布局
            const seats = [];
            
            // 定义每个区域的每排座位数（模拟真实剧院布局）
            const sectionLayouts = {
                'A': [8, 8, 10, 12, 14, 14, 14],           // 7排，共80个
                'B': [9, 9, 11, 12, 14, 14, 15],           // 7排，共84个
                'C': [10, 12, 15, 15, 15, 15, 15],         // 7排，共97个
                'D': [12, 14, 15, 15, 15, 15, 15]          // 7排，共101个
            };
            
            const sections = ['A', 'B', 'C', 'D'];
            const pricingTiers = ['premium', 'economy', 'premium', 'economy'];

            sections.forEach((section, sIndex) => {
                const tier = pricingTiers[sIndex];
                const price = tier === 'premium' ? 150 : 100;
                const layout = sectionLayouts[section];
                
                let seatNumber = 1;
                layout.forEach((seatsInRow, rowIndex) => {
                    for (let i = 0; i < seatsInRow; i++) {
                        seats.push({
                            venue_id: venueId.toString(),
                            section: section,
                            seat_number: `${section}${seatNumber}`,
                            row_number: String(rowIndex + 1),
                            pricing_tier: tier,
                            base_price: price,
                            is_active: true,
                            x_position: 100 + i * 40,
                            y_position: 250 + rowIndex * 45
                        });
                        seatNumber++;
                    }
                });
            });

            await createSeatsInBatch(seats);
            console.log(`✓ ${seats.length} 个座位创建成功 (真实剧院布局)`);
        } else {
            console.log('✓ Venue already exists');
        }

        // 创建示例活动
        const events = db.collection('events');
        const eventCount = await events.countDocuments();

        if (eventCount === 0) {
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 7);

            await createEvent({
                title: 'Symphony Orchestra Concert',
                description: 'Experience the beauty of classical symphony with world-class musicians.',
                event_date: tomorrow.toISOString().split('T')[0],
                event_time: '19:30',
                venue: 'Grand Concert Hall'
            });

            const nextWeek = new Date(tomorrow.getTime() + 7 * 24 * 60 * 60 * 1000);
            await createEvent({
                title: 'Chamber Music Evening',
                description: 'Intimate performance of chamber works by Mozart and Beethoven.',
                event_date: nextWeek.toISOString().split('T')[0],
                event_time: '20:00',
                venue: 'Grand Concert Hall'
            });

            console.log('✓ Sample events created');
        } else {
            console.log('✓ Events already exist');
        }

        console.log('\n✓ Database initialization complete');
    } catch (error) {
        console.error('Database initialization error:', error);
    } finally {
        // 关闭连接
        setTimeout(() => {
            process.exit(0);
        }, 1000);
    }
}

await initializeDatabase();
console.log('\n✓ Build complete');
console.log('✓ Project is ready to run');

import client from './server/dbclient.js';
import { createUser } from './server/database/userDb.js';
import { createEvent } from './server/database/eventsDb.js';
import { createVenue, createSeatsInBatch } from './server/database/bookingsDb.js';

console.log('🔄 重新初始化数据库...\n');

async function resetDatabase() {
    try {
        const db = client.db('orchestral_booking');
        
        // 清空所有集合
        console.log('清空现有数据...');
        await db.collection('users').deleteMany({});
        await db.collection('events').deleteMany({});
        await db.collection('venues').deleteMany({});
        await db.collection('seats').deleteMany({});
        await db.collection('bookings').deleteMany({});
        console.log('✓ 数据清空完成\n');

        // 1. 创建管理员账号
        console.log('创建管理员账号...');
        await createUser({
            user_id: 'admin',
            password: 'adminpass',
            nickname: 'Administrator',
            email: 'admin@orchestral.com',
            role: 'admin'
        });
        console.log('✓ 管理员账号创建成功 (ID: admin, Password: adminpass)\n');

        // 2. 创建场馆
        console.log('创建场馆...');
        const venue = await createVenue({
            name: 'Grand Concert Hall',
            floor_number: 1,
            svg_map: null
        });
        console.log('✓ 场馆创建成功: Grand Concert Hall\n');

        // 3. 创建座位 - 真实剧院梯形布局（整体递增，14排）
        console.log('创建座位...');
        const seats = [];
        
        // 整体梯形布局：14排，从前到后座位数逐渐增加
        const totalRows = 14;
        const rowLayouts = [
            10, 11, 12, 13,     // 第1-4排（A区）前排少
            14, 15, 16, 17,     // 第5-8排（B区）
            18, 19, 20, 21,     // 第9-12排（C区）
            22, 23              // 第13-14排（D区）后排多
        ];
        
        // 定义区域划分
        const sectionRanges = {
            'A': [0, 4],    // 第1-4排
            'B': [4, 8],    // 第5-8排
            'C': [8, 12],   // 第9-12排
            'D': [12, 14]   // 第13-14排
        };

        // 五档票价系统：280, 480, 680, 880, 1080元
        const TIER_PRICES = {
            'VIP+': 1080,      // 超级VIP
            'VIP': 880,        // VIP
            'Premium': 680,    // 高级
            'Standard+': 480,  // 优选
            'Standard': 280    // 标准
        };

        let globalSeatNumber = 1;
        
        rowLayouts.forEach((seatsInRow, rowIndex) => {
            // 确定该排属于哪个区域
            let section = 'D';
            for (const [sec, [start, end]] of Object.entries(sectionRanges)) {
                if (rowIndex >= start && rowIndex < end) {
                    section = sec;
                    break;
                }
            }
            
            const rowNumber = rowIndex + 1;
            
            for (let i = 0; i < seatsInRow; i++) {
                // 计算该座位距离行中心的位置
                const centerPos = seatsInRow / 2;
                const distanceFromCenter = Math.abs(i - centerPos);
                const normalizedDistance = distanceFromCenter / centerPos;
                
                // 根据行数和位置分配票价等级（五档定价）
                let tier, price;
                
                if (rowNumber <= 2) {
                    // 前2排 - 最佳视野
                    if (normalizedDistance < 0.4) {
                        tier = 'VIP+';     // 中间40%是超级VIP
                        price = TIER_PRICES['VIP+'];
                    } else if (normalizedDistance < 0.7) {
                        tier = 'VIP';      // 中间70%是VIP
                        price = TIER_PRICES['VIP'];
                    } else {
                        tier = 'Premium';  // 两边是高级
                        price = TIER_PRICES['Premium'];
                    }
                } else if (rowNumber <= 5) {
                    // 第3-5排 - 优质视野
                    if (normalizedDistance < 0.4) {
                        tier = 'VIP';      // 中间40%是VIP
                        price = TIER_PRICES['VIP'];
                    } else if (normalizedDistance < 0.7) {
                        tier = 'Premium';  // 中间70%是高级
                        price = TIER_PRICES['Premium'];
                    } else {
                        tier = 'Standard+'; // 两边是优选
                        price = TIER_PRICES['Standard+'];
                    }
                } else if (rowNumber <= 9) {
                    // 第6-9排 - 良好视野
                    if (normalizedDistance < 0.5) {
                        tier = 'Premium';  // 中间50%是高级
                        price = TIER_PRICES['Premium'];
                    } else {
                        tier = 'Standard+'; // 两边是优选
                        price = TIER_PRICES['Standard+'];
                    }
                } else if (rowNumber <= 12) {
                    // 第10-12排 - 基础视野
                    if (normalizedDistance < 0.5) {
                        tier = 'Standard+'; // 中间50%是优选
                        price = TIER_PRICES['Standard+'];
                    } else {
                        tier = 'Standard';  // 两边是标准
                        price = TIER_PRICES['Standard'];
                    }
                } else {
                    // 后2排 - 经济视野
                    tier = 'Standard';
                    price = TIER_PRICES['Standard'];
                }
                
                seats.push({
                    venue_id: venue.id.toString(),
                    section: section,
                    seat_number: `${section}${globalSeatNumber}`,
                    row_number: String(rowNumber),
                    pricing_tier: tier,
                    base_price: price,
                    is_active: true,
                    x_position: 100 + i * 40,
                    y_position: 250 + rowIndex * 45
                });
                globalSeatNumber++;
            }
        });

        await createSeatsInBatch(seats);
        console.log(`✓ ${seats.length} 个座位创建成功 (真实剧院布局)\n`);

        // 4. 创建示例活动
        console.log('创建示例活动...');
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

        const twoWeeks = new Date(tomorrow.getTime() + 14 * 24 * 60 * 60 * 1000);
        await createEvent({
            title: 'Piano Recital',
            description: 'Solo piano performance featuring works by Chopin and Liszt.',
            event_date: twoWeeks.toISOString().split('T')[0],
            event_time: '19:00',
            venue: 'Grand Concert Hall'
        });

        console.log('✓ 3 个示例活动创建成功\n');

        console.log('════════════════════════════════════════');
        console.log('✅ 数据库初始化完成！');
        console.log('════════════════════════════════════════');
        console.log('\n📊 数据摘要:');
        console.log('  • 管理员账号: admin / adminpass');
        console.log('  • 场馆数量: 1');
        console.log('  • 座位数量: 362 (真实剧院布局)');
        console.log('  • 活动数量: 3');
        console.log('\n🚀 可以运行 npm start 启动服务器了！\n');

    } catch (error) {
        console.error('❌ 初始化失败:', error);
    } finally {
        setTimeout(() => {
            process.exit(0);
        }, 1000);
    }
}

resetDatabase();

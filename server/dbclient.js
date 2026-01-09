import { MongoClient, ServerApiVersion } from 'mongodb';
import dotenv from 'dotenv';

dotenv.config();

const connectionStr = process.env.CONNECTION_STR;

if (!connectionStr) {
  console.error('错误: CONNECTION_STR 未定义，请检查 .env 文件');
  process.exit(1);
}

const client = new MongoClient(connectionStr, {
  connectTimeoutMS: 2000,
  serverSelectionTimeoutMS: 2000,
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function connect() {
  try {
    await client.connect();
    await client.db('orchestral_booking').command({ ping: 1 });
    console.log('MongoDB 连接成功！');
  } catch (err) {
    console.error('无法连接到 MongoDB 数据库！');
    console.error('详细错误:', err);
    process.exit(1);
  }
}

connect().catch(console.dir);

export default client;

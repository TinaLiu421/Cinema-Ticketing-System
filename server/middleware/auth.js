import { getUserById } from '../database/userDb.js';

export const authenticate = async (req, res, next) => {
  const userId = req.cookies.userId;
  if (!userId) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  req.userId = userId;
  
  // 获取用户信息以便在路由中使用 user_id 字符串
  try {
    const { ObjectId } = await import('mongodb');
    const user = await getUserById(null);
    // 存储 ObjectId 和 user_id 字符串
    req.userObjectId = new ObjectId(userId);
    
    // 通过 ObjectId 查找用户获取 user_id
    const client = (await import('../dbclient.js')).default;
    const userDoc = await client.db('orchestral_booking').collection('users').findOne({ _id: new ObjectId(userId) });
    req.userIdStr = userDoc?.user_id || userId;
  } catch (err) {
    req.userIdStr = userId;
  }
  
  next();
};

export const authenticateAdmin = async (req, res, next) => {
  const userId = req.cookies.userId;
  const userRole = req.cookies.userRole;

  if (!userId || userRole !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }

  req.userId = userId;
  
  try {
    const { ObjectId } = await import('mongodb');
    req.userObjectId = new ObjectId(userId);
    
    const client = (await import('../dbclient.js')).default;
    const userDoc = await client.db('orchestral_booking').collection('users').findOne({ _id: new ObjectId(userId) });
    req.userIdStr = userDoc?.user_id || userId;
  } catch (err) {
    req.userIdStr = userId;
  }
  
  next();
};


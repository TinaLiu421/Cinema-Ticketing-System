import client from '../dbclient.js';
import bcrypt from 'bcrypt';

const users = client.db('orchestral_booking').collection('users');

// 验证用户
async function validateUser(userId, password) {
  try {
    if (!userId || !password) {
      console.log('验证失败: 用户ID或密码为空');
      return false;
    }

    const user = await users.findOne({ user_id: userId });

    if (!user) {
      console.log(`验证失败: 用户 "${userId}" 不存在`);
      return false;
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);

    if (isMatch) {
      console.log(`验证成功: 用户 "${userId}" 登录`);
      return user;
    } else {
      console.log(`验证失败: 用户 "${userId}" 密码错误`);
      return false;
    }
  } catch (err) {
    console.error('数据库查询失败！');
    console.error('详细错误:', err);
    return false;
  }
}

// 创建用户
async function createUser(userData) {
  try {
    const { user_id, password, nickname, email, gender, birthdate, role = 'user' } = userData;

    // 检查必填字段
    if (!user_id || !password || !email) {
      throw new Error('缺少必填字段');
    }

    // 检查用户是否已存在
    const existingUser = await users.findOne({ user_id });
    if (existingUser) {
      throw new Error('用户ID已存在');
    }

    // 密码加密
    const passwordHash = await bcrypt.hash(password, 10);

    const newUser = {
      user_id,
      password_hash: passwordHash,
      nickname: nickname || user_id,
      email,
      gender: gender || null,
      birthdate: birthdate || null,
      profile_image: null,
      role: role,
      created_at: new Date(),
      updated_at: new Date()
    };

    const result = await users.insertOne(newUser);
    console.log(`创建用户成功: ${user_id}`);
    
    return { id: result.insertedId, ...newUser };
  } catch (err) {
    console.error('创建用户失败！');
    console.error('详细错误:', err);
    throw err;
  }
}

// 根据用户ID获取用户信息
async function getUserById(userId) {
  try {
    const user = await users.findOne({ user_id: userId });
    return user;
  } catch (err) {
    console.error('查询用户失败！');
    console.error('详细错误:', err);
    return null;
  }
}

// 更新用户信息
async function updateUser(userId, updateData) {
  try {
    const updateFields = { ...updateData, updated_at: new Date() };

    // 如果包含密码，需要加密
    if (updateData.password) {
      updateFields.password_hash = await bcrypt.hash(updateData.password, 10);
      delete updateFields.password;
    }

    const result = await users.updateOne(
      { user_id: userId },
      { $set: updateFields }
    );

    if (result.matchedCount === 0) {
      throw new Error('用户不存在');
    }

    console.log(`更新用户成功: ${userId}`);
    return true;
  } catch (err) {
    console.error('更新用户失败！');
    console.error('详细错误:', err);
    throw err;
  }
}

// 获取所有用户（管理员功能）
async function getAllUsers() {
  try {
    const userList = await users.find({}, {
      projection: { password_hash: 0 } // 不返回密码hash
    }).toArray();
    return userList;
  } catch (err) {
    console.error('查询用户列表失败！');
    console.error('详细错误:', err);
    return [];
  }
}

export { validateUser, createUser, getUserById, updateUser, getAllUsers };

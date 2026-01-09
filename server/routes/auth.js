import express from 'express';
import { validateUser, createUser, getUserById } from '../database/userDb.js';

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { userId, password, nickname, email, gender, birthdate } = req.body;

    // 验证必填字段
    if (!userId || !password || !nickname || !email) {
      return res.status(400).json({ error: 'All required fields must be filled (User ID, Password, Nickname, Email)' });
    }

    // 验证用户ID格式
    if (userId.length < 3) {
      return res.status(400).json({ error: 'User ID must be at least 3 characters' });
    }

    // 验证密码长度
    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters' });
    }

    // 验证邮箱格式
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address' });
    }

    // 创建用户
    const user = await createUser({
      user_id: userId,
      password,
      nickname,
      email,
      gender,
      birthdate,
      role: 'user'
    });

    res.json({ success: true, message: 'Registration successful' });
  } catch (error) {
    console.error('Registration error:', error);
    
    // 处理不同类型的错误
    if (error.message === '用户ID已存在') {
      return res.status(400).json({ error: 'This User ID is already taken. Please choose another one.' });
    }
    
    if (error.message === '缺少必填字段') {
      return res.status(400).json({ error: 'All required fields must be filled' });
    }

    // MongoDB 重复键错误
    if (error.code === 11000) {
      if (error.keyPattern?.user_id) {
        return res.status(400).json({ error: 'This User ID is already taken. Please choose another one.' });
      }
      if (error.keyPattern?.email) {
        return res.status(400).json({ error: 'This email address is already registered.' });
      }
      return res.status(400).json({ error: 'This account already exists.' });
    }
    
    res.status(500).json({ error: 'Registration failed. Please try again later.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { userId, password, remember } = req.body;

    if (!userId || !password) {
      return res.status(400).json({ error: 'User ID and password required' });
    }

    const user = await validateUser(userId, password);
    
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const cookieOptions = remember ? { maxAge: 7 * 24 * 60 * 60 * 1000 } : {};

    res.cookie('userId', user._id.toString(), cookieOptions);
    res.cookie('userRole', user.role, cookieOptions);
    res.cookie('userNickname', user.nickname, cookieOptions);
    if (remember) {
      res.cookie('rememberedUserId', userId, { maxAge: 30 * 24 * 60 * 60 * 1000 });
    }

    res.json({
      success: true,
      user: {
        id: user._id,
        userId: user.user_id,
        nickname: user.nickname,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

router.post('/logout', (req, res) => {
  res.clearCookie('userId');
  res.clearCookie('userRole');
  res.clearCookie('userNickname');
  res.json({ success: true });
});

router.get('/check', (req, res) => {
  const userId = req.cookies.userId;
  const userRole = req.cookies.userRole;
  const userNickname = req.cookies.userNickname;

  if (userId) {
    res.json({
      authenticated: true,
      userId,
      role: userRole,
      nickname: userNickname
    });
  } else {
    res.json({ authenticated: false });
  }
});

export default router;

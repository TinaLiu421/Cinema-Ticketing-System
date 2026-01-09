import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { getUserById, updateUser } from '../database/userDb.js';
import { authenticate } from '../middleware/auth.js';
import client from '../dbclient.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../../uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'profile-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error('Only image files are allowed'));
  }
});

router.get('/profile', authenticate, async (req, res) => {
  try {
    const { ObjectId } = await import('mongodb');
    const users = client.db('orchestral_booking').collection('users');
    
    const user = await users.findOne(
      { _id: new ObjectId(req.userId) },
      { projection: { password_hash: 0 } }
    );

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user });
  } catch (error) {
    console.error('Fetch profile error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

router.put('/profile', authenticate, async (req, res) => {
  try {
    const { nickname, email, password, gender, birthdate } = req.body;
    const { ObjectId } = await import('mongodb');
    const users = client.db('orchestral_booking').collection('users');

    const updateData = { nickname, email, gender, birthdate };

    // 通过 ObjectId 查找用户
    const user = await users.findOne({ _id: new ObjectId(req.userId) });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // 使用 user_id 更新
    await updateUser(user.user_id, updateData);

    // 如果昵称改变，更新 cookie
    if (nickname && nickname !== user.nickname) {
      res.cookie('userNickname', nickname);
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

router.post('/profile-image', authenticate, upload.single('profileImage'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { ObjectId } = await import('mongodb');
    const users = client.db('orchestral_booking').collection('users');
    const imagePath = `/uploads/${req.file.filename}`;

    // 通过 ObjectId 查找用户
    const user = await users.findOne({ _id: new ObjectId(req.userId) });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // 使用 user_id 更新
    await updateUser(user.user_id, { profile_image: imagePath });

    res.json({ success: true, profileImage: imagePath });
  } catch (error) {
    console.error('Upload profile image error:', error);
    res.status(500).json({ error: 'Failed to upload profile image' });
  }
});

export default router;

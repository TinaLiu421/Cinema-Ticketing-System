import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseKey);

// 测试 Supabase 连接
supabase.from('users').select('count').single()
  .then(() => console.log('Supabase 连接成功'))
  .catch(err => console.error('Supabase 连接失败:', err));

export const config = {
  port: process.env.PORT || 3000,
  sessionSecret: process.env.SESSION_SECRET || 'orchestral-booking-secret-key'
};

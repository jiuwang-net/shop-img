require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/user');
const generateRoutes = require('./routes/generate');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const uploadDir = process.env.UPLOAD_PATH || './uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.use('/auth', authRoutes);
app.use('/user', userRoutes);
app.use('/generate', generateRoutes);
app.use('/admin', adminRoutes);

app.get('/', (req, res) => {
  res.json({
    name: 'AI 铺位招商视觉生成工具 - API 服务',
    version: '1.0.0',
    status: 'running'
  });
});

app.use((req, res) => {
  res.status(404).json({ error: '接口不存在' });
});

app.use((err, req, res, next) => {
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ error: '文件大小超过限制 (10MB)' });
  }
  
  if (err.message === '只支持 jpg、jpeg、png、webp 格式的图片') {
    return res.status(400).json({ error: err.message });
  }
  
  console.error('服务器错误:', err.message);
  res.status(500).json({ error: '服务器错误' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n================================`);
  console.log(`AI 铺位招商视觉生成工具 - 后端服务`);
  console.log(`================================`);
  console.log(`服务器运行在：http://localhost:${PORT}`);
  console.log(`环境：${process.env.NODE_ENV || 'development'}`);
  console.log(`================================\n`);
});

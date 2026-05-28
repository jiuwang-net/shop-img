const express = require('express');
const multer = require('multer');
const path = require('path');
const axios = require('axios');
const fs = require('fs');
const db = require('../database');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = process.env.UPLOAD_PATH || './uploads';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    if (extname) {
      return cb(null, true);
    }
    cb(new Error('只支持 jpg、jpeg、png、webp 格式的图片'));
  }
});

router.post('/upload', authMiddleware, upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: '请上传图片文件' });
  }

  const imageUrl = `/uploads/${req.file.filename}`;
  res.json({
    message: '上传成功',
    imageUrl
  });
});

router.post('/generate', authMiddleware, upload.single('image'), async (req, res) => {
  console.log('=== 生成请求 ===')
  console.log('用户 ID:', req.userId)
  console.log('请求体:', req.body)
  console.log('文件:', req.file ? req.file.filename : '无')
  
  const { userId } = req;
  const { businessType, brandName, style, color, note, annotationRegion } = req.body;

  if (!businessType) {
    console.log('错误：缺少业态')
    return res.status(400).json({ error: '请选择业态' });
  }

  if (!req.file) {
    console.log('错误：缺少图片')
    return res.status(400).json({ error: '请上传铺位照片' });
  }
  
  try {
    console.log('查询用户积分...')
    const creditsRow = await new Promise((resolve, reject) => {
      db.get('SELECT credits FROM member_credits WHERE user_id = ?', [userId], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
    
    console.log('用户积分:', creditsRow)

    if (!creditsRow || creditsRow.credits < 1) {
      console.log('积分不足')
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ error: '生成次数不足，请充值' });
    }

    const prompt = buildPrompt(businessType, brandName, style, color, note, annotationRegion);
    console.log('生成的 Prompt:', prompt)

    console.log('调用云雀 AI API...')
    const response = await axios.post(
      'https://www.yunquai.top/v1/images/generations',
      {
        model: 'gpt-image-2',
        prompt: prompt,
        n: 4,
        size: "1024x1024"
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.YUNQUAI_API_KEY}`,
          'Content-Type': 'application/json'
        },
        timeout: 300000
      }
    );
    
    console.log('API 响应状态:', response.status)
    console.log('API 响应数据:', JSON.stringify(response.data, null, 2))

    const generatedImages = response.data.data?.map(item => item.url) || [];
    console.log('生成的图片 URL:', generatedImages)

    if (generatedImages.length === 0) {
      console.log('没有返回图片')
      fs.unlinkSync(req.file.path);
      return res.status(500).json({ error: '生成失败，请重试' });
    }

    const originalImage = `/uploads/${req.file.filename}`;
    const generatedImagesStr = JSON.stringify(generatedImages);

    await new Promise((resolve, reject) => {
      db.serialize(() => {
        db.run(
          'INSERT INTO generation_records (user_id, original_image, generated_images, business_type, brand_name, style, credits_consumed) VALUES (?, ?, ?, ?, ?, ?, 1)',
          [userId, originalImage, generatedImagesStr, businessType, brandName || '', style || ''],
          (err) => {
            if (err) reject(err);
            else resolve();
          }
        );

        db.run(
          'UPDATE member_credits SET credits = credits - 1, total_used = total_used + 1, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?',
          [userId],
          (err) => {
            if (err) reject(err);
            else resolve();
          }
        );
      });
    });

    res.json({
      message: '生成成功',
      originalImage,
      generatedImages,
      creditsUsed: 1
    });

  } catch (error) {
    console.error('生成失败:', error.message);
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ 
      error: '生成失败，请稍后重试',
      details: error.message 
    });
  }
});

function buildPrompt(businessType, brandName, style, color, note, annotationRegion) {
  const stylePrompts = {
    '简约现代': '简约现代风格，干净利落的设计感',
    '高级质感': '高级质感，奢华大气，精致细节',
    '社区亲民': '社区亲民风格，温暖接地气的设计',
    '年轻潮流': '年轻潮流，时尚活力，色彩鲜明',
    '日式清新': '日式清新风格，自然原木色调',
    '醒目吸睛': '醒目吸睛设计，高对比度色彩'
  };

  const businessPrompts = {
    '咖啡': '精品咖啡店门头，温暖灯光，舒适氛围',
    '便利店': '24 小时便利店门头，明亮整洁',
    '美甲美睫': '美甲美睫店门头，精致女性化设计',
    '轻食简餐': '轻食简餐店门头，健康清新感',
    '宠物店': '宠物服务店门头，可爱温馨设计',
    '餐饮小吃': '特色餐饮小吃店门头，烟火气息',
    '零售': '时尚零售店门头，现代商业感',
    '教育培训': '教育培训机构门头，专业可信',
    '诊所药房': '诊所药房门头，干净专业医疗感'
  };

  let prompt = `真实的临街商铺门面效果图，基于真实照片拍摄，高清晰度，专业摄影。`;
  
  prompt += `${businessPrompts[businessType] || ''}。`;
  
  if (brandName) {
    prompt += `招牌上有清晰的"${brandName}"品牌名称，字体醒目易读。`;
  }
  
  prompt += `${stylePrompts[style] || '现代商业设计风格'}。`;
  
  if (color) {
    prompt += `主色调为${color}。`;
  }
  
  // 如果有标注区域，添加到 prompt
  if (annotationRegion) {
    try {
      const region = JSON.parse(annotationRegion);
      prompt += ` 请重点设计图片中门头招牌区域（大约占图片上部${Math.round((region.height / region.width) * 100)}%的区域），保持原有建筑结构。`;
    } catch (e) {
      // 忽略解析错误
    }
  }
  
  if (note) {
    prompt += `特殊要求：${note}。`;
  }
  
  prompt += `保持原建筑结构和门窗，只设计门头招牌和外观。真实光影效果， realistic photo, high quality, professional photography.`;

  return prompt;
}

router.get('/records', authMiddleware, (req, res) => {
  const { userId } = req;
  const page = parseInt(req.query.page) || 1;
  const pageSize = parseInt(req.query.pageSize) || 10;
  const offset = (page - 1) * pageSize;

  db.all(
    `SELECT * FROM generation_records 
     WHERE user_id = ? 
     ORDER BY created_at DESC 
     LIMIT ? OFFSET ?`,
    [userId, pageSize, offset],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: '查询失败' });
      }

      db.get(
        'SELECT COUNT(*) as total FROM generation_records WHERE user_id = ?',
        [userId],
        (err, count) => {
          res.json({
            records: rows.map(row => ({
              ...row,
              generated_images: JSON.parse(row.generated_images)
            })) || [],
            total: count?.total || 0,
            page,
            pageSize
          });
        }
      );
    }
  );
});

module.exports = router;

const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../database');
const router = express.Router();

router.post('/activation-codes/generate', (req, res) => {
  const { count = 10, credits = 10 } = req.body;

  if (count < 1 || count > 1000) {
    return res.status(400).json({ error: '生成数量必须在 1-1000 之间' });
  }

  if (credits < 1 || credits > 10000) {
    return res.status(400).json({ error: '每个激活码的次数必须在 1-10000 之间' });
  }

  const codes = [];
  const values = [];

  for (let i = 0; i < count; i++) {
    const code = 'ASK-' + uuidv4().replace(/-/g, '').substring(0, 12).toUpperCase();
    codes.push(code);
    values.push([code, credits]);
  }

  const placeholders = values.map(() => '(?, ?)').join(',');
  const flatValues = values.flat();

  db.run(
    `INSERT INTO activation_codes (code, credits) VALUES ${placeholders}`,
    flatValues,
    function(err) {
      if (err) {
        return res.status(500).json({ error: '生成失败' });
      }
      res.json({
        message: `成功生成${count}个激活码`,
        codes: codes.map(code => ({
          code,
          credits
        }))
      });
    }
  );
});

router.get('/activation-codes/list', (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const pageSize = parseInt(req.query.pageSize) || 20;
  const offset = (page - 1) * pageSize;

  db.all(
    `SELECT * FROM activation_codes 
     ORDER BY created_at DESC 
     LIMIT ? OFFSET ?`,
    [pageSize, offset],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: '查询失败' });
      }

      db.get(
        'SELECT COUNT(*) as total FROM activation_codes',
        (err, count) => {
          res.json({
            codes: rows || [],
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

const express = require('express');
const db = require('../database');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

router.get('/info', authMiddleware, (req, res) => {
  const { userId } = req;

  db.get('SELECT id, username, phone, created_at FROM users WHERE id = ?', [userId], (err, user) => {
    if (err || !user) {
      return res.status(404).json({ error: '用户不存在' });
    }

    db.get('SELECT credits, total_used, updated_at FROM member_credits WHERE user_id = ?', [userId], (err, credits) => {
      if (err) {
        return res.status(500).json({ error: '查询失败' });
      }

      res.json({
        user: {
          id: user.id,
          username: user.username,
          phone: user.phone,
          created_at: user.created_at
        },
        memberCredits: {
          credits: credits?.credits || 0,
          total_used: credits?.total_used || 0,
          updated_at: credits?.updated_at
        }
      });
    });
  });
});

router.get('/credits', authMiddleware, (req, res) => {
  const { userId } = req;

  db.get('SELECT credits, total_used FROM member_credits WHERE user_id = ?', [userId], (err, row) => {
    if (err) {
      return res.status(500).json({ error: '查询失败' });
    }

    res.json({
      credits: row?.credits || 0,
      total_used: row?.total_used || 0
    });
  });
});

router.post('/credits/recharge', authMiddleware, (req, res) => {
  const { userId } = req;
  const { activationCode } = req.body;

  if (!activationCode) {
    return res.status(400).json({ error: '请输入激活码' });
  }

  db.get('SELECT * FROM activation_codes WHERE code = ? AND is_used = 0', [activationCode], (err, code) => {
    if (err) {
      return res.status(500).json({ error: '激活码验证失败' });
    }

    if (!code) {
      return res.status(400).json({ error: '激活码无效或已使用' });
    }

    db.serialize(() => {
      db.run('UPDATE activation_codes SET is_used = 1, used_by = ?, used_at = CURRENT_TIMESTAMP WHERE id = ?', [userId, code.id]);
      
      db.run('UPDATE member_credits SET credits = credits + ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?', [code.credits, userId]);
      
      db.get('SELECT credits FROM member_credits WHERE user_id = ?', [userId], (err, row) => {
        res.json({
          message: `充值成功，获得${code.credits}次生成次数`,
          credits: row?.credits || 0
        });
      });
    });
  });
});

module.exports = router;

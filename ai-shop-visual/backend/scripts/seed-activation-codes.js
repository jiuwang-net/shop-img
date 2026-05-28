#!/usr/bin/env node

const sqlite3 = require('sqlite3').verbose();
const path = require('path');
require('dotenv').config();

const dbPath = process.env.DATABASE_PATH || path.join(__dirname, 'config/database.sqlite');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('数据库连接失败:', err.message);
    process.exit(1);
  }
  console.log('已连接到数据库');
  createActivationCodes();
});

function createActivationCodes() {
  const codes = [
    { code: 'ASK-DEMO10', credits: 10 },
    { code: 'ASK-DEMO50', credits: 50 },
    { code: 'ASK-TEST100', credits: 100 }
  ];
  
  const values = codes.map(c => [c.code, c.credits]);
  const placeholders = values.map(() => '(?, ?)').join(',');
  const flatValues = values.flat();
  
  db.run(
    `INSERT OR IGNORE INTO activation_codes (code, credits) VALUES ${placeholders}`,
    flatValues,
    function(err) {
      if (err) {
        console.error('创建激活码失败:', err.message);
      } else {
        console.log('\n================================');
        console.log('测试激活码已创建:');
        console.log('================================');
        codes.forEach(c => {
          console.log(`  ${c.code} - ${c.credits}次`);
        });
        console.log('================================\n');
      }
      db.close();
    }
  );
}

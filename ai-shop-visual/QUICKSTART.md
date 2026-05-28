# 快速启动指南

## 项目已创建完成

项目位于：`/workspace/ai-shop-visual/`

## 服务已启动

### 后端服务 ✅
- 运行地址：http://localhost:3000
- 状态：运行中

### 前端服务 ✅  
- 运行地址：http://localhost:8080
- 状态：运行中

## 数据库配置

SQLite 数据库已自动初始化，位于：
`/workspace/ai-shop-visual/backend/config/database.sqlite`

## 测试激活码

注册新用户赠送 3 次免费次数，或使用以下测试激活码：

| 激活码 | 次数 |
|--------|------|
| ASK-DEMO10 | 10 次 |
| ASK-DEMO50 | 50 次 |
| ASK-TEST100 | 100 次 |

## 立即测试

### 方式一：浏览器访问

直接访问前端地址：
```
http://localhost:8080
```

### 方式二：移动端预览

在手机浏览器访问：
```
http://192.168.66.181:8080
```
（需在同一局域网内）

### 测试流程

1. **注册账号**
   - 访问首页，点击底部"我的"
   - 点击"登录/注册"
   - 切换到"注册"标签
   - 输入用户名和密码（如：test / 123456）
   - 注册成功自动赠送 3 次

2. **生成效果图**
   - 点击首页"立即生成招商图"按钮
   - 上传一张铺位照片（可从相册选择）
   - 选择业态（如：咖啡）
   - 输入品牌名（如：小巷咖啡）
   - 选择风格（如：简约现代）
   - 点击"立即生成"

3. **查看结果**
   - 等待 1-3 分钟
   - 查看生成的 4 张效果图
   - 可查看前后对比
   - 保存图片

4. **充值次数**
   - 进入"我的" → "充值中心"
   - 输入激活码：`ASK-DEMO10`
   - 点击"立即充值"
   - 次数立即到账

## API 接口测试

### 测试注册接口

```bash
curl http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"test2","password":"123456"}'
```

### 测试登录接口

```bash
curl http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"test","password":"123456"}'
```

### 生成测试激活码

```bash
curl http://localhost:3000/admin/activation-codes/generate \
  -H "Content-Type: application/json" \
  -d '{"count":5,"credits":10}'
```

### 查看激活码列表

```bash
curl http://localhost:3000/admin/activation-codes/list
```

## 项目结构

```
ai-shop-visual/
├── frontend/              # 前端 Vue3 项目
│   ├── src/
│   │   ├── pages/        # 8 个页面组件
│   │   │   ├── Home.vue      # 首页
│   │   │   ├── Login.vue     # 登录/注册
│   │   │   ├── Generate.vue  # 生成页
│   │   │   ├── Result.vue    # 结果页
│   │   │   ├── Cases.vue     # 案例页
│   │   │   ├── User.vue      # 个人中心
│   │   │   ├── Recharge.vue  # 充值页
│   │   │   └── Records.vue   # 记录页
│   │   ├── components/   # 组件
│   │   ├── stores/       # Pinia 状态管理
│   │   ├── utils/        # 工具函数
│   │   ├── router.js     # 路由配置
│   │   └── main.js       # 入口文件
│   └── package.json
│
├── backend/               # 后端 Node.js 项目
│   ├── src/
│   │   ├── routes/       # API 路由
│   │   ├── middleware/   # 中间件
│   │   └── database.js   # SQLite 配置
│   ├── scripts/          # 初始化脚本
│   ├── config/           # 数据库文件
│   ├── uploads/          # 图片上传目录
│   └── .env              # 环境变量
│
└── README.md             # 项目文档
```

## 核心功能

✅ 用户注册/登录系统（JWT 认证）
✅ 会员次数管理
✅ 激活码充值（一次性使用）
✅ 图片上传（支持 jpg、png、webp）
✅ 调用 YunquAI 生成效果图（flux-realism-pro 模型）
✅ 每次生成 4 张图片
✅ 生成记录查询
✅ 前后对比展示
✅ 图片保存
✅ 响应式 H5 界面（支持移动端）

## YunquAI 配置

已配置 YunquAI API：
- API URL: https://www.yunquai.top/v1/chat/completions
- API Key: 已配置
- 模型：flux-realism-pro
- 每次生成：4 张图片
- 超时时间：120 秒

## 常见问题

### 1. 生成失败怎么办？

可能原因：
- 次数不足 → 前往充值中心充值
- 图片格式不对 → 检查是否为 jpg/png/webp 格式
- 网络超时 → 重新尝试

### 2. 如何获取更多次数？

- 注册新用户赠送 3 次
- 使用激活码充值
- 联系管理员购买激活码

### 3. 生成的图片如何保存？

在结果页点击"保存图片"按钮，选择要保存的图片即可下载。

### 4. 如何部署到线上？

前端执行打包：
```bash
cd frontend
npm run build
```
将 `dist/` 目录部署到 Web 服务器即可。

后端使用 PM2 管理：
```bash
pm2 start backend/src/index.js --name ai-shop-backend
```

## 管理员工具

### 生成激活码

脚本方式（推荐）：
```bash
cd backend
node scripts/seed-activation-codes.js
```

API 方式：
```bash
curl -X POST http://localhost:3000/admin/activation-codes/generate \
  -H "Content-Type: application/json" \
  -d '{"count":10,"credits":10}'
```

### 查看用户记录

```bash
cd backend
sqlite3 config/database.sqlite

# 查看所有用户
SELECT * FROM users;

# 查看激活码使用情况
SELECT * FROM activation_codes;

# 查看生成记录
SELECT * FROM generation_records;
```

## 下一步

1. 准备一些真实的铺位照片进行测试
2. 测试完整的生成流程
3. 根据实际需求调整 UI 配色和文案
4. 添加更多案例展示
5. 联系 YunquAI 获取更优惠的 API 价格
6. 设计激活码销售渠道

## 技术支持

- YunquAI 文档：https://www.yunquai.top
- Vue3 文档：https://vuejs.org
- Node.js 文档：https://nodejs.org

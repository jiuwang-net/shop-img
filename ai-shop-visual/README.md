# AI 铺位招商视觉生成工具

上传真实铺位照片，输入目标业态和品牌名称，快速生成该铺位未来开店后的门头效果图，帮助中介更好地向租客展示铺位潜力。

## 产品定位

让空铺从"看不懂"变成"看得见未来生意"。

## 项目结构

```
ai-shop-visual/
├── frontend/          # 前端 UniApp 项目
│   ├── pages/        # 页面
│   │   ├── index/    # 首页
│   │   ├── generate/ # 生成页
│   │   ├── result/   # 结果页
│   │   ├── cases/    # 案例页
│   │   ├── user/     # 个人中心
│   │   ├── login/    # 登录页
│   │   ├── recharge/ # 充值页
│   │   └── records/  # 记录页
│   ├── stores/       # Pinia 状态管理
│   ├── utils/        # 工具函数
│   └── static/       # 静态资源
├── backend/          # 后端 Node.js 项目
│   ├── src/
│   │   ├── routes/   # API 路由
│   │   ├── middleware/ # 中间件
│   │   └── database.js # 数据库配置
│   ├── config/       # 配置文件
│   └── uploads/      # 上传文件目录
└── README.md
```

## 快速开始

### 后端启动

```bash
cd backend
npm install
npm run dev
```

后端服务将在 http://localhost:3000 启动

### 前端启动

```bash
cd frontend
npm install
npm run dev
```

前端服务将在 http://localhost:8080 启动

## 环境变量配置

后端需要配置 `.env` 文件：

```env
PORT=3000
NODE_ENV=development
JWT_SECRET=your-jwt-secret-key
DATABASE_PATH=./config/database.sqlite
YUNQUAI_API_URL=https://www.yunquai.top/v1/chat/completions
YUNQUAI_API_KEY=your-api-key
UPLOAD_PATH=./uploads
```

## 核心功能

### 1. 用户系统
- 注册/登录
- JWT 令牌认证
- 会员次数管理

### 2. 图片生成
- 上传铺位照片
- 选择业态和品牌
- 调用 YunquAI 生成 4 张效果图
- 每次生成消耗 1 次次数

### 3. 会员系统
- 注册赠送 3 次免费次数
- 激活码充值
- 次数充值记录

### 4. 生成记录
- 历史记录查询
- 前后对比展示
- 图片保存功能

## API 接口

### 认证相关
- `POST /auth/register` - 用户注册
- `POST /auth/login` - 用户登录

### 用户相关
- `GET /user/info` - 获取用户信息
- `GET /user/credits` - 获取剩余次数
- `POST /user/credits/recharge` - 激活码充值

### 生成相关
- `POST /generate/upload` - 上传图片
- `POST /generate/generate` - 生成效果图
- `GET /generate/records` - 获取生成记录

### 管理相关
- `POST /admin/activation-codes/generate` - 生成激活码
- `GET /admin/activation-codes/list` - 激活码列表

## 会员价格体系

| 套餐 | 次数 | 价格 |
|------|------|------|
| 体验版 | 10 次 | ¥9.9 |
| 热销版 | 50 次 | ¥39.9 |
| 专业版 | 150 次 | ¥99 |

## 技术栈

**前端**
- UniApp (Vue 3)
- Pinia 状态管理
- 原生 CSS

**后端**
- Node.js + Express
- SQLite 数据库
- JWT 认证
- Multer 文件上传

**AI 服务**
- YunquAI 图片生成接口
- Flux Realism Pro 模型

## 使用流程

1. 用户注册/登录 → 获得 3 次免费次数
2. 上传铺位照片
3. 选择业态、输入品牌名、选择风格
4. 点击生成，消耗 1 次次数
5. 查看 4 张生成效果图
6. 保存图片或重新生成

## 生成参数说明

### 业态选项
咖啡、便利店、美甲美睫、轻食简餐、宠物店、餐饮小吃、零售、教育培训、诊所药房

### 风格选项
简约现代、高级质感、社区亲民、年轻潮流、日式清新、醒目吸睛

## 激活码管理

管理员可通过后台接口生成激活码：

```bash
curl -X POST http://localhost:3000/admin/activation-codes/generate \
  -H "Content-Type: application/json" \
  -d '{"count": 10, "credits": 10}'
```

## 注意事项

1. 图片生成需要 1-3 分钟，请耐心等待
2. 生成次数不足时无法继续生成
3. 激活码为一次性使用，充值后不可退款
4. 生成的图片仅供招商展示使用，实际装修需专业设计

## License

MIT

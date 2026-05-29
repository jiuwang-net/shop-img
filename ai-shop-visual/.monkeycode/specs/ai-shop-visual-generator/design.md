# AI 铺位招商视觉生成工具 - 技术设计文档

Feature Name: ai-shop-visual-generator  
Updated: 2026-05-29

---

## 1. 描述

AI 铺位招商视觉生成工具是一个全栈 Web 应用，提供铺位照片上传、AI 图片生成、会员管理等功能。系统采用前后端分离架构，前端使用 Vue 3 + Vite，后端使用 Node.js + Express + SQLite。

---

## 2. 架构设计

### 2.1 系统架构图

```mermaid
graph TB
    subgraph Client["前端客户端"]
        Browser[浏览器/H5]
        Vue[Vue 3 应用]
        Pinia[Pinia 状态管理]
    end
    
    subgraph Server["后端服务"]
        Express[Express 服务器]
        Auth[认证中间件]
        Routes[API 路由层]
        DB[SQLite 数据库]
    end
    
    subgraph External["外部服务"]
        YunquAI[云雀 AI API]
    end
    
    Browser -->|HTTP/HTTPS | Express
    Vue --> Pinia
    Express --> Auth
    Express --> Routes
    Routes --> DB
    Routes -->|API 调用 | YunquAI
```

### 2.2 技术栈

**前端**
- Vue 3 (Composition API)
- Vite 5 (构建工具)
- Vue Router (路由管理)
- Pinia (状态管理)
- Axios (HTTP 客户端)

**后端**
- Node.js 18+
- Express 4 (Web 框架)
- SQLite3 (数据库)
- JWT (身份认证)
- Multer (文件上传)
- Bcrypt (密码加密)

**外部服务**
- 云雀 AI gpt-image-2 模型

### 2.3 部署架构

```
┌─────────────────────────────────────┐
│         Nginx (Port 80/443)         │
│  - 静态文件服务 (frontend/dist)     │
│  - 反向代理 /api → Backend          │
└─────────────────────────────────────┘
           │
           ├── / → Frontend (8080)
           │
           └── /api → Backend (3000)
```

---

## 3. 组件与接口

### 3.1 前端组件结构

```
src/
├── App.vue                 # 根组件
├── main.js                 # 应用入口
├── router.js               # 路由配置
├── components/
│   ├── Layout.vue         # 布局组件
│   └── ImageAnnotator.vue # 图片标注组件
├── pages/
│   ├── Home.vue           # 首页
│   ├── Generate.vue       # 生成页
│   ├── Login.vue          # 登录页
│   ├── User.vue           # 个人中心
│   ├── Recharge.vue       # 充值页
│   ├── Records.vue        # 记录页
│   └── Cases.vue          # 案例页
├── stores/
│   └── user.js            # 用户状态
└── utils/
    └── api.js             # API 封装
```

### 3.2 页面路由

| 路径 | 组件 | 说明 |
|------|------|------|
| `/` | Home | 首页/案例展示 |
| `/generate` | Generate | 图片生成 |
| `/login` | Login | 登录/注册 |
| `/user` | User | 个人中心 |
| `/recharge` | Recharge | 充值 |
| `/records` | Records | 生成记录 |

### 3.3 API 接口设计

#### 认证模块

**POST /auth/register**
- **认证**: 无
- **请求体**:
```typescript
{
  phone: string,      // 手机号
  password: string    // 密码（至少 6 位）
}
```
- **响应**:
```typescript
{
  token: string,
  user: {
    id: number,
    phone: string
  }
}
```

**POST /auth/login**
- **认证**: 无
- **请求体**: 同 register
- **响应**: 同 register

#### 用户模块

**GET /user/info**
- **认证**: JWT
- **响应**:
```typescript
{
  id: number,
  phone: string,
  credits: number
}
```

**GET /user/credits**
- **认证**: JWT
- **响应**:
```typescript
{
  credits: number
}
```

**POST /user/credits/recharge**
- **认证**: JWT
- **请求体**:
```typescript
{
  activationCode: string
}
```
- **响应**:
```typescript
{
  newCredits: number,
  message: string
}
```

#### 生成模块

**POST /generate/generate**
- **认证**: JWT
- **请求**: multipart/form-data
```typescript
{
  image: File,              // 图片文件
  businessType: string,     // 业态类型
  brandName: string,        // 品牌名称（可选）
  style: string,            // 风格
  annotationRegion: string  // JSON 字符串，标注区域
}
```
- **响应**:
```typescript
{
  images: string[]  // 生成的图片 URL 数组
}
```

**GET /generate/records**
- **认证**: JWT
- **查询参数**:
```typescript
{
  page?: number,
  limit?: number
}
```
- **响应**:
```typescript
{
  records: Record[],
  total: number
}
```

#### 管理模块

**POST /admin/activation-codes/generate**
- **认证**: JWT + 管理员权限
- **请求体**:
```typescript
{
  count: number,     // 生成数量
  credits: number    // 每个激活码包含的次数
}
```
- **响应**:
```typescript
{
  codes: string[]
}
```

---

## 4. 数据模型

### 4.1 数据库 ER 图

```mermaid
erDiagram
    USERS {
        INTEGER id PK
        TEXT phone UK
        TEXT password_hash
        DATETIME created_at
    }
    
    MEMBER_CREDITS {
        INTEGER user_id PK, FK
        INTEGER credits
        DATETIME updated_at
    }
    
    ACTIVATION_CODES {
        TEXT code PK
        INTEGER credits
        INTEGER is_used
        INTEGER used_by FK
        DATETIME used_at
    }
    
    GENERATION_RECORDS {
        INTEGER id PK
        INTEGER user_id FK
        TEXT original_image
        TEXT generated_images
        TEXT business_type
        TEXT brand_name
        TEXT style
        DATETIME created_at
    }
    
    USERS ||--|| MEMBER_CREDITS : "has"
    USERS ||--o{ GENERATION_RECORDS : "creates"
    USERS }o--|| ACTIVATION_CODES : "redeems"
```

### 4.2 表结构详情

**users**
```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  phone TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

**member_credits**
```sql
CREATE TABLE member_credits (
  user_id INTEGER PRIMARY KEY,
  credits INTEGER DEFAULT 0,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

**activation_codes**
```sql
CREATE TABLE activation_codes (
  code TEXT PRIMARY KEY,
  credits INTEGER NOT NULL,
  is_used INTEGER DEFAULT 0,
  used_by INTEGER,
  used_at DATETIME,
  FOREIGN KEY (used_by) REFERENCES users(id)
);
```

**generation_records**
```sql
CREATE TABLE generation_records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  original_image TEXT NOT NULL,
  generated_images TEXT NOT NULL,
  business_type TEXT NOT NULL,
  brand_name TEXT,
  style TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

---

## 5. 正确性属性

### 5.1 不变量

**INV-001 次数一致性**
- 会员次数永远非负
- 每次生成操作必须原子性地扣除次数

**INV-002 激活码唯一性**
- 激活码只能使用一次
- is_used = 1 后不可更改

**INV-003 数据完整性**
- generation_records 必须关联有效 user_id
- 删除用户时必须级联删除相关记录

### 5.2 并发控制

**CON-001 次数更新**
```sql
BEGIN TRANSACTION;
SELECT credits FROM member_credits WHERE user_id = ? FOR UPDATE;
UPDATE member_credits SET credits = credits - 1 WHERE user_id = ?;
COMMIT;
```

---

## 6. 错误处理

### 6.1 错误码定义

| 错误码 | HTTP 状态码 | 说明 |
|--------|-----------|------|
| ERR_AUTH_REQUIRED | 401 | 未认证 |
| ERR_INVALID_TOKEN | 401 | 令牌无效 |
| ERR_INSUFFICIENT_CREDITS | 400 | 次数不足 |
| ERR_INVALID_ACTIVATION_CODE | 400 | 激活码无效 |
| ERR_CODE_ALREADY_USED | 400 | 激活码已使用 |
| ERR_GENERATION_FAILED | 500 | 生成失败 |
| ERR_FILE_TOO_LARGE | 400 | 文件过大 |
| ERR_INVALID_FILE_TYPE | 400 | 文件类型错误 |

### 6.2 错误处理策略

**前端处理**
- 401 错误：清除本地 token，跳转登录页
- 400 错误：显示具体错误信息
- 500 错误：显示"服务器错误，请稍后重试"

**后端处理**
```javascript
// 统一错误处理中间件
app.use((err, req, res, next) => {
  console.error('错误:', err);
  res.status(err.status || 500).json({
    error: err.message || '服务器错误'
  });
});
```

---

## 7. 测试策略

### 7.1 单元测试

**覆盖范围**
- 工具函数（密码加密、token 生成）
- 数据验证逻辑
- 业务规则计算

**示例**
```javascript
// 测试激活码验证
describe('Activation Code Validation', () => {
  it('should accept valid activation code', () => {
    const result = validateCode('ASK-DEMO10');
    expect(result.valid).toBe(true);
    expect(result.credits).toBe(10);
  });
  
  it('should reject used activation code', () => {
    const result = validateCode('USED-CODE');
    expect(result.valid).toBe(false);
    expect(result.error).toBe('CODE_ALREADY_USED');
  });
});
```

### 7.2 集成测试

**测试场景**
1. 完整注册 → 登录 → 生成流程
2. 激活码充值流程
3. 次数不足时的阻止逻辑

### 7.3 E2E 测试

**关键路径**
1. 新用户首次生成（使用赠送次数）
2. 老用户充值后生成
3. 多次生成直到次数耗尽

---

## 8. 部署配置

### 8.1 环境变量

**.env**
```env
PORT=3000
NODE_ENV=production
JWT_SECRET=your-256-bit-secret
DATABASE_PATH=./config/database.sqlite
YUNQUAI_API_URL=https://www.yunquai.top/v1/images/generations
YUNQUAI_API_KEY=sk-xxx
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=10485760
```

### 8.2 Docker 配置

**Dockerfile**
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --production

COPY . .

EXPOSE 3000

CMD ["node", "src/index.js"]
```

### 8.3 Nginx 配置

```nginx
server {
    listen 80;
    server_name example.com;
    
    location / {
        root /app/frontend/dist;
        try_files $uri $uri/ /index.html;
    }
    
    location /api/ {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        client_max_body_size 10M;
    }
}
```

---

## 9. 监控与日志

### 9.1 日志级别

| 级别 | 说明 | 示例 |
|------|------|------|
| ERROR | 系统错误 | 数据库连接失败 |
| WARN | 警告信息 | 次数不足、激活码无效 |
| INFO | 业务操作 | 用户登录、生成请求 |
| DEBUG | 调试信息 | API 请求参数 |

### 9.2 关键指标

- 日活跃用户数 (DAU)
- 图片生成成功率
- 平均生成时间
- 用户转化率（注册→生成）
- 充值转化率

---

## 10. 参考资料

[^1]: (Vue 3 文档) - https://vuejs.org/
[^2]: (Express 文档) - https://expressjs.com/
[^3]: (云雀 AI API) - https://www.yunquai.top/docs
[^4]: (项目 README) - ../README.md
[^5]: (需求文档) - ./requirements.md

---

## 文档版本

| 版本 | 日期 | 变更内容 | 作者 |
|------|------|---------|------|
| v1.0 | 2026-05-29 | 初始版本 | AI Assistant |

**文档状态**：✅ 已完成

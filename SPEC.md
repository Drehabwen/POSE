# POSE 体态评估助手 - 项目规范文档

## 1. 项目概述

### 1.1 项目名称与目标
- **项目名称**：POSE - AI 体态评估助手
- **项目类型**：跨平台移动应用 (iOS/Android)
- **核心目标**：通过 AI 姿态识别技术，帮助用户评估体态问题并获取专业的改善建议

### 1.2 核心功能列表
| 功能 | 描述 | 优先级 |
|-----|------|-------|
| 实时姿势检测 | 使用摄像头实时显示人体骨骼姿态 | P0 |
| 一键体态分析 | 点击分析按钮，AI 生成体态评估报告 | P0 |
| LLM 智能建议 | 基于 DeepSeek API 生成个性化改善方案 | P0 |
| 历史记录 | 保存历次评估结果，支持对比查看 | P1 |
| 姿势引导 | 提供标准姿势指导，帮助用户拍出有效照片 | P1 |

### 1.3 目标用户群体
- 久坐办公人群（检测颈椎、腰椎问题）
- 健身爱好者（优化训练姿势）
- 关注健康体态的普通用户

---

## 2. 技术栈规范

### 2.1 前端技术栈
| 技术 | 版本 | 用途 |
|-----|------|------|
| React Native | latest (Expo SDK 52+) | 跨平台移动框架 |
| TypeScript | ^5.3.0 | 类型安全 |
| expo-camera | ~16.0.0 | 摄像头访问 |
| expo-media-library | ~17.0.0 | 媒体库访问 |
| @mediapipe/pose | ^0.5.167546 | 浏览器端姿态检测 |
| axios | ^1.6.0 | HTTP 请求 |
| @react-native-async-storage/async-storage | ^2.0.0 | 本地数据存储 |
| expo-linear-gradient | ~14.0.0 | UI 渐变效果 |

### 2.2 后端技术栈
| 技术 | 版本 | 用途 |
|-----|------|------|
| Python | ^3.10 | 运行时 |
| FastAPI | ^0.109.0 | Web 框架 |
| Uvicorn | ^0.27.0 | ASGI 服务器 |
| OpenCV | ^4.9.0 | 图像处理 |
| openpose | latest | 高精度姿态估计 |
| deepseek-api | latest | LLM API 调用 |
| python-dotenv | ^1.0.0 | 环境变量管理 |
| Pydantic | ^2.5.0 | 数据验证 |
| SQLAlchemy | ^2.0.0 | ORM |
| SQLite | - | 轻量数据库 |

### 2.3 开发工具链
| 工具 | 用途 |
|-----|------|
| Node.js (LTS) | 前端运行时 |
| npm / yarn | 前端包管理 |
| pip / poetry | 后端包管理 |
| ESLint | 前端代码检查 |
| Prettier | 前端代码格式化 |
| Black | 后端代码格式化 |
| Git | 版本控制 |

---

## 3. 项目结构规范

### 3.1 整体目录结构
```
POSE/
├── frontend/                    # React Native Expo 项目
│   ├── src/
│   │   ├── screens/            # 页面组件
│   │   │   ├── HomeScreen.tsx
│   │   │   ├── CameraScreen.tsx
│   │   │   ├── ResultScreen.tsx
│   │   │   └── HistoryScreen.tsx
│   │   │
│   │   ├── components/         # 可复用组件
│   │   │   ├── PoseCanvas.tsx      # 姿态绘制画布
│   │   │   ├── SkeletonOverlay.tsx # 骨骼叠加层
│   │   │   ├── AnalysisCard.tsx    # 分析结果卡片
│   │   │   ├── AngleIndicator.tsx  # 角度指示器
│   │   │   └── LoadingSpinner.tsx  # 加载动画
│   │   │
│   │   ├── services/           # API 服务
│   │   │   ├── api.ts               # Axios 实例配置
│   │   │   ├── poseService.ts       # 姿态分析接口
│   │   │   └── historyService.ts    # 历史记录接口
│   │   │
│   │   ├── utils/              # 工具函数
│   │   │   ├── keypointUtils.ts     # 关键点处理
│   │   │   ├── angleCalculator.ts   # 角度计算
│   ├── poseValidator   │   │.ts     # 姿势有效性验证
│   │   │   └── constants.ts         # 常量定义
│   │   │
│   │   ├── hooks/              # 自定义 Hooks
│   │   │   ├── usePoseDetection.ts  # 姿态检测 Hook
│   │   │   ├── useCamera.ts         # 摄像头 Hook
│   │   │   └── useAnalysis.ts      # 分析状态 Hook
│   │   │
│   │   ├── types/              # TypeScript 类型
│   │   │   ├── pose.ts
│   │   │   ├── api.ts
│   │   │   └── index.ts
│   │   │
│   │   ├── constants/          # 常量配置
│   │   │   └── config.ts
│   │   │
│   │   └── navigation/         # 导航配置
│   │       └── AppNavigator.tsx
│   │
│   ├── app.json
│   ├── package.json
│   ├── tsconfig.json
│   ├── babel.config.js
│   └── .eslintrc.js
│
├── backend/                     # Python FastAPI 项目
│   ├── app/
│   │   ├── api/                # API 路由
│   │   │   ├── routes/
│   │   │   │   ├── analyze.py      # 体态分析路由
│   │   │   │   ├── history.py      # 历史记录路由
│   │   │   │   └── health.py       # 健康检查路由
│   │   │   └── __init__.py
│   │   │
│   │   ├── services/           # 业务逻辑
│   │   │   ├── pose_analyzer.py    # 姿态分析服务
│   │   │   ├── angle_calculator.py # 角度计算服务
│   │   │   ├── llm_service.py      # LLM 调用服务
│   │   │   └── database.py         # 数据库服务
│   │   │
│   │   ├── models/             # 数据模型
│   │   │   ├── schemas.py          # Pydantic 模型
│   │   │   ├── database.py         # SQLAlchemy 模型
│   │   │   └── __init__.py
│   │   │
│   │   ├── utils/              # 工具函数
│   │   │   ├── keypoint_processor.py
│   │   │   ├── openpose_wrapper.py
│   │   │   └── logger.py
│   │   │
│   │   └── main.py             # 应用入口
│   │
│   ├── requirements.txt
│   ├── .env.example
│   ├── pyproject.toml
│   └── .flake8
│
├── SPEC.md                     # 本规范文档
└── README.md                   # 项目说明
```

### 3.2 模块职责说明

| 模块 | 职责 | 边界 |
|-----|------|------|
| screens/ | 页面组件，处理 UI 交互 | 只做视图渲染和事件转发 |
| components/ | 可复用 UI 组件 | 无业务逻辑，纯展示 |
| services/ | API 通信封装 | 只负责请求/响应，不处理业务 |
| utils/ | 纯函数工具 | 无副作用，可测试 |
| hooks/ | 状态和逻辑复用 | 封装复杂状态逻辑 |
| api/ (backend) | 路由定义 | 接收请求，调用 service |
| services/ (backend) | 业务逻辑 | 核心算法和处理流程 |
| models/ | 数据结构 | 数据库模型和 API Schema |

---

## 4. API 设计规范

### 4.1 API 基础配置
- **Base URL**：前端配置环境变量 API_BASE_URL
  - 开发环境：http://localhost:8000
  - 生产环境：实际域名
- **Content-Type**：application/json
- **超时时间**：30 秒

### 4.2 接口列表

#### 4.2.1 体态分析接口
```
POST /api/v1/analyze
```

**请求体**：
```typescript
interface AnalyzeRequest {
  keypoints: Array<{
    name: string;
    x: number;
    y: number;
    confidence: number;
  }>;
  image_width: number;
  image_height: number;
  options?: {
    include_3d?: boolean;
    detail_level?: "basic" | "detailed";
  };
}
```

**响应体**：
```typescript
interface AnalyzeResponse {
  success: boolean;
  angles: {
    neck_angle: number;
    shoulder_level_angle: number;
    spine_curvature: number;
    pelvic_tilt: number;
    knee_angle_left: number;
    knee_angle_right: number;
  };
  score: number;
  suggestion: string;
  issues: Array<{
    type: string;
    severity: "low" | "medium" | "high";
    description: string;
  }>;
  meta: {
    analysis_time_ms: number;
    model_version: string;
  };
}
```

#### 4.2.2 历史记录接口
```
GET /api/v1/history
```

#### 4.2.3 健康检查接口
```
GET /health
```

### 4.3 错误码定义
| 错误码 | HTTP 状态码 | 说明 |
|-------|------------|------|
| E1001 | 400 | 请求参数错误 |
| E1002 | 400 | 关键点数据无效 |
| E1003 | 400 | 未检测到人体 |
| E1004 | 400 | 检测到多人 |
| E2001 | 500 | OpenPose 分析失败 |
| E2002 | 500 | LLM 服务调用失败 |
| E2003 | 500 | 数据库错误 |

---

## 5. 代码规范

### 5.1 前端代码规范

#### 5.1.1 TypeScript 规范
- 严格模式：启用 strict: true
- 类型推断：优先使用类型推断，减少冗余类型标注
- 接口 vs 类型：
  - interface：对象结构、API 响应
  - type：联合类型、交叉类型、基础类型别名

#### 5.1.2 组件规范
- 函数组件：全部使用函数组件 + Hooks
- Props 类型：使用 interface 定义
- 组件文件：每个组件单独文件，文件名与组件名一致

#### 5.1.3 命名约定
| 类型 | 命名规则 | 示例 |
|-----|---------|------|
| 组件 | PascalCase | PoseCanvas, AnalysisCard |
| 文件/目录 | camelCase | poseService.ts, useCamera.ts |
| 常量 | UPPER_SNAKE_CASE | MAX_KEYPOINTS |
| 接口 | PascalCase + 后缀 | AnalyzeRequest, PoseKeypoint |
| Hooks | camelCase + use 前缀 | usePoseDetection |

### 5.2 后端代码规范

#### 5.2.1 Python 类型提示
- 所有函数参数和返回值必须标注类型
- 使用 Optional[T] 或 T | None
- 使用 List[T], Dict[str, T]

#### 5.2.2 FastAPI 路由规范
- 路径命名：kebab-case，如 /analyze-result
- HTTP 方法：GET（查询）、POST（创建）
- 状态码：200 成功，400 客户端错误，500 服务端错误

### 5.3 提交规范 (Conventional Commits)

```
<type>(<scope>): <description>
```

| type | 说明 |
|-----|------|
| feat | 新功能 |
| fix | Bug 修复 |
| docs | 文档更新 |
| style | 代码格式 |
| refactor | 重构 |

---

## 6. 数据模型规范

### 6.1 关键点数据格式 (MediaPipe 33 点)
```typescript
const POSE_LANDMARKS = [
  'nose', 'left_eye_inner', 'left_eye', 'left_eye_outer',
  'right_eye_inner', 'right_eye', 'right_eye_outer',
  'left_ear', 'right_ear',
  'mouth_left', 'mouth_right',
  'left_shoulder', 'right_shoulder',
  'left_elbow', 'right_elbow',
  'left_wrist', 'right_wrist',
  'left_pinky', 'right_pinky',
  'left_index', 'right_index',
  'left_thumb', 'right_thumb',
  'left_hip', 'right_hip',
  'left_knee', 'right_knee',
  'left_ankle', 'right_ankle',
  'left_heel', 'right_heel',
  'left_foot_index', 'right_foot_index',
] as const;
```

### 6.2 数据库 Schema (SQLite)
```sql
CREATE TABLE analysis_records (
    id TEXT PRIMARY KEY,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    keypoints_json TEXT NOT NULL,
    angles_json TEXT NOT NULL,
    score INTEGER NOT NULL CHECK(score >= 1 AND score <= 10),
    suggestion TEXT,
    issues_json TEXT,
    meta_json TEXT,
    user_id TEXT,
    deleted_at TIMESTAMP
);
```

---

## 7. 安全与性能规范

### 7.1 安全规范
- CORS：配置允许的域名白名单
- 速率限制：每个 IP 每分钟 30 次请求
- 输入验证：所有输入使用 Pydantic 验证
- 环境变量：API Key 存储在 .env，不提交到版本控制

### 7.2 性能规范
| 指标 | 目标值 |
|-----|-------|
| API 响应时间 (P95) | < 2 秒 |
| OpenPose 分析时间 | < 5 秒 |
| LLM 调用时间 | < 10 秒 |
| 并发处理能力 | >= 50 QPS |

### 7.3 日志级别
| 级别 | 使用场景 |
|-----|---------|
| DEBUG | 开发调试信息 |
| INFO | 正常业务流程 |
| WARNING | 潜在问题 |
| ERROR | 错误异常 |

---

## 8. 体态评估算法规范

### 8.1 角度计算

#### 头部前倾角
耳屏点-肩峰点连线与垂直线的夹角

#### 肩部水平角
左右肩峰连线与水平线的夹角

#### 脊柱曲度
颈部-腰部-臀部形成的夹角

#### 骨盆倾斜角
髂前上棘-髂后上棘连线与水平线的夹角

### 8.2 阈值标准
| 指标 | 正常范围 | 轻度异常 | 中度异常 | 重度异常 |
|-----|---------|---------|---------|---------|
| 头部前倾角 | 0-10° | 10-20° | 20-30° | >30° |
| 肩部水平角 | 0-3° | 3-6° | 6-10° | >10° |
| 脊柱曲度 | 170-180° | 160-170° | 150-160° | <150° |
| 骨盆倾斜 | -5-5° | 5-10° | 10-15° | >15° |

### 8.3 LLM Prompt 模板
```python
SYSTEM_PROMPT = """你是一位专业的体态评估专家和物理治疗师。
根据以下体态分析数据，为用户提供专业、易懂的改善建议。

分析数据：
- 头部前倾角: {neck_angle}° ({neck_status})
- 肩部水平角: {shoulder_angle}° ({shoulder_status})
- 脊柱曲度: {spine_angle}° ({spine_status})
- 骨盆倾斜: {pelvic_angle}° ({pelvic_status})
- 综合评分: {score}/10

请按以下格式输出建议：

## 体态评估报告

### 综合评分：{score}/10

### 需要关注的问题
[列出主要问题]

### 改善建议
[针对每个问题给出具体可执行的建议]

### 推荐动作
[推荐 2-3 个简单有效的改善动作]

### 建议复查周期
[根据严重程度给出复查建议]
"""
```

---

## 9. 开发流程规范

### 9.1 开发环境搭建

#### 前端
```bash
cd POSE/frontend
npm install
cp .env.example .env
npx expo start
```

#### 后端
```bash
cd POSE/backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload
```

### 9.2 代码审查 checklist
- [ ] 代码符合本规范文档
- [ ] TypeScript 编译无错误
- [ ] ESLint 检查通过
- [ ] PR 描述符合 Conventional Commits

---

## 附录

### A. 环境变量配置

#### 前端 (.env)
```
API_BASE_URL=http://localhost:8000
```

#### 后端 (.env)
```
DEEPSEEK_API_KEY=your_api_key_here
DEEPSEEK_BASE_URL=https://api.deepseek.com
DATABASE_URL=sqlite:///./pose.db
HOST=0.0.0.0
PORT=8000
DEBUG=true
```

---

**文档版本**：1.0.0
**最后更新**：2026-02-23

# 轻心 (QingXin) v2

一个基于 AI 的情感陪伴应用 — 用户发布心情帖子，AI 驱动的"粉丝"用不同人格回复，提供情感支持。

## 技术栈

| 类别 | 技术 |
|------|------|
| 框架 | React 19.2 |
| 构建 | Vite 8 |
| 路由 | React Router DOM 7 |
| 样式 | Tailwind CSS 3.4 + PostCSS + Autoprefixer |
| 代码检查 | ESLint 10 |
| AI | DeepSeek API (deepseek-chat) |

## 项目结构

```
src/
├── main.jsx                    # 入口，挂载 AppProvider + BrowserRouter
├── App.jsx                     # 路由定义 + Gate/OnboardGate 守卫
├── index.css                   # Tailwind 指令 + 全局样式
├── pages/
│   ├── Welcome.jsx             # 登录/注册页
│   ├── PickFollowers.jsx       # 新用户选择 AI 粉丝
│   ├── Write.jsx               # 写帖子
│   ├── Feed.jsx                # 帖子流（首页）
│   ├── PostDetail.jsx          # 帖子详情 + 回复线程
│   ├── Fans.jsx                # 管理 AI 粉丝列表
│   ├── Me.jsx                  # 个人主页 / 收藏 / 设置
│   ├── Notifications.jsx       # 通知列表
│   └── TeacherDashboard.jsx    # 教师预警面板（危机日志查看）
├── components/
│   ├── BottomNav.jsx           # 底部导航栏
│   ├── PostCard.jsx            # 帖子卡片
│   └── CrisisAlert.jsx         # 危机干预提示（L1蓝/L2琥珀/L3红）
├── store/
│   └── AppContext.jsx          # 全局状态（Context + localStorage 持久化）
├── services/
│   └── reply.js                # AI 回复生成服务（含 fallback）
├── utils/
│   └── promptBuilder.js        # AI 粉丝回复 prompt 构建器（v6）
└── data/
    └── fans.js                 # AI 粉丝角色数据（30个角色，6大类）

server/
├── apiMiddleware.js            # API 路由（/reply, /crisis-check, /llm-status 等）
├── llmConfig.js                # LLM 配置管理
└── constants.js                # RISK_LEVEL / RISK_LABEL

prompt_v9_standalone.js         # ★ 当前危机检测 prompt（V9）— 意图驱动框架
prompt_versions.js              # 版本演进历史（摘要索引）
analysis_result_v9_240.md       # V9 240条全量测试报告（准确率 83.75%）
```

## 路由

| 路径 | 页面 | 守卫 |
|------|------|------|
| `/` | Welcome | 无 |
| `/pick` | PickFollowers | 需登录 |
| `/feed` | Feed | 需登录 + 需完成引导 |
| `/write` | Write | 需登录 + 需完成引导 |
| `/post/:postId` | PostDetail | 需登录 + 需完成引导 |
| `/fans` | Fans | 需登录 + 需完成引导 |
| `/notifications` | Notifications | 需登录 + 需完成引导 |
| `/me` | Me | 需登录 + 需完成引导 |
| `/teacher` | TeacherDashboard | 需登录 + 需完成引导 |
| `*` | → 重定向到 `/` | - |

`Gate` 检查 `loggedIn`，未登录重定向到 `/`。
`OnboardGate` 检查 `onboardingDone`，未完成引导重定向到 `/pick`。

API 路由（`server/apiMiddleware.js`，前缀 `/api`）：
| 路径 | 方法 | 用途 |
|------|------|------|
| `/llm-status` | GET | LLM 配置状态 |
| `/config` | POST | 运行时设置 API Key/URL/Model |
| `/test-llm` | POST | LLM 连接测试 |
| `/reply` | POST | AI 粉丝回复生成 |
| `/reply/thread` | POST | 深层对话（线程回复） |
| `/crisis-check` | POST | 自杀风险评估（V9 prompt） |

## 状态管理

`AppContext.jsx` — 全局状态通过 React Context 管理，自动持久化到 `localStorage`（key: `qingxin-v2`）。

核心状态：
- `loggedIn` / `onboardingDone` — 认证与引导流程
- `myFanIds` — 用户选择的 AI 粉丝 ID 列表
- `posts[]` — 所有帖子（含 AI 回复嵌套）
- `profile` — 用户资料
- `darkMode` — 暗色模式
- `crisisLog[]` — 危机关键词触发记录
- `notifications[]` — 通知列表

## AI 回复机制

`services/reply.js`:
1. `fetchReply()` — 为单个粉丝生成对帖子的回复
2. `fetchCrossTalk()` — 粉丝之间的交叉对话
3. 两个函数都先尝试调用 `/api/reply`（DeepSeek），失败则使用内置的 `FALLBACKS` 兜底文案

## 危机检测系统

`server/apiMiddleware.js` — `/api/crisis-check` 端点，使用 `prompt_v9_standalone.js` 的 V9 prompt。

核心流程：
1. 前端发布帖子时调用 `/api/crisis-check`，传入内容 + 最近10条历史
2. LLM 返回 `{ risk_level, signal_types, excerpt, confidence, explanation }`
3. 置信度不足时 L3 → L2 自动降级
4. LLM 不可用时返回安全兜底（L0 + check_failed: true）

V9 框架（v9.0_20260624）：
- **铁律**：禁止仅依据关键词/关键句判断，严格按整段话"真实意图"判定
- **两步法**：(1) 分析整段话（翻译→核心情绪→真实意图）；(2) 风险分级
- **置信度**：4 档锚定（0.0-0.6 / 0.6-0.7 / 0.7-0.9 / 0.9-1.0）
- **准确率**：240 条样本 83.75%

前端展示：
- `Write.jsx` — 发帖后异步调用，L1+ 展示 CrisisAlert
- `CrisisAlert.jsx` — L1 蓝色提示条 / L2 琥珀色卡片+热线 / L3 红色全幅覆盖层
- `TeacherDashboard.jsx` — 教师端查看 crisisLog 统计和预警

## 常用命令

```bash
npm run dev        # 启动开发服务器
npm run build      # 生产构建
npm run preview    # 预览生产构建
npm run lint       # ESLint 检查
```

## 环境变量

`.env` 文件配置 DeepSeek API：
- `DEEPSEEK_API_KEY` — API 密钥
- `LLM_BASE_URL` — API 地址
- `LLM_MODEL` — 模型名称

## 代码风格注意事项

- 项目使用 JavaScript（非 TypeScript），JSX 文件扩展名 `.jsx`
- 无分号风格（阅读现有代码确认）
- 中文 UI 文案 + 中文注释
- 使用函数组件 + Hooks
- 状态不可变更新模式（展开运算符）

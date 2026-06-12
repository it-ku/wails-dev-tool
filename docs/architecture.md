# 整体架构设计

## 技术栈

| 层次 | 技术 | 版本 | 说明 |
|------|------|------|------|
| 桌面框架 | Wails | v3.x | Go + WebView 桌面应用框架 |
| 前端框架 | React | 19.x | UI 框架 |
| 语言 | TypeScript | ~6.x | 类型安全 |
| 样式 | TailwindCSS | v4.x | 原子化 CSS |
| 组件库 | shadcn/ui | latest | 基于 Radix UI 的组件 |
| 代码编辑器 | Monaco Editor | latest | VS Code 同款编辑器，支持折叠、语法高亮 |
| 路由 | React Router | v7.x | SPA 路由管理 |
| 加密库 | crypto-js | ^4.x | AES/MD5/SHA/HMAC |
| UUID 库 | uuid | ^11.x | UUID v4/v7 生成 |
| 通知 | Sonner | latest | Toast 通知 |
| 后端语言 | Go | 1.25.x | Wails 服务端 |

## 项目目录结构

```
wails3-dev-tool/
├── docs/                          # 📄 项目文档（本目录）
├── frontend/
│   ├── public/
│   └── src/
│       ├── main.tsx               # 应用入口
│       ├── App.tsx                # 根组件（路由配置）
│       ├── index.css              # 全局样式 & 设计 Token
│       ├── components/
│       │   ├── ui/                # shadcn 基础组件
│       │   ├── theme-provider.tsx # 主题提供者（已有）
│       │   ├── layout/
│       │   │   ├── Sidebar.tsx    # 左侧导航栏
│       │   │   ├── ToolLayout.tsx # 工具页通用布局容器
│       │   │   └── AppShell.tsx   # 整体外壳（Sidebar + 内容区）
│       │   ├── editor/
│       │   │   └── MonacoEditor.tsx  # Monaco 封装组件
│       │   └── common/
│       │       ├── CopyButton.tsx    # 一键复制按钮
│       │       ├── ResultList.tsx    # 批量结果列表
│       │       └── SectionCard.tsx   # 工具区块卡片
│       ├── pages/                 # 路由页面（每个工具一个页面）
│       │   ├── JsonToolPage.tsx
│       │   ├── EncodeToolPage.tsx
│       │   ├── UuidToolPage.tsx
│       │   ├── CryptoToolPage.tsx
│       │   ├── IdCardToolPage.tsx
│       │   └── BankCardToolPage.tsx
│       ├── lib/
│       │   ├── utils.ts           # 工具函数（cn、clipboard 等）
│       │   ├── json-utils.ts      # JSON 处理逻辑
│       │   ├── encode-utils.ts    # 编码解码逻辑
│       │   ├── crypto-utils.ts    # 加密解密逻辑
│       │   ├── uuid-utils.ts      # UUID 生成逻辑
│       │   ├── idcard-utils.ts    # 身份证生成逻辑
│       │   └── bankcard-utils.ts  # 银行卡生成逻辑
│       ├── data/
│       │   ├── regions.ts         # 全国省市区行政区划代码
│       │   └── banks.ts           # 银行 BIN 前缀数据
│       └── hooks/
│           ├── useClipboard.ts    # 剪贴板 Hook
│           └── useMonaco.ts       # Monaco 初始化 Hook
├── main.go                        # Wails 入口
├── greetservice.go                # 示例服务（保留）
├── go.mod
└── go.sum
```

## 路由设计

使用 `react-router-dom` v7，采用 Hash 路由（桌面 App 无服务端）：

```
/#/                    -> 重定向到 /#/json
/#/json                -> JSON 处理工具
/#/encode              -> 编码解码工具
/#/uuid                -> UUID 生成工具
/#/crypto              -> 加密解密工具
/#/idcard              -> 身份证号生成
/#/bankcard            -> 银行卡号生成
```

## 应用布局

```
┌─────────────────────────────────────────────────────────┐
│  [标题栏 - macOS 无边框 inset 模式]                       │
├──────────┬──────────────────────────────────────────────┤
│          │                                              │
│  侧边栏   │              内容区域                        │
│  Sidebar │           Tool Content Area                  │
│          │                                              │
│  图标    │   ┌─────────────────────────────────────┐   │
│  +文字   │   │  工具标题 + 描述                      │   │
│          │   ├─────────────────────────────────────┤   │
│  宽度    │   │                                     │   │
│  220px   │   │     具体工具 UI 内容                  │   │
│          │   │                                     │   │
│          │   └─────────────────────────────────────┘   │
│          │                                              │
└──────────┴──────────────────────────────────────────────┘
```

## 前后端职责划分

| 功能 | 实现层 | 原因 |
|------|------|------|
| JSON 格式化/校验 | 前端 JS | 浏览器原生 JSON API 即可 |
| Base64/URL 编码 | 前端 JS | 浏览器原生 API |
| UUID 生成 | 前端 JS（uuid 库） | 纯算法，无需后端 |
| MD5/SHA/AES/HMAC | 前端 JS（crypto-js） | 安全：数据不离开本机 |
| 身份证号生成 | 前端 JS | Luhn-like 加权算法纯前端可实现 |
| 银行卡号生成 | 前端 JS | Luhn 算法纯前端可实现 |
| 窗口/系统 | Go（Wails） | 桌面功能需要 |

## 数据流

```
用户操作 → React 组件（useState/useReducer）
         → lib/ 工具函数（纯函数，无副作用）
         → 结果显示到组件
         → 用户可复制到剪贴板（useClipboard hook）
```

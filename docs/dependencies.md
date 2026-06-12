# 依赖清单与安装说明

## 前端依赖

### 需要新增的依赖

```bash
cd frontend

# 路由
bun add react-router-dom

# 代码编辑器（Monaco Editor）
bun add @monaco-editor/react monaco-editor

# 加密库
bun add crypto-js
bun add -D @types/crypto-js

# UUID 生成
bun add uuid
bun add -D @types/uuid

# JSON 工具
bun add jsonpath-plus jsonc-parser

# Toast 通知（Sonner - shadcn 推荐）
bun add sonner

# 类型定义
bun add -D @types/jsonpath-plus
```

### 一次性安装命令

```bash
cd /Users/xj/WorkAi/ainiok/wails3-dev-tool/frontend

bun add react-router-dom @monaco-editor/react monaco-editor crypto-js uuid jsonpath-plus jsonc-parser sonner

bun add -D @types/crypto-js @types/uuid @types/jsonpath-plus
```

### shadcn 组件（需通过 shadcn CLI 安装）

```bash
cd frontend

# 基础 UI 组件
bunx shadcn add tabs
bunx shadcn add select
bunx shadcn add slider
bunx shadcn add badge
bunx shadcn add separator
bunx shadcn add tooltip
bunx shadcn add scroll-area
bunx shadcn add toast      # 或使用 sonner
bunx shadcn add switch
bunx shadcn add label
bunx shadcn add input
bunx shadcn add textarea
```

### 已有依赖（无需安装）

| 包名 | 用途 | 状态 |
|------|------|------|
| `react` | 前端框架 | ✅ 已安装 |
| `react-dom` | DOM 渲染 | ✅ 已安装 |
| `typescript` | 类型系统 | ✅ 已安装 |
| `tailwindcss` v4 | 样式 | ✅ 已安装 |
| `shadcn` | 组件库 | ✅ 已安装 |
| `lucide-react` | 图标 | ✅ 已安装 |
| `@fontsource-variable/inter` | 字体 | ✅ 已安装 |
| `clsx` + `tailwind-merge` | 样式工具 | ✅ 已安装 |
| `tw-animate-css` | 动画 | ✅ 已安装 |

## Go 后端依赖

本期功能全部在前端实现，无需新增 Go 依赖。

保留现有：
- `github.com/wailsapp/wails/v3` - 桌面框架

## 版本锁定（参考）

| 包名 | 建议版本 |
|------|---------|
| `react-router-dom` | ^7.x |
| `@monaco-editor/react` | ^4.x |
| `monaco-editor` | ^0.52.x |
| `crypto-js` | ^4.x |
| `uuid` | ^11.x |
| `jsonpath-plus` | ^10.x |
| `jsonc-parser` | ^3.x |
| `sonner` | ^2.x |

## 安装顺序说明

1. 先安装 npm 包（`bun add ...`）
2. 再安装 shadcn 组件（`bunx shadcn add ...`）
3. shadcn 组件依赖 radix-ui，会自动安装

## 打包体积估算

| 包 | gzip 后大小 |
|----|-----------|
| Monaco Editor | ~300 KB |
| crypto-js | ~50 KB |
| uuid | ~5 KB |
| react-router-dom | ~30 KB |
| 省市区数据 | ~30 KB |
| 银行 BIN 数据 | ~20 KB |
| 其他工具库 | ~20 KB |
| **合计新增** | **~455 KB** |

> Monaco Editor 是体积最大的依赖，但提供了专业级代码编辑体验（折叠、语法高亮、元素计数），值得引入。

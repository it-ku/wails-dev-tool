# 开发指南

## 环境要求

| 工具 | 版本 | 说明 |
|------|------|------|
| Go | 1.25+ | 后端语言 |
| Bun | 1.x | 前端包管理器 |
| Node.js | 20+ | 前端运行时 |
| Wails CLI | v3.x | 桌面应用框架 |
| macOS | 13+ | 目标平台 |

## 开发启动

### 方式一：Wails 开发模式（推荐）

```bash
# 在项目根目录
wails3 dev
```

这将同时启动：
- Go 后端（Wails 服务）
- Vite 开发服务器（前端热更新）

### 方式二：仅启动前端（快速调试）

```bash
cd frontend
bun dev
# 浏览器访问 http://localhost:5173
```

> 注意：在纯前端模式下，Wails API（如 `@wailsio/runtime`）不可用，但本工具箱功能均不依赖 Wails API，可正常调试。

## 构建发布

```bash
# 构建 macOS 应用
wails3 build

# 输出在 build/bin/wails3-dev-tool.app
```

## 开发规范

### 文件命名

| 类型 | 命名规范 | 示例 |
|------|---------|------|
| 组件文件 | PascalCase | `JsonToolPage.tsx` |
| 工具库文件 | kebab-case | `json-utils.ts` |
| 数据文件 | kebab-case | `regions.ts` |
| CSS 文件 | kebab-case | `index.css` |

### 组件规范

```typescript
// 每个页面组件使用这个模板
import { ToolLayout } from '@/components/layout/ToolLayout';

export function JsonToolPage() {
  return (
    <ToolLayout
      title="JSON 处理工具"
      description="格式化、压缩、校验、转换 JSON 数据"
      icon={/* Lucide icon */}
    >
      {/* 工具内容 */}
    </ToolLayout>
  );
}
```

### 工具库规范

```typescript
// lib/xxx-utils.ts
// 所有函数必须是纯函数（无副作用）
// 返回值包含 error 字段，不抛出异常

export function someOperation(input: string): {
  result: string;
  error: string | null;
} {
  try {
    // ...
    return { result: '...', error: null };
  } catch (e) {
    return { result: '', error: (e as Error).message };
  }
}
```

### 状态管理规范

- 使用 `useState` + `useReducer` 处理组件内状态
- 无需引入 Redux/Zustand（工具间状态不共享）
- 用户配置可使用 `localStorage` 持久化

## 开发顺序

### Phase 1 - 基础框架（~2h）

1. 安装所有依赖（见 [dependencies.md](./dependencies.md)）
2. 配置 React Router（HashRouter）
3. 开发 `AppShell.tsx`（外壳布局）
4. 开发 `Sidebar.tsx`（侧边导航）
5. 开发 `ToolLayout.tsx`（工具页通用布局）
6. 封装 `MonacoEditor.tsx`
7. 封装 `CopyButton.tsx`

### Phase 2 - JSON 工具（~3h）

1. `lib/json-utils.ts` - 核心逻辑
2. `hooks/useJsonDecorations.ts` - 元素计数装饰
3. `pages/JsonToolPage.tsx` - 页面实现

### Phase 3 - 编码工具（~1.5h）

1. `lib/encode-utils.ts`
2. `pages/EncodeToolPage.tsx`

### Phase 4 - UUID 工具（~1h）

1. `lib/uuid-utils.ts`
2. `pages/UuidToolPage.tsx`

### Phase 5 - 加密工具（~2h）

1. `lib/crypto-utils.ts`
2. `pages/CryptoToolPage.tsx`

### Phase 6 - 身份证工具（~3h）

1. `data/regions.ts` - 全量省市区数据
2. `lib/idcard-utils.ts`
3. `pages/IdCardToolPage.tsx`

### Phase 7 - 银行卡工具（~2h）

1. `data/banks.ts` - BIN 数据
2. `lib/bankcard-utils.ts`
3. `pages/BankCardToolPage.tsx`

### Phase 8 - 收尾（~1h）

1. 整体样式调优（深色/浅色模式）
2. Toast 通知接入
3. 窗口配置优化（main.go）
4. 构建测试

**预计总工时：~15 小时**

## 常见问题

### Monaco Editor 在 Wails 中的注意事项

Monaco Editor 需要 Web Worker，Vite 配置需调整：

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    include: ['monaco-editor'],
  },
  worker: {
    format: 'es',
  },
});
```

### 大体积数据文件（regions.ts）

省市区数据约 200KB，为避免影响首屏加载，可考虑：
- **方案A**：直接内联（简单，~30KB gzip）
- **方案B**：动态 `import()` 懒加载（首屏更快）

推荐方案A，因为身份证工具数据必须完整，且 gzip 后体积可接受。

### crypto-js 与 TypeScript

`crypto-js` 的类型声明需要单独安装：
```bash
bun add -D @types/crypto-js
```

### 路由 Hash vs History

本项目使用 `HashRouter`（`/#/json`）而非 `BrowserRouter`：
- Wails 使用 `embed.FS` 提供文件，不支持 History API fallback
- HashRouter 无需服务端配置，开箱即用

## 类型检查与构建验证

```bash
# 类型检查（不生成文件）
cd frontend && bun run typecheck

# 构建验证
cd frontend && bun run build

# 格式化代码
cd frontend && bun run format
```

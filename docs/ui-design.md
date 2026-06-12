# UI 交互设计规范

## 设计语言

沿用项目已有的橙色系主色调（oklch primary），融合以下设计风格：
- **现代扁平 + 轻微玻璃拟态**（glassmorphism）
- **深色模式优先**（已有 ThemeProvider 支持）
- **微动效**（悬停、点击、加载反馈）

## 色彩系统

已在 `index.css` 中定义，无需修改，使用 oklch 色彩空间：

| Token | 用途 |
|-------|------|
| `--primary` | 主色（橙色系），操作按钮、高亮 |
| `--background` | 页面背景 |
| `--card` | 卡片背景 |
| `--muted` | 次要背景（输入区域） |
| `--border` | 边框 |
| `--muted-foreground` | 提示文字 |

## 侧边栏 (Sidebar) 设计

```
┌──────────────┐
│  🛠️ DevTools │  ← Logo + 应用名
├──────────────┤
│  ━━━━━━━━━  │  ← 分隔线
│             │
│  {} JSON    │  ← 选中状态：左边框高亮 + 背景填充
│  ⧉ 编码     │
│  🔑 UUID    │
│  🔒 加密    │
│  🪪 身份证  │
│  💳 银行卡  │
│             │
├──────────────┤
│  ☀️/🌙 主题  │  ← 底部主题切换
└──────────────┘
```

### 侧边栏样式规范
- 宽度：`220px`，固定不可调节
- 图标：Lucide React 图标库（已安装）
- 菜单项高度：`44px`
- 选中状态：左侧 `3px` 橙色边框 + 轻微背景填充
- 悬停动效：`transition-colors 150ms`

## 工具页通用布局 (ToolLayout)

```
┌─────────────────────────────────────┐
│  工具标题  工具描述文字               │  ← 页头（带图标）
├─────────────────────────────────────┤
│                                     │
│     工具具体内容区域                  │  ← 各工具自定义
│                                     │
└─────────────────────────────────────┘
```

## Monaco 编辑器集成规范

### 用途
- JSON 工具：输入区 + 输出区各一个编辑器实例
- 不在其他工具中使用（其他工具用 Textarea 即可）

### 配置要求

```typescript
const MONACO_OPTIONS: MonacoEditorProps['options'] = {
  // 折叠支持
  folding: true,
  foldingStrategy: 'indentation',  // JSON 按缩进折叠
  showFoldingControls: 'always',    // 始终显示折叠箭头

  // 元素个数展示（通过自定义装饰实现）
  // 在数组/对象后显示 "// 3 items" 注释装饰

  // 基础配置
  language: 'json',
  minimap: { enabled: false },
  lineNumbers: 'on',
  wordWrap: 'on',
  scrollBeyondLastLine: false,
  automaticLayout: true,
  fontSize: 13,
  fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
  fontLigatures: true,
  theme: 'vs-dark',  // 跟随应用主题切换

  // 只读模式（输出区）
  readOnly: false,  // 输出区设为 true
}
```

### 元素计数装饰器实现思路

在 JSON 格式化完成后，遍历 AST 节点，对以下节点末行添加内联装饰（`IModelDeltaDecoration`）：

```
{              ← 对象
  "key": "val"
}  // 1 item  ← 注入装饰文字

[              ← 数组
  1, 2, 3
]  // 3 items ← 注入装饰文字
```

实现方式：使用 Monaco 的 `editor.deltaDecorations()` 或 `editor.createDecorationsCollection()` API。

## 通用交互模式

### 操作按钮
- 主要操作：实色按钮（Primary）
- 次要操作：轮廓按钮（Outline）
- 危险操作：红色按钮（Destructive）
- 复制按钮：成功后 1.5s 显示 ✓ 再恢复

### Toast 通知（Sonner）
```typescript
toast.success('已复制到剪贴板')
toast.error('JSON 格式错误：' + errorMessage)
toast.info('已生成 50 个 UUID')
```

### 加载态
- 批量生成时显示 `loading` 状态的按钮（旋转图标）
- 时间超过 200ms 才显示（防抖）

### 空状态
- 编辑器/输出区为空时，显示提示文字（灰色，居中）

## 响应式设计

本应用为桌面端，最小窗口尺寸：`1024 × 680px`。

布局不做移动端适配，但内容区应能适应窗口拉伸：
- 侧边栏：固定宽度
- 内容区：`flex-1`，自适应剩余宽度
- Monaco 编辑器：使用 `automaticLayout: true`

## 字体

- UI 字体：`Inter Variable`（已通过 `@fontsource-variable/inter` 引入）
- 代码字体：JetBrains Mono（通过 Monaco 编辑器配置，Monaco 自带 fallback）

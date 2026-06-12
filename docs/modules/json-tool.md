# JSON 处理工具 - 详细设计

## 功能列表

| 功能 | 描述 |
|------|------|
| 格式化（Pretty Print） | 将压缩 JSON 美化，支持自定义缩进（2/4 空格/Tab） |
| 压缩（Minify） | 移除所有空白字符，输出单行 JSON |
| 校验（Validate） | 检测 JSON 语法错误，精确到行列号 |
| JSONPath 查询 | 支持标准 JSONPath 表达式查询数据 |
| JSON → TypeScript Type | 自动推断生成 TS interface 定义 |
| JSON → Go Struct | 自动生成 Go 结构体定义 |
| 元素计数装饰 | 在数组/对象折叠行末尾显示 item 数量 |
| 折叠/展开 | 依赖 Monaco 原生折叠，支持全部折叠/展开快捷键 |

## 页面布局

```
┌─────────────────────────────────────────────────────────────────┐
│  {} JSON 处理工具                                               │
├─────────────────────────────────────────────────────────────────┤
│  [功能 Tab: 格式化 | 压缩 | 校验 | JSONPath | TS类型 | Go结构体] │
├────────────────────────┬────────────────────────────────────────┤
│                        │                                        │
│    输入编辑器           │         输出编辑器                     │
│    （Monaco, 可编辑）   │     （Monaco, 只读 + 带装饰）           │
│                        │                                        │
│    高度: 100% flex      │    高度: 100% flex                     │
│                        │                                        │
├────────────────────────┴────────────────────────────────────────┤
│  [格式化] [压缩] [清空] [交换输入输出]    [复制输出] [下载输出]   │
├─────────────────────────────────────────────────────────────────┤
│  JSONPath 查询区（仅在 JSONPath Tab 显示）                      │
│  $ .store.book[*].author  [查询] 结果: ...                      │
└─────────────────────────────────────────────────────────────────┘
```

## 组件结构

```
JsonToolPage
├── ToolLayout (标题 + 描述)
├── Tabs (功能切换)
│   ├── TabsTrigger × 6
│   └── TabsContent（各功能内容）
├── div.editor-container (flex, gap)
│   ├── MonacoEditor (input, language=json, editable)
│   └── MonacoEditor (output, language=json/typescript/go, readonly)
├── ActionBar (操作按钮行)
│   ├── Button: 格式化
│   ├── Button: 压缩
│   ├── Button: 清空
│   ├── Button: 交换
│   ├── CopyButton (复制输出)
│   └── Button: 下载
└── JsonPathQuery (条件渲染，仅 JSONPath Tab)
    ├── Input (JSONPath 表达式)
    ├── Button: 查询
    └── ResultDisplay
```

## 核心逻辑实现

### `lib/json-utils.ts`

```typescript
/**
 * 格式化 JSON
 */
export function formatJson(input: string, indent: 2 | 4 | '\t' = 2): {
  result: string;
  error: string | null;
} {
  try {
    const parsed = JSON.parse(input);
    return { result: JSON.stringify(parsed, null, indent), error: null };
  } catch (e) {
    return { result: '', error: (e as Error).message };
  }
}

/**
 * 压缩 JSON
 */
export function minifyJson(input: string): {
  result: string;
  error: string | null;
} {
  try {
    const parsed = JSON.parse(input);
    return { result: JSON.stringify(parsed), error: null };
  } catch (e) {
    return { result: '', error: (e as Error).message };
  }
}

/**
 * 校验 JSON，返回错误信息（含行列号）
 */
export function validateJson(input: string): {
  valid: boolean;
  error: string | null;
  line?: number;
  column?: number;
} {
  try {
    JSON.parse(input);
    return { valid: true, error: null };
  } catch (e) {
    const msg = (e as Error).message;
    // 解析 "at line X column Y" 格式（V8 引擎）
    const match = msg.match(/at position (\d+)/);
    // ... 返回位置信息
    return { valid: false, error: msg };
  }
}

/**
 * JSON → TypeScript Interface
 */
export function jsonToTypeScript(input: string, rootName = 'Root'): {
  result: string;
  error: string | null;
}

/**
 * JSON → Go Struct
 */
export function jsonToGoStruct(input: string, rootName = 'Root'): {
  result: string;
  error: string | null;
}

/**
 * JSONPath 查询（使用 jsonpath-plus 库）
 */
export function queryJsonPath(json: string, path: string): {
  result: unknown;
  error: string | null;
}
```

### Monaco 元素计数装饰器

```typescript
// hooks/useJsonDecorations.ts
export function useJsonDecorations(editor: monaco.editor.IStandaloneCodeEditor | null) {
  useEffect(() => {
    if (!editor) return;

    const model = editor.getModel();
    if (!model) return;

    // 解析 JSON AST，找到所有数组和对象节点
    const text = model.getValue();
    const decorations: monaco.editor.IModelDeltaDecoration[] = [];

    try {
      // 使用 jsonc-parser 解析，获取位置信息
      const parsed = parseJsonWithPositions(text);

      parsed.forEach(node => {
        if (node.type === 'array' || node.type === 'object') {
          const count = node.children?.length ?? 0;
          const label = node.type === 'array'
            ? `// ${count} item${count !== 1 ? 's' : ''}`
            : `// ${count} key${count !== 1 ? 's' : ''}`;

          // 获取关闭括号所在行
          const endPos = model.getPositionAt(node.offset + node.length - 1);

          decorations.push({
            range: new monaco.Range(endPos.lineNumber, endPos.column, endPos.lineNumber, endPos.column),
            options: {
              after: {
                content: `  ${label}`,
                inlineClassName: 'json-count-decoration',
              }
            }
          });
        }
      });
    } catch { /* 忽略解析错误 */ }

    const collection = editor.createDecorationsCollection(decorations);
    return () => collection.clear();
  }, [editor]);
}
```

### 需额外安装的库

```bash
bun add jsonpath-plus jsonc-parser
bun add @types/jsonpath-plus
```

## 状态管理

```typescript
interface JsonToolState {
  input: string;
  output: string;
  activeTab: 'format' | 'minify' | 'validate' | 'jsonpath' | 'typescript' | 'golang';
  indent: 2 | 4 | 'tab';
  jsonPathExpr: string;
  error: string | null;
}
```

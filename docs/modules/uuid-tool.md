# UUID 生成工具 - 详细设计

## 功能列表

| 功能 | 描述 |
|------|------|
| UUID v4 生成 | 随机 UUID（最常用） |
| UUID v7 生成 | 基于时间戳的有序 UUID（适合数据库主键） |
| 批量生成 | 1 ~ 1000 个，可配置数量 |
| 大小写切换 | 全大写 / 全小写 |
| 连字符开关 | 有/无 `-` 分隔符 |
| 花括号包裹 | 可选 `{UUID}` 格式 |
| 自定义前缀 | 可添加自定义前缀，如 `user_` → `user_xxxxxxxx...` |
| 一键复制全部 | 复制所有生成结果（换行分隔） |
| 单行复制 | 每行右侧复制按钮 |

## 页面布局

```
┌────────────────────────────────────────────────────────────┐
│  🔑 UUID 生成器                                            │
├─────────────────────────┬──────────────────────────────────┤
│                         │                                  │
│    配置面板              │       生成结果列表               │
│                         │                                  │
│  版本: [v4] [v7]        │  ┌──────────────────────┬────┐  │
│                         │  │  uuid-xxxx-...        │ 📋 │  │
│  数量: [━━━━━●━━] 10    │  ├──────────────────────┼────┤  │
│         [  10  ]        │  │  uuid-xxxx-...        │ 📋 │  │
│                         │  ├──────────────────────┼────┤  │
│  格式:                  │  │  uuid-xxxx-...        │ 📋 │  │
│  □ 大写                 │  └──────────────────────┴────┘  │
│  □ 无连字符             │                                  │
│  □ 花括号包裹           │                                  │
│                         │  [复制全部] [下载为 .txt]        │
│  前缀: [___________]    │                                  │
│                         │                                  │
│  [生成]                 │                                  │
│                         │                                  │
└─────────────────────────┴──────────────────────────────────┘
```

## 核心逻辑实现

### `lib/uuid-utils.ts`

```typescript
import { v4 as uuidv4, v7 as uuidv7 } from 'uuid';

export interface UuidOptions {
  version: 'v4' | 'v7';
  count: number;
  uppercase: boolean;
  noHyphens: boolean;
  braces: boolean;
  prefix: string;
}

/**
 * 生成单个 UUID
 */
export function generateOne(options: UuidOptions): string {
  let id = options.version === 'v7' ? uuidv7() : uuidv4();

  if (options.noHyphens) {
    id = id.replace(/-/g, '');
  }

  if (options.uppercase) {
    id = id.toUpperCase();
  }

  if (options.braces) {
    id = `{${id}}`;
  }

  return options.prefix ? `${options.prefix}${id}` : id;
}

/**
 * 批量生成 UUID
 */
export function generateBatch(options: UuidOptions): string[] {
  const count = Math.min(Math.max(1, options.count), 1000);
  return Array.from({ length: count }, () => generateOne(options));
}

/**
 * 将结果列表转为可复制文本
 */
export function resultToText(uuids: string[]): string {
  return uuids.join('\n');
}
```

## UUID v4 vs v7 对比

| 特性 | v4 | v7 |
|------|----|----|
| 生成方式 | 完全随机 | 时间戳 + 随机 |
| 可排序性 | ❌ | ✅（按时间顺序） |
| 数据库索引 | 较差（随机写入） | 优秀（顺序写入） |
| 唯一性 | 极高 | 极高 |
| 使用场景 | 通用 ID | 数据库主键、日志 ID |

## 状态管理

```typescript
interface UuidToolState {
  version: 'v4' | 'v7';
  count: number;
  uppercase: boolean;
  noHyphens: boolean;
  braces: boolean;
  prefix: string;
  results: string[];
  isGenerating: boolean;
}
```

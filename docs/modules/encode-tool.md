# 编码解码工具 - 详细设计

## 功能列表

| 编码类型 | 编码 | 解码 | 说明 |
|---------|------|------|------|
| Base64 | ✅ | ✅ | 支持标准 Base64 和 URL Safe Base64 |
| Base64 文件 | ✅ | ✅ | 文件 → Base64 字符串 / Base64 → 文件下载 |
| URL 编码 | ✅ | ✅ | `encodeURIComponent` / `decodeURIComponent` |
| HTML 实体 | ✅ | ✅ | `&amp;` `&lt;` `&gt;` `&quot;` 等 |
| Unicode 转义 | ✅ | ✅ | `\uXXXX` 格式，支持中文 |
| Hex 编码 | ✅ | ✅ | 字符串 → 十六进制 |
| Morse 码 | ✅ | ✅ | 彩蛋功能，英文字符转莫尔斯码 |

## 页面布局

```
┌─────────────────────────────────────────────────────────────────┐
│  ⧉ 编码 / 解码工具                                              │
├─────────────────────────────────────────────────────────────────┤
│  [Tab: Base64 | URL | HTML实体 | Unicode | Hex | Morse]         │
├─────────────────────────────────────────────────────────────────┤
│                      输入区域                                    │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  Textarea（多行输入，monospace 字体）                       │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                 │
│              [↑ 编码] [↓ 解码]  [⇅ 交换]  [清空]              │
│                                                                 │
│                      输出区域                                    │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  Textarea（只读，monospace 字体）          [复制]          │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                 │
│  Base64 特有：[选择文件] → 展示 Base64 / 粘贴 Base64 → [下载]   │
└─────────────────────────────────────────────────────────────────┘
```

## 核心逻辑实现

### `lib/encode-utils.ts`

```typescript
// ── Base64 ────────────────────────────────────────────────────
export function base64Encode(str: string): string {
  return btoa(unescape(encodeURIComponent(str)));
}

export function base64Decode(str: string): string {
  return decodeURIComponent(escape(atob(str)));
}

export function base64UrlEncode(str: string): string {
  return base64Encode(str)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');
}

export function base64UrlDecode(str: string): string {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/');
  const pad = padded.length % 4;
  return base64Decode(pad ? padded + '='.repeat(4 - pad) : padded);
}

// 文件 → Base64
export async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// ── URL 编码 ──────────────────────────────────────────────────
export const urlEncode = encodeURIComponent;
export const urlDecode = decodeURIComponent;

// ── HTML 实体 ─────────────────────────────────────────────────
const HTML_ENTITIES: Record<string, string> = {
  '&': '&amp;', '<': '&lt;', '>': '&gt;',
  '"': '&quot;', "'": '&#39;', '/': '&#x2F;',
};

export function htmlEncode(str: string): string {
  return str.replace(/[&<>"'/]/g, char => HTML_ENTITIES[char]);
}

export function htmlDecode(str: string): string {
  const el = document.createElement('div');
  el.innerHTML = str;
  return el.textContent ?? '';
}

// ── Unicode 转义 ──────────────────────────────────────────────
export function unicodeEncode(str: string): string {
  return Array.from(str)
    .map(char => {
      const code = char.codePointAt(0)!;
      return code > 127
        ? `\\u${code.toString(16).padStart(4, '0').toUpperCase()}`
        : char;
    })
    .join('');
}

export function unicodeDecode(str: string): string {
  return str.replace(/\\u([0-9A-Fa-f]{4})/g,
    (_, hex) => String.fromCodePoint(parseInt(hex, 16)));
}

// ── Hex 编码 ──────────────────────────────────────────────────
export function hexEncode(str: string): string {
  return Array.from(new TextEncoder().encode(str))
    .map(b => b.toString(16).padStart(2, '0'))
    .join(' ');
}

export function hexDecode(hex: string): string {
  const bytes = hex.replace(/\s+/g, '').match(/.{2}/g) ?? [];
  return new TextDecoder().decode(
    new Uint8Array(bytes.map(b => parseInt(b, 16)))
  );
}

// ── Morse 码 ──────────────────────────────────────────────────
const MORSE_MAP: Record<string, string> = {
  'A': '.-', 'B': '-...', 'C': '-.-.', 'D': '-..', 'E': '.',
  // ... 完整映射表
};

export function morseEncode(str: string): string {
  return str.toUpperCase().split('').map(c => MORSE_MAP[c] ?? '?').join(' ');
}
```

## 状态管理

```typescript
interface EncodeToolState {
  activeTab: 'base64' | 'url' | 'html' | 'unicode' | 'hex' | 'morse';
  input: string;
  output: string;
  base64Mode: 'standard' | 'urlsafe';
  error: string | null;
}
```

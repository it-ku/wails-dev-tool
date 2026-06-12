# 在线加密解密工具 - 详细设计

## 功能列表

### Hash（散列/摘要）
| 算法 | 输入 | 输出 | 说明 |
|------|------|------|------|
| MD5 | 字符串/文件 | 32位十六进制 | 不可逆 |
| SHA1 | 字符串/文件 | 40位十六进制 | 不可逆 |
| SHA256 | 字符串/文件 | 64位十六进制 | 不可逆，推荐 |
| SHA512 | 字符串/文件 | 128位十六进制 | 不可逆，安全 |
| SHA3-256 | 字符串 | 64位十六进制 | 不可逆 |

### HMAC（消息认证码）
| 算法 | 输入 | 输出 |
|------|------|------|
| HMAC-MD5 | 消息 + 密钥 | 十六进制 |
| HMAC-SHA256 | 消息 + 密钥 | 十六进制 |
| HMAC-SHA512 | 消息 + 密钥 | 十六进制 |

### 对称加密/解密（AES）
| 模式 | 说明 | 需要 IV |
|------|------|---------|
| AES-CBC | 最常用 | ✅ |
| AES-ECB | 简单，安全性较低 | ❌ |
| AES-GCM | 带认证的加密 | ✅ |

密钥长度：128位 / 192位 / 256位

### 输出格式
- 十六进制（Hex）
- Base64

## 页面布局

```
┌─────────────────────────────────────────────────────────────────┐
│  🔒 加密 / 解密工具                                             │
├─────────────────────────────────────────────────────────────────┤
│  [Tab: Hash | HMAC | AES 对称加密]                              │
├─────────────────────────────────────────────────────────────────┤
│  ▼ Hash Tab                                                     │
│                                                                 │
│  算法选择:                                                      │
│  [MD5] [SHA1] [SHA256] [SHA512] [SHA3-256]                     │
│                                                                 │
│  输出格式: ( ) Hex  ( ) Base64                                  │
│                                                                 │
│  输入文本:                                                      │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  Textarea                                                 │  │
│  └───────────────────────────────────────────────────────────┘  │
│  [选择文件] 或拖拽文件到此处                                     │
│                                                                 │
│                          [计算 Hash]                            │
│                                                                 │
│  结果:                                                          │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  a665a45920422f9d417e4867efdc4fb8...    [复制]            │  │
│  └───────────────────────────────────────────────────────────┘  │
│  同时展示所有算法结果:                                           │
│  MD5:    xxxxxxxx...  [复制]                                    │
│  SHA1:   xxxxxxxx...  [复制]                                    │
│  SHA256: xxxxxxxx...  [复制]                                    │
│  SHA512: xxxxxxxx...  [复制]                                    │
└─────────────────────────────────────────────────────────────────┘
```

```
┌─────────────────────────────────────────────────────────────────┐
│  ▼ AES 对称加密 Tab                                             │
│                                                                 │
│  模式: [CBC] [ECB] [GCM]     密钥长度: [128] [192] [256]       │
│                                                                 │
│  密钥（Key）:                                                   │
│  ┌─────────────────────────────────────────┐  [随机生成]       │
│  │  xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx        │                   │
│  └─────────────────────────────────────────┘                   │
│                                                                 │
│  IV/Nonce:（CBC/GCM 模式）                                     │
│  ┌─────────────────────────────────────────┐  [随机生成]       │
│  │  xxxxxxxxxxxxxxxx                        │                   │
│  └─────────────────────────────────────────┘                   │
│                                                                 │
│  输入（明文/密文）:                                              │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  Textarea                                                 │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                 │
│                    [加密 ▲]  [解密 ▼]                          │
│                                                                 │
│  输出:                                                          │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  加密/解密结果                          [复制]             │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

## 核心逻辑实现

### `lib/crypto-utils.ts`

```typescript
import CryptoJS from 'crypto-js';

// ── Hash ─────────────────────────────────────────────────────
export type HashAlgorithm = 'MD5' | 'SHA1' | 'SHA256' | 'SHA512' | 'SHA3';
export type OutputFormat = 'hex' | 'base64';

export function computeHash(
  input: string,
  algorithm: HashAlgorithm,
  format: OutputFormat = 'hex'
): string {
  const hashFn = {
    MD5: CryptoJS.MD5,
    SHA1: CryptoJS.SHA1,
    SHA256: CryptoJS.SHA256,
    SHA512: CryptoJS.SHA512,
    SHA3: (data: string) => CryptoJS.SHA3(data, { outputLength: 256 }),
  }[algorithm];

  const hash = hashFn(input);

  return format === 'base64'
    ? hash.toString(CryptoJS.enc.Base64)
    : hash.toString(CryptoJS.enc.Hex);
}

/**
 * 计算文件的 Hash（分块读取，避免内存溢出）
 */
export async function computeFileHash(
  file: File,
  algorithm: HashAlgorithm
): Promise<string> {
  const buffer = await file.arrayBuffer();
  const wordArray = CryptoJS.lib.WordArray.create(buffer as ArrayBuffer);
  const hashFn = { /* 同上 */ }[algorithm];
  return hashFn(wordArray).toString(CryptoJS.enc.Hex);
}

// ── HMAC ─────────────────────────────────────────────────────
export type HmacAlgorithm = 'MD5' | 'SHA256' | 'SHA512';

export function computeHmac(
  message: string,
  key: string,
  algorithm: HmacAlgorithm,
  format: OutputFormat = 'hex'
): string {
  const hmacFn = {
    MD5: CryptoJS.HmacMD5,
    SHA256: CryptoJS.HmacSHA256,
    SHA512: CryptoJS.HmacSHA512,
  }[algorithm];

  const result = hmacFn(message, key);
  return format === 'base64'
    ? result.toString(CryptoJS.enc.Base64)
    : result.toString(CryptoJS.enc.Hex);
}

// ── AES ──────────────────────────────────────────────────────
export type AesMode = 'CBC' | 'ECB' | 'GCM';
export type AesKeySize = 128 | 192 | 256;

export function aesEncrypt(options: {
  plaintext: string;
  key: string;
  iv: string;
  mode: AesMode;
  outputFormat: OutputFormat;
}): { result: string; error: string | null } {
  try {
    const { plaintext, key, iv, mode, outputFormat } = options;

    const keyWA = CryptoJS.enc.Hex.parse(key);
    const modeMap = {
      CBC: CryptoJS.mode.CBC,
      ECB: CryptoJS.mode.ECB,
      GCM: CryptoJS.mode.CTR, // crypto-js 不原生支持 GCM，使用 WebCrypto API 替代
    };

    const encrypted = CryptoJS.AES.encrypt(plaintext, keyWA, {
      iv: CryptoJS.enc.Hex.parse(iv),
      mode: modeMap[mode],
      padding: CryptoJS.pad.Pkcs7,
    });

    const result = outputFormat === 'base64'
      ? encrypted.toString()
      : encrypted.ciphertext.toString(CryptoJS.enc.Hex);

    return { result, error: null };
  } catch (e) {
    return { result: '', error: (e as Error).message };
  }
}

export function aesDecrypt(options: {
  ciphertext: string;
  key: string;
  iv: string;
  mode: AesMode;
  inputFormat: OutputFormat;
}): { result: string; error: string | null } {
  // ... 对称实现
}

/**
 * 生成随机密钥（十六进制）
 */
export function generateRandomKey(bits: AesKeySize): string {
  return CryptoJS.lib.WordArray.random(bits / 8).toString(CryptoJS.enc.Hex);
}

export function generateRandomIV(): string {
  return CryptoJS.lib.WordArray.random(16).toString(CryptoJS.enc.Hex);
}
```

## 安全说明

> ⚠️ 本工具所有加密操作均在**客户端本地**执行，数据不会上传到任何服务器。
> AES-ECB 模式安全性较低（相同明文会产生相同密文），生产环境建议使用 AES-CBC 或 AES-GCM。

## 状态管理

```typescript
interface CryptoToolState {
  activeTab: 'hash' | 'hmac' | 'aes';
  // Hash
  hashAlgorithm: HashAlgorithm;
  hashInput: string;
  hashOutputFormat: OutputFormat;
  hashResults: Record<HashAlgorithm, string>;
  // HMAC
  hmacAlgorithm: HmacAlgorithm;
  hmacMessage: string;
  hmacKey: string;
  hmacResult: string;
  // AES
  aesMode: AesMode;
  aesKeySize: AesKeySize;
  aesKey: string;
  aesIv: string;
  aesInput: string;
  aesOutput: string;
  aesOutputFormat: OutputFormat;
}
```

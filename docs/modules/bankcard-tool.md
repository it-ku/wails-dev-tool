# 银行卡号生成工具 - 详细设计

## 银行卡号规则

### 卡号结构（通常16-19位）

```
┌──────────────────┬──────────────────────────────┬─────────┐
│   BIN / IIN       │         账号部分              │  校验码  │
│  (Bank Identifier)│     (Account Number)         │  Luhn   │
│    6 ~ 8 位       │        N 位                  │   1 位   │
└──────────────────┴──────────────────────────────┴─────────┘
```

- **BIN（Bank Identification Number）**：前 6-8 位，标识银行和卡类型
- **账号部分**：随机生成
- **校验码**：最后1位，通过 Luhn 算法计算

### Luhn 算法

```typescript
function luhnCheck(num: string): boolean {
  let sum = 0;
  let alternate = false;
  for (let i = num.length - 1; i >= 0; i--) {
    let digit = parseInt(num[i]);
    if (alternate) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    alternate = !alternate;
  }
  return sum % 10 === 0;
}

function calcLuhnDigit(partialNum: string): number {
  // 计算使完整号码通过 Luhn 校验的最后一位
  for (let d = 0; d <= 9; d++) {
    if (luhnCheck(partialNum + d)) return d;
  }
  return 0;
}
```

## 支持的银行列表

| 银行名称 | 借记卡 BIN（示例） | 信用卡 BIN（示例） | 卡号长度 |
|---------|-----------------|-----------------|---------|
| 工商银行 | 621226, 622200 | 549300, 376968 | 19位（借记）/ 16位（信用） |
| 农业银行 | 622848, 621282 | 545186, 374788 | 19位 / 16位 |
| 中国银行 | 621660, 621785 | 528020, 374788 | 16位 / 16位 |
| 建设银行 | 621700, 436742 | 436742, 558895 | 19位 / 16位 |
| 招商银行 | 622580, 621483 | 545620, 371292 | 16位 / 16位 |
| 浦发银行 | 622516, 621318 | 528020, 404257 | 19位 / 16位 |
| 光大银行 | 622816, 621489 | 528896, 375565 | 16位 / 16位 |
| 中信银行 | 622998, 621081 | 556617, 375516 | 16位 / 16位 |
| 兴业银行 | 622909, 621464 | 543098, 376698 | 16位 / 16位 |
| 民生银行 | 622622, 621032 | 555396, 372273 | 16位 / 16位 |
| 平安银行 | 621581, 623198 | 427010, 376168 | 16位 / 16位 |
| 邮储银行 | 622150, 621799 | - | 19位 |

> 完整 BIN 数据存储在 `data/banks.ts`

## 功能列表

| 功能 | 描述 |
|------|------|
| 银行选择 | 下拉选择银行（含全部主流银行） |
| 卡类型 | 借记卡 / 信用卡 |
| 数量 | 1 ~ 100 个 |
| 批量生成 | 带 Luhn 校验的有效卡号 |
| 归属信息 | 显示每个卡号的银行名称和卡类型 |
| Luhn 校验 | 输入任意卡号，验证是否通过 Luhn 校验 |
| 格式化显示 | 4位一组显示（如 6222 0000 0000 0000 000） |
| 一键复制 | 单条或全部 |

## 页面布局

```
┌────────────────────────────────────────────────────────────────┐
│  💳 银行卡号生成器                                             │
├──────────────────┬─────────────────────────────────────────────┤
│                  │                                             │
│   配置面板        │           生成结果                          │
│                  │                                             │
│  银行:           │  ┌──────────────────────────────┬────────┐  │
│  ┌────────────┐  │  │  6222 0012 3456 7890 123    │  📋   │  │
│  │ 工商银行  ▼│  │  │  🏦 工商银行  💳 借记卡         │        │  │
│  └────────────┘  │  ├──────────────────────────────┼────────┤  │
│                  │  │  6226 0987 6543 2100 000    │  📋   │  │
│  卡类型:         │  │  🏦 工商银行  💳 借记卡         │        │  │
│  [借记卡][信用卡] │  └──────────────────────────────┴────────┘  │
│                  │                                             │
│  数量: [10   ▲▼] │  [复制全部]  [下载 .txt]                    │
│                  │                                             │
│  [生成]          │  ────────────────────────────────────────── │
│                  │                                             │
│                  │  Luhn 校验:                                 │
│                  │  ┌─────────────────────┐  [校验]            │
│                  │  │  输入卡号...         │                    │
│                  │  └─────────────────────┘                    │
│                  │  ✅ 通过 / ❌ 未通过                         │
└──────────────────┴─────────────────────────────────────────────┘
```

## 数据结构

### `data/banks.ts`

```typescript
export interface BankBin {
  bin: string;           // BIN 前缀（6-8位）
  bankName: string;      // 银行名称
  bankCode: string;      // 银行代码（英文）
  cardType: 'debit' | 'credit';  // 借记/信用
  cardLength: number;    // 卡号总长度（16/17/18/19）
  network?: 'UnionPay' | 'Visa' | 'Mastercard' | 'Amex'; // 卡组织
}

export const BANK_BINS: BankBin[] = [
  // 工商银行 - 借记卡
  { bin: '621226', bankName: '工商银行', bankCode: 'ICBC', cardType: 'debit', cardLength: 19, network: 'UnionPay' },
  { bin: '622200', bankName: '工商银行', bankCode: 'ICBC', cardType: 'debit', cardLength: 19, network: 'UnionPay' },
  // 工商银行 - 信用卡
  { bin: '549300', bankName: '工商银行', bankCode: 'ICBC', cardType: 'credit', cardLength: 16, network: 'Mastercard' },
  // ...完整数据约200条
];

// 获取所有银行名称列表（去重）
export function getBankList(): string[]

// 根据银行名称和卡类型获取 BIN 列表
export function getBinsByBank(bankName: string, cardType: 'debit' | 'credit'): BankBin[]
```

## 核心逻辑实现

### `lib/bankcard-utils.ts`

```typescript
import { getBinsByBank, BankBin } from '../data/banks';

/**
 * Luhn 校验
 */
export function luhnCheck(num: string): boolean {
  const digits = num.replace(/\s/g, '').split('').reverse();
  const sum = digits.reduce((acc, d, i) => {
    let n = parseInt(d);
    if (i % 2 === 1) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    return acc + n;
  }, 0);
  return sum % 10 === 0;
}

/**
 * 计算 Luhn 校验位
 */
export function calcLuhnDigit(partialNum: string): number {
  for (let d = 0; d <= 9; d++) {
    if (luhnCheck(partialNum + d)) return d;
  }
  return 0;
}

export interface BankCardOptions {
  bankName: string;
  cardType: 'debit' | 'credit';
  count: number;
}

export interface BankCardResult {
  cardNumber: string;         // 原始卡号（无空格）
  formattedNumber: string;    // 格式化显示（4位一组）
  bankName: string;
  cardType: '借记卡' | '信用卡';
  network: string;
}

/**
 * 生成单个银行卡号
 */
export function generateBankCard(bin: BankBin): BankCardResult {
  const { bin: binPrefix, cardLength, bankName, cardType, network } = bin;

  // 生成账号部分（随机）
  const accountLength = cardLength - binPrefix.length - 1; // 减去BIN长度和校验位
  const account = Array.from({ length: accountLength }, () =>
    Math.floor(Math.random() * 10).toString()
  ).join('');

  const partial = binPrefix + account;
  const checkDigit = calcLuhnDigit(partial);
  const cardNumber = partial + checkDigit;

  // 格式化：每4位一组
  const formatted = cardNumber.replace(/(\d{4})(?=\d)/g, '$1 ');

  return {
    cardNumber,
    formattedNumber: formatted,
    bankName,
    cardType: cardType === 'debit' ? '借记卡' : '信用卡',
    network: network ?? 'UnionPay',
  };
}

/**
 * 批量生成
 */
export function generateBankCards(options: BankCardOptions): BankCardResult[] {
  const bins = getBinsByBank(options.bankName, options.cardType);
  if (bins.length === 0) return [];

  const count = Math.min(100, Math.max(1, options.count));
  return Array.from({ length: count }, () => {
    const bin = bins[Math.floor(Math.random() * bins.length)];
    return generateBankCard(bin);
  });
}
```

## 状态管理

```typescript
interface BankCardToolState {
  bankName: string;
  cardType: 'debit' | 'credit';
  count: number;
  results: BankCardResult[];
  validateInput: string;
  validateResult: { valid: boolean; message: string } | null;
}
```

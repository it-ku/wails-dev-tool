# 身份证号生成工具 - 详细设计

## 中国居民身份证号码规则

标准 18 位身份证号结构：

```
┌──────────────┬────────┬────┬─────────────┐
│  行政区划代码  │ 出生年月日 │ 顺序码 │  校验码   │
│    6 位       │  8 位   │  3 位  │    1 位   │
└──────────────┴────────┴────┴─────────────┘
  110101         19900101   001          X
  ↑↑↑↑↑↑         ↑↑↑↑↑↑↑↑   ↑↑↑          ↑
  省市区          年月日      奇=男偶=女    校验码
```

### 行政区划代码（6位）

- 第1-2位：省级代码（如 11=北京，44=广东）
- 第3-4位：市级代码（如 01=市辖区，22=惠州）
- 第5-6位：区/县级代码（如 01=东城区）

### 顺序码（3位）

- 奇数：男性（001, 003, 005...）
- 偶数：女性（002, 004, 006...）

### 校验码算法（加权求和）

```typescript
const WEIGHTS = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];
const CHECK_CODES = ['1', '0', 'X', '9', '8', '7', '6', '5', '4', '3', '2'];

function calcCheckCode(first17: string): string {
  const sum = first17.split('').reduce((acc, digit, i) =>
    acc + parseInt(digit) * WEIGHTS[i], 0);
  return CHECK_CODES[sum % 11];
}
```

## 功能列表

| 功能 | 描述 |
|------|------|
| 省份选择 | 下拉选择省/直辖市（34个省级行政区） |
| 城市选择 | 根据省份联动，选择地级市 |
| 区县选择 | 根据城市联动，选择区/县（可选"随机"） |
| 年龄范围 | 设置出生年份区间（如 1990 ~ 2000 年）|
| 性别 | 男 / 女 / 随机 |
| 批量生成 | 1 ~ 100 个 |
| 解析展示 | 每个生成的号码展示解析详情（省市区 + 出生日期 + 性别） |
| 校验功能 | 输入任意身份证号，验证格式和校验码 |
| 一键复制 | 复制单条或全部 |

## 页面布局

```
┌────────────────────────────────────────────────────────────────┐
│  🪪 身份证号生成器                                             │
├────────────────┬───────────────────────────────────────────────┤
│                │                                               │
│   配置面板      │            生成结果                           │
│                │                                               │
│  地区选择:     │  ┌─────────────────────────────────────────┐  │
│  ┌──────────┐  │  │  440305 xxxxxxxx 001 X                  │  │
│  │ 广东省   ▼│  │  │  📍广东省深圳市南山区 👤 男 🎂 1990-05-12│  │
│  └──────────┘  │  ├─────────────────────────────────────────┤  │
│  ┌──────────┐  │  │  ...                                    │  │
│  │ 深圳市   ▼│  │  └─────────────────────────────────────────┘  │
│  └──────────┘  │                                               │
│  ┌──────────┐  │  [复制全部]  [下载 .txt]                     │
│  │ 南山区   ▼│  │                                               │
│  └──────────┘  │  ────────────────────────────────────────────  │
│  （可选随机区）  │                                               │
│                │  身份证校验:                                   │
│  年龄范围:      │  ┌─────────────────────────────────┐  [校验]  │
│  [1970] ~ [2000]│  │  输入身份证号码...               │         │
│                │  └─────────────────────────────────┘         │
│  性别:         │  ✅ 有效 / ❌ 无效（显示原因）                  │
│  [男][女][随机] │                                               │
│                │                                               │
│  数量: [10  ▲▼]│                                               │
│                │                                               │
│  [生成]        │                                               │
│                │                                               │
└────────────────┴───────────────────────────────────────────────┘
```

## 数据结构

### `data/regions.ts`

```typescript
// 行政区划数据结构
export interface Region {
  code: string;    // 6位区划代码
  name: string;    // 名称
  level: 1 | 2 | 3; // 1=省, 2=市, 3=区县
  parentCode?: string; // 父级代码
}

// 示例数据
export const REGIONS: Region[] = [
  { code: '110000', name: '北京市', level: 1 },
  { code: '110100', name: '市辖区', level: 2, parentCode: '110000' },
  { code: '110101', name: '东城区', level: 3, parentCode: '110100' },
  // ...
  { code: '440000', name: '广东省', level: 1 },
  { code: '440300', name: '深圳市', level: 2, parentCode: '440000' },
  { code: '440303', name: '罗湖区', level: 3, parentCode: '440300' },
  { code: '440304', name: '福田区', level: 3, parentCode: '440300' },
  { code: '440305', name: '南山区', level: 3, parentCode: '440300' },
  // ...全量数据约 3500 条
];

// 辅助函数
export function getProvinces(): Region[]
export function getCities(provinceCode: string): Region[]
export function getDistricts(cityCode: string): Region[]
```

> 数据来源：民政部公开的行政区划代码，包含 34 个省级、约 340 个市级、约 3100 个区县级。

## 核心逻辑实现

### `lib/idcard-utils.ts`

```typescript
import { REGIONS, getDistricts } from '../data/regions';

// 校验码权重
const WEIGHTS = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];
const CHECK_CODES = ['1', '0', 'X', '9', '8', '7', '6', '5', '4', '3', '2'];

/**
 * 计算第18位校验码
 */
export function calcCheckCode(first17: string): string {
  const sum = first17.split('').reduce(
    (acc, digit, i) => acc + parseInt(digit) * WEIGHTS[i], 0
  );
  return CHECK_CODES[sum % 11];
}

/**
 * 生成随机日期字符串（8位 YYYYMMDD）
 */
function randomDate(minYear: number, maxYear: number): string {
  const year = minYear + Math.floor(Math.random() * (maxYear - minYear + 1));
  const month = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
  // 简化：按月份确定最大天数
  const maxDay = new Date(year, parseInt(month), 0).getDate();
  const day = String(Math.floor(Math.random() * maxDay) + 1).padStart(2, '0');
  return `${year}${month}${day}`;
}

export interface IdCardOptions {
  provinceCode: string;   // 省级代码（前2位）
  cityCode: string;       // 市级代码（前4位）
  districtCode: string;   // 区级代码（6位）或 'random'
  minAge: number;         // 最小年龄
  maxAge: number;         // 最大年龄
  gender: 'male' | 'female' | 'random';
  count: number;
}

export interface IdCardResult {
  id: string;
  province: string;
  city: string;
  district: string;
  birthDate: string;    // YYYY-MM-DD
  gender: '男' | '女';
  age: number;
}

/**
 * 生成一个身份证号
 */
export function generateIdCard(options: IdCardOptions): IdCardResult {
  // 1. 确定区划代码
  let districtCode = options.districtCode;
  if (districtCode === 'random') {
    const districts = getDistricts(options.cityCode);
    districtCode = districts[Math.floor(Math.random() * districts.length)].code;
  }
  const regionCode = districtCode.substring(0, 6);

  // 2. 确定出生日期（根据年龄范围计算年份区间）
  const currentYear = new Date().getFullYear();
  const minYear = currentYear - options.maxAge;
  const maxYear = currentYear - options.minAge;
  const birthDate = randomDate(minYear, maxYear);

  // 3. 顺序码（奇=男，偶=女）
  const gender = options.gender === 'random'
    ? (Math.random() > 0.5 ? 'male' : 'female')
    : options.gender;

  const seqBase = Math.floor(Math.random() * 99) * 2 + (gender === 'male' ? 1 : 0);
  const seq = String(Math.max(1, Math.min(999, seqBase))).padStart(3, '0');

  // 4. 计算校验码
  const first17 = `${regionCode}${birthDate}${seq}`;
  const checkCode = calcCheckCode(first17);

  // 5. 查找地区名称
  const region = REGIONS.find(r => r.code === regionCode);
  const cityRegion = REGIONS.find(r => r.code === options.cityCode.substring(0, 4) + '00');

  const birthYear = parseInt(birthDate.substring(0, 4));
  const birthMonth = parseInt(birthDate.substring(4, 6));
  const birthDay = parseInt(birthDate.substring(6, 8));
  const today = new Date();
  let age = today.getFullYear() - birthYear;
  if (today.getMonth() + 1 < birthMonth ||
    (today.getMonth() + 1 === birthMonth && today.getDate() < birthDay)) {
    age--;
  }

  return {
    id: `${first17}${checkCode}`,
    province: REGIONS.find(r => r.code === options.provinceCode + '0000')?.name ?? '',
    city: cityRegion?.name ?? '',
    district: region?.name ?? '',
    birthDate: `${birthDate.substring(0, 4)}-${birthDate.substring(4, 6)}-${birthDate.substring(6, 8)}`,
    gender: gender === 'male' ? '男' : '女',
    age,
  };
}

/**
 * 批量生成
 */
export function generateIdCards(options: IdCardOptions): IdCardResult[] {
  return Array.from(
    { length: Math.min(100, Math.max(1, options.count)) },
    () => generateIdCard(options)
  );
}

/**
 * 校验身份证号码
 */
export function validateIdCard(id: string): {
  valid: boolean;
  error?: string;
  info?: Omit<IdCardResult, 'id'>;
} {
  if (!/^\d{17}[\dX]$/.test(id)) {
    return { valid: false, error: '格式错误：应为17位数字+1位校验码' };
  }

  const regionCode = id.substring(0, 6);
  const region = REGIONS.find(r => r.code === regionCode);
  if (!region) {
    return { valid: false, error: `行政区划代码 ${regionCode} 无效` };
  }

  const birthDate = id.substring(6, 14);
  const year = parseInt(birthDate.substring(0, 4));
  const month = parseInt(birthDate.substring(4, 6));
  const day = parseInt(birthDate.substring(6, 8));
  const date = new Date(year, month - 1, day);
  if (date.getMonth() + 1 !== month || date.getDate() !== day) {
    return { valid: false, error: `出生日期 ${birthDate} 无效` };
  }

  const expectedCheck = calcCheckCode(id.substring(0, 17));
  if (id[17].toUpperCase() !== expectedCheck) {
    return { valid: false, error: `校验码错误，应为 ${expectedCheck}` };
  }

  return { valid: true };
}
```

## 数据说明

行政区划数据文件 `data/regions.ts` 将内联完整数据（约 200KB），包含：
- 34 个省级行政区
- 约 340 个地级市
- 约 3100 个区县

数据格式为静态 TypeScript 常量数组，编译后包含在前端 bundle 中（gzip 后约 30KB）。

## 状态管理

```typescript
interface IdCardToolState {
  // 配置
  selectedProvince: string;  // 省代码前2位
  selectedCity: string;      // 市代码前4位
  selectedDistrict: string;  // 区代码6位 或 'random'
  minAge: number;            // 默认 18
  maxAge: number;            // 默认 60
  gender: 'male' | 'female' | 'random';
  count: number;             // 默认 10
  // 结果
  results: IdCardResult[];
  // 校验
  validateInput: string;
  validateResult: ReturnType<typeof validateIdCard> | null;
}
```

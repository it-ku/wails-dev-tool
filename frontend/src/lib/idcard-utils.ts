import {
  REGIONS,
  findRegion,
  getCities,
  getDistricts,
  getProvinces,
} from "@/data/regions"
import { clamp } from "@/lib/utils"

const WEIGHTS = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2]
const CHECK_CODES = ["1", "0", "X", "9", "8", "7", "6", "5", "4", "3", "2"]

export type IdCardOptions = {
  provinceCode: string
  cityCode: string
  districtCode: string
  minAge: number
  maxAge: number
  gender: "male" | "female" | "random"
  count: number
}

export type IdCardResult = {
  id: string
  province: string
  city: string
  district: string
  birthDate: string
  gender: "男" | "女"
  age: number
}

export function calcCheckCode(first17: string) {
  const sum = first17
    .split("")
    .reduce((total, digit, index) => total + Number.parseInt(digit, 10) * WEIGHTS[index], 0)
  return CHECK_CODES[sum % 11]
}

export function generateIdCard(options: IdCardOptions): IdCardResult {
  const districts = getDistricts(options.cityCode)
  const district =
    options.districtCode === "random"
      ? districts[randomInt(0, districts.length - 1)]
      : findRegion(options.districtCode)
  if (!district) {
    throw new Error("未找到可用区县")
  }

  const currentYear = new Date().getFullYear()
  const minAge = Math.min(options.minAge, options.maxAge)
  const maxAge = Math.max(options.minAge, options.maxAge)
  const birthDateRaw = randomDate(currentYear - maxAge, currentYear - minAge)
  const selectedGender =
    options.gender === "random"
      ? Math.random() > 0.5
        ? "male"
        : "female"
      : options.gender
  const seqNumber = randomInt(0, 49) * 2 + (selectedGender === "male" ? 1 : 2)
  const first17 = `${district.code}${birthDateRaw}${String(seqNumber).padStart(3, "0")}`
  const id = `${first17}${calcCheckCode(first17)}`
  return parseValidId(id)
}

export function generateIdCards(options: IdCardOptions) {
  const count = clamp(options.count, 1, 100)
  return Array.from({ length: count }, () => generateIdCard(options))
}

export function validateIdCard(idInput: string): {
  valid: boolean
  error?: string
  info?: Omit<IdCardResult, "id">
} {
  const id = idInput.trim().toUpperCase()
  if (!/^\d{17}[\dX]$/.test(id)) {
    return { valid: false, error: "格式错误：应为17位数字 + 1位数字或 X" }
  }
  if (!findRegion(id.slice(0, 6))) {
    return { valid: false, error: `行政区划代码 ${id.slice(0, 6)} 未在内置数据中` }
  }
  if (!isValidBirthDate(id.slice(6, 14))) {
    return { valid: false, error: `出生日期 ${id.slice(6, 14)} 无效` }
  }
  const expected = calcCheckCode(id.slice(0, 17))
  if (id[17] !== expected) {
    return { valid: false, error: `校验码错误，应为 ${expected}` }
  }
  const parsed = parseValidId(id)
  return {
    valid: true,
    info: {
      province: parsed.province,
      city: parsed.city,
      district: parsed.district,
      birthDate: parsed.birthDate,
      gender: parsed.gender,
      age: parsed.age,
    },
  }
}

export function getDefaultIdCardOptions(): IdCardOptions {
  const province = getProvinces()[0]
  const city = getCities(province.code)[0]
  return {
    provinceCode: province.code,
    cityCode: city.code,
    districtCode: "random",
    minAge: 18,
    maxAge: 60,
    gender: "random",
    count: 10,
  }
}

function parseValidId(id: string): IdCardResult {
  const province = findRegion(`${id.slice(0, 2)}0000`)
  const city = findRegion(`${id.slice(0, 4)}00`)
  const district = findRegion(id.slice(0, 6))
  const birth = id.slice(6, 14)
  const birthDate = `${birth.slice(0, 4)}-${birth.slice(4, 6)}-${birth.slice(6, 8)}`
  const age = calcAge(birthDate)
  return {
    id,
    province: province?.name ?? "",
    city: city?.name ?? "",
    district: district?.name ?? "",
    birthDate,
    gender: Number.parseInt(id[16], 10) % 2 === 1 ? "男" : "女",
    age,
  }
}

function isValidBirthDate(value: string) {
  const year = Number.parseInt(value.slice(0, 4), 10)
  const month = Number.parseInt(value.slice(4, 6), 10)
  const day = Number.parseInt(value.slice(6, 8), 10)
  const date = new Date(year, month - 1, day)
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  )
}

function randomDate(minYear: number, maxYear: number) {
  const year = randomInt(minYear, maxYear)
  const month = randomInt(1, 12)
  const day = randomInt(1, new Date(year, month, 0).getDate())
  return `${year}${String(month).padStart(2, "0")}${String(day).padStart(2, "0")}`
}

function calcAge(birthDate: string) {
  const [year, month, day] = birthDate.split("-").map(Number)
  const today = new Date()
  let age = today.getFullYear() - year
  if (
    today.getMonth() + 1 < month ||
    (today.getMonth() + 1 === month && today.getDate() < day)
  ) {
    age -= 1
  }
  return age
}

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

export { REGIONS, getCities, getDistricts, getProvinces }

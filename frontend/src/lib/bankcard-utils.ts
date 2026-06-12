import type { BankBin, CardType } from "@/data/banks"
import { findBankByCard, getBinsByBank } from "@/data/banks"
import { clamp } from "@/lib/utils"

export type BankCardOptions = {
  bankName: string
  cardType: CardType
  count: number
}

export type BankCardResult = {
  cardNumber: string
  formattedNumber: string
  bankName: string
  cardType: "借记卡" | "信用卡"
  network: string
}

export function luhnCheck(value: string) {
  const clean = value.replace(/\s+/g, "")
  if (!/^\d+$/.test(clean)) {
    return false
  }
  let sum = 0
  let alternate = false
  for (let index = clean.length - 1; index >= 0; index -= 1) {
    let digit = Number.parseInt(clean[index], 10)
    if (alternate) {
      digit *= 2
      if (digit > 9) {
        digit -= 9
      }
    }
    sum += digit
    alternate = !alternate
  }
  return sum % 10 === 0
}

export function calcLuhnDigit(partialNumber: string) {
  for (let digit = 0; digit <= 9; digit += 1) {
    if (luhnCheck(`${partialNumber}${digit}`)) {
      return digit
    }
  }
  return 0
}

export function generateBankCard(bin: BankBin): BankCardResult {
  const accountLength = bin.cardLength - bin.bin.length - 1
  const account = Array.from({ length: accountLength }, () =>
    Math.floor(Math.random() * 10).toString()
  ).join("")
  const partial = `${bin.bin}${account}`
  const cardNumber = `${partial}${calcLuhnDigit(partial)}`
  return {
    cardNumber,
    formattedNumber: formatCardNumber(cardNumber),
    bankName: bin.bankName,
    cardType: bin.cardType === "debit" ? "借记卡" : "信用卡",
    network: bin.network ?? "UnionPay",
  }
}

export function generateBankCards(options: BankCardOptions) {
  const bins = getBinsByBank(options.bankName, options.cardType)
  const count = clamp(options.count, 1, 100)
  return Array.from({ length: count }, () => {
    const bin = bins[Math.floor(Math.random() * bins.length)]
    return generateBankCard(bin)
  })
}

export function validateBankCard(value: string) {
  const clean = value.replace(/\s+/g, "")
  if (!/^\d{12,19}$/.test(clean)) {
    return { valid: false, message: "格式错误：请输入 12 到 19 位数字" }
  }
  if (!luhnCheck(clean)) {
    return { valid: false, message: "未通过 Luhn 校验" }
  }
  const bank = findBankByCard(clean)
  if (!bank) {
    return { valid: true, message: "通过 Luhn 校验，BIN 未在内置数据中" }
  }
  return {
    valid: true,
    message: `通过 Luhn 校验，匹配 ${bank.bankName} ${bank.cardType === "debit" ? "借记卡" : "信用卡"}`,
  }
}

export function formatCardNumber(value: string) {
  return value.replace(/(\d{4})(?=\d)/g, "$1 ")
}

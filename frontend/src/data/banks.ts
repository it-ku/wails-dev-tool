export type CardType = "debit" | "credit"

export type BankBin = {
  bin: string
  bankName: string
  bankCode: string
  cardType: CardType
  cardLength: number
  network?: "UnionPay" | "Visa" | "Mastercard" | "Amex"
}

export const BANK_BINS: BankBin[] = [
  { bin: "621226", bankName: "工商银行", bankCode: "ICBC", cardType: "debit", cardLength: 19, network: "UnionPay" },
  { bin: "622200", bankName: "工商银行", bankCode: "ICBC", cardType: "debit", cardLength: 19, network: "UnionPay" },
  { bin: "549300", bankName: "工商银行", bankCode: "ICBC", cardType: "credit", cardLength: 16, network: "Mastercard" },
  { bin: "376968", bankName: "工商银行", bankCode: "ICBC", cardType: "credit", cardLength: 16, network: "Amex" },
  { bin: "622848", bankName: "农业银行", bankCode: "ABC", cardType: "debit", cardLength: 19, network: "UnionPay" },
  { bin: "621282", bankName: "农业银行", bankCode: "ABC", cardType: "debit", cardLength: 19, network: "UnionPay" },
  { bin: "545186", bankName: "农业银行", bankCode: "ABC", cardType: "credit", cardLength: 16, network: "Mastercard" },
  { bin: "621660", bankName: "中国银行", bankCode: "BOC", cardType: "debit", cardLength: 16, network: "UnionPay" },
  { bin: "621785", bankName: "中国银行", bankCode: "BOC", cardType: "debit", cardLength: 16, network: "UnionPay" },
  { bin: "528020", bankName: "中国银行", bankCode: "BOC", cardType: "credit", cardLength: 16, network: "Mastercard" },
  { bin: "621700", bankName: "建设银行", bankCode: "CCB", cardType: "debit", cardLength: 19, network: "UnionPay" },
  { bin: "436742", bankName: "建设银行", bankCode: "CCB", cardType: "credit", cardLength: 16, network: "Visa" },
  { bin: "558895", bankName: "建设银行", bankCode: "CCB", cardType: "credit", cardLength: 16, network: "Mastercard" },
  { bin: "622580", bankName: "招商银行", bankCode: "CMB", cardType: "debit", cardLength: 16, network: "UnionPay" },
  { bin: "621483", bankName: "招商银行", bankCode: "CMB", cardType: "debit", cardLength: 16, network: "UnionPay" },
  { bin: "545620", bankName: "招商银行", bankCode: "CMB", cardType: "credit", cardLength: 16, network: "Mastercard" },
  { bin: "622516", bankName: "浦发银行", bankCode: "SPDB", cardType: "debit", cardLength: 19, network: "UnionPay" },
  { bin: "404257", bankName: "浦发银行", bankCode: "SPDB", cardType: "credit", cardLength: 16, network: "Visa" },
  { bin: "622816", bankName: "光大银行", bankCode: "CEB", cardType: "debit", cardLength: 16, network: "UnionPay" },
  { bin: "528896", bankName: "光大银行", bankCode: "CEB", cardType: "credit", cardLength: 16, network: "Mastercard" },
  { bin: "622998", bankName: "中信银行", bankCode: "CITIC", cardType: "debit", cardLength: 16, network: "UnionPay" },
  { bin: "556617", bankName: "中信银行", bankCode: "CITIC", cardType: "credit", cardLength: 16, network: "Mastercard" },
  { bin: "622909", bankName: "兴业银行", bankCode: "CIB", cardType: "debit", cardLength: 16, network: "UnionPay" },
  { bin: "543098", bankName: "兴业银行", bankCode: "CIB", cardType: "credit", cardLength: 16, network: "Mastercard" },
  { bin: "622622", bankName: "民生银行", bankCode: "CMBC", cardType: "debit", cardLength: 16, network: "UnionPay" },
  { bin: "555396", bankName: "民生银行", bankCode: "CMBC", cardType: "credit", cardLength: 16, network: "Mastercard" },
  { bin: "621581", bankName: "平安银行", bankCode: "PAB", cardType: "debit", cardLength: 16, network: "UnionPay" },
  { bin: "427010", bankName: "平安银行", bankCode: "PAB", cardType: "credit", cardLength: 16, network: "Visa" },
  { bin: "622150", bankName: "邮储银行", bankCode: "PSBC", cardType: "debit", cardLength: 19, network: "UnionPay" },
  { bin: "621799", bankName: "邮储银行", bankCode: "PSBC", cardType: "debit", cardLength: 19, network: "UnionPay" },
]

export function getBankList() {
  return [...new Set(BANK_BINS.map((bin) => bin.bankName))]
}

export function getBinsByBank(bankName: string, cardType: CardType) {
  return BANK_BINS.filter(
    (bin) => bin.bankName === bankName && bin.cardType === cardType
  )
}

export function findBankByCard(cardNumber: string) {
  const clean = cardNumber.replace(/\s+/g, "")
  return BANK_BINS.find((bin) => clean.startsWith(bin.bin))
}

import CryptoJS from "crypto-js"

export type HashAlgorithm = "MD5" | "SHA1" | "SHA256" | "SHA512" | "SHA3-256"
export type HmacAlgorithm = "MD5" | "SHA256" | "SHA512"
export type OutputFormat = "hex" | "base64"
export type AesMode = "CBC" | "ECB" | "GCM"
export type AesKeySize = 128 | 192 | 256

export const HASH_ALGORITHMS: HashAlgorithm[] = [
  "MD5",
  "SHA1",
  "SHA256",
  "SHA512",
  "SHA3-256",
]

export function computeHash(
  input: string | CryptoJS.lib.WordArray,
  algorithm: HashAlgorithm,
  format: OutputFormat = "hex"
) {
  const hash =
    algorithm === "MD5"
      ? CryptoJS.MD5(input)
      : algorithm === "SHA1"
        ? CryptoJS.SHA1(input)
        : algorithm === "SHA256"
          ? CryptoJS.SHA256(input)
          : algorithm === "SHA512"
            ? CryptoJS.SHA512(input)
            : CryptoJS.SHA3(input, { outputLength: 256 })
  return wordArrayToFormat(hash, format)
}

export async function computeFileHash(file: File, algorithm: HashAlgorithm) {
  const buffer = await file.arrayBuffer()
  return computeHash(CryptoJS.lib.WordArray.create(buffer), algorithm, "hex")
}

export function computeHmac(
  message: string,
  key: string,
  algorithm: HmacAlgorithm,
  format: OutputFormat = "hex"
) {
  const result =
    algorithm === "MD5"
      ? CryptoJS.HmacMD5(message, key)
      : algorithm === "SHA256"
        ? CryptoJS.HmacSHA256(message, key)
        : CryptoJS.HmacSHA512(message, key)
  return wordArrayToFormat(result, format)
}

export function aesEncryptLegacy(options: {
  plaintext: string
  keyHex: string
  ivHex: string
  mode: Exclude<AesMode, "GCM">
  outputFormat: OutputFormat
}) {
  try {
    const encrypted = CryptoJS.AES.encrypt(
      options.plaintext,
      CryptoJS.enc.Hex.parse(options.keyHex),
      {
        iv: CryptoJS.enc.Hex.parse(options.ivHex),
        mode: options.mode === "CBC" ? CryptoJS.mode.CBC : CryptoJS.mode.ECB,
        padding: CryptoJS.pad.Pkcs7,
      }
    )
    const result =
      options.outputFormat === "base64"
        ? encrypted.ciphertext.toString(CryptoJS.enc.Base64)
        : encrypted.ciphertext.toString(CryptoJS.enc.Hex)
    return { result, error: null }
  } catch (error) {
    return { result: "", error: (error as Error).message }
  }
}

export function aesDecryptLegacy(options: {
  ciphertext: string
  keyHex: string
  ivHex: string
  mode: Exclude<AesMode, "GCM">
  inputFormat: OutputFormat
}) {
  try {
    const ciphertext =
      options.inputFormat === "base64"
        ? CryptoJS.enc.Base64.parse(options.ciphertext)
        : CryptoJS.enc.Hex.parse(options.ciphertext)
    const decrypted = CryptoJS.AES.decrypt(
      { ciphertext } as CryptoJS.lib.CipherParams,
      CryptoJS.enc.Hex.parse(options.keyHex),
      {
        iv: CryptoJS.enc.Hex.parse(options.ivHex),
        mode: options.mode === "CBC" ? CryptoJS.mode.CBC : CryptoJS.mode.ECB,
        padding: CryptoJS.pad.Pkcs7,
      }
    )
    const result = decrypted.toString(CryptoJS.enc.Utf8)
    return result
      ? { result, error: null }
      : { result: "", error: "解密失败：密钥、IV 或密文格式不匹配" }
  } catch (error) {
    return { result: "", error: (error as Error).message }
  }
}

export function generateRandomKey(bits: AesKeySize) {
  return CryptoJS.lib.WordArray.random(bits / 8).toString(CryptoJS.enc.Hex)
}

export function generateRandomIv(bytes = 16) {
  return CryptoJS.lib.WordArray.random(bytes).toString(CryptoJS.enc.Hex)
}

function wordArrayToFormat(value: CryptoJS.lib.WordArray, format: OutputFormat) {
  return value.toString(format === "base64" ? CryptoJS.enc.Base64 : CryptoJS.enc.Hex)
}

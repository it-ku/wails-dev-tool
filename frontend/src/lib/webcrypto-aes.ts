import type { OutputFormat } from "@/lib/crypto-utils"

type GcmEnvelope = {
  alg: "AES-GCM-256" | "AES-GCM-192" | "AES-GCM-128"
  iv: string
  ciphertext: string
  encoding: OutputFormat
}

export async function aesGcmEncrypt(options: {
  plaintext: string
  keyHex: string
  outputFormat: OutputFormat
}) {
  try {
    const iv = crypto.getRandomValues(new Uint8Array(12))
    const key = await importAesGcmKey(options.keyHex)
    const encrypted = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv },
      key,
      new TextEncoder().encode(options.plaintext)
    )
    const keyBits = options.keyHex.length * 4
    const envelope: GcmEnvelope = {
      alg: `AES-GCM-${keyBits as 128 | 192 | 256}`,
      iv: bytesToHex(iv),
      ciphertext:
        options.outputFormat === "base64"
          ? bytesToBase64(new Uint8Array(encrypted))
          : bytesToHex(new Uint8Array(encrypted)),
      encoding: options.outputFormat,
    }
    return { result: JSON.stringify(envelope), error: null }
  } catch (error) {
    return { result: "", error: (error as Error).message }
  }
}

export async function aesGcmDecrypt(options: { envelope: string; keyHex: string }) {
  try {
    const envelope = JSON.parse(options.envelope) as GcmEnvelope
    const iv = hexToBytes(envelope.iv)
    const ciphertext =
      envelope.encoding === "base64"
        ? base64ToBytes(envelope.ciphertext)
        : hexToBytes(envelope.ciphertext)
    const key = await importAesGcmKey(options.keyHex)
    const decrypted = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv },
      key,
      ciphertext
    )
    return { result: new TextDecoder().decode(decrypted), error: null }
  } catch (error) {
    return { result: "", error: (error as Error).message }
  }
}

async function importAesGcmKey(keyHex: string) {
  const bytes = hexToBytes(keyHex)
  if (![16, 24, 32].includes(bytes.length)) {
    throw new Error("AES-GCM 密钥必须是 128/192/256 位十六进制")
  }
  return crypto.subtle.importKey("raw", bytes, "AES-GCM", false, [
    "encrypt",
    "decrypt",
  ])
}

function bytesToHex(bytes: Uint8Array) {
  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("")
}

function hexToBytes(hex: string) {
  const clean = hex.trim()
  if (clean.length % 2 || /[^0-9a-fA-F]/.test(clean)) {
    throw new Error("十六进制数据格式错误")
  }
  return new Uint8Array(clean.match(/.{2}/g)?.map((byte) => Number.parseInt(byte, 16)) ?? [])
}

function bytesToBase64(bytes: Uint8Array) {
  return btoa(String.fromCharCode(...bytes))
}

function base64ToBytes(value: string) {
  return Uint8Array.from(atob(value), (char) => char.charCodeAt(0))
}

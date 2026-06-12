import { MORSE_MAP, REVERSE_MORSE_MAP } from "@/lib/morse"

export function base64Encode(value: string) {
  return btoa(String.fromCharCode(...new TextEncoder().encode(value)))
}

export function base64Decode(value: string) {
  const binary = atob(value)
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

export function base64UrlEncode(value: string) {
  return base64Encode(value).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "")
}

export function base64UrlDecode(value: string) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/")
  const padded = normalized.padEnd(normalized.length + ((4 - (normalized.length % 4)) % 4), "=")
  return base64Decode(padded)
}

export async function fileToBase64(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

export function base64ToBlob(value: string) {
  const [meta, data] = value.includes(",") ? value.split(",", 2) : ["", value]
  const mimeMatch = meta.match(/data:([^;]+)/)
  const binary = atob(data)
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0))
  return new Blob([bytes], { type: mimeMatch?.[1] ?? "application/octet-stream" })
}

export const urlEncode = encodeURIComponent
export const urlDecode = decodeURIComponent

const HTML_ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
  "/": "&#x2F;",
}

export function htmlEncode(value: string) {
  return value.replace(/[&<>"'/]/g, (char) => HTML_ENTITIES[char])
}

export function htmlDecode(value: string) {
  const element = document.createElement("textarea")
  element.innerHTML = value
  return element.value
}

export function unicodeEncode(value: string) {
  return Array.from(value)
    .map((char) => {
      const code = char.codePointAt(0) ?? 0
      return code > 127
        ? `\\u${code.toString(16).toUpperCase().padStart(4, "0")}`
        : char
    })
    .join("")
}

export function unicodeDecode(value: string) {
  return value.replace(/\\u\{([0-9a-fA-F]+)\}|\\u([0-9a-fA-F]{4})/g, (_match, longHex: string, shortHex: string) =>
    String.fromCodePoint(Number.parseInt(longHex ?? shortHex, 16))
  )
}

export function hexEncode(value: string) {
  return Array.from(new TextEncoder().encode(value))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join(" ")
}

export function hexDecode(value: string) {
  const compact = value.replace(/\s+/g, "")
  if (compact.length % 2 !== 0 || /[^0-9a-fA-F]/.test(compact)) {
    throw new Error("Hex 输入必须是偶数位十六进制字符")
  }
  const bytes = compact.match(/.{2}/g)?.map((byte) => Number.parseInt(byte, 16)) ?? []
  return new TextDecoder().decode(new Uint8Array(bytes))
}

export function morseEncode(value: string) {
  return value
    .toUpperCase()
    .split(" ")
    .map((word) =>
      Array.from(word)
        .map((char) => MORSE_MAP[char] ?? "?")
        .join(" ")
    )
    .join(" / ")
}

export function morseDecode(value: string) {
  return value
    .split(" / ")
    .map((word) =>
      word
        .trim()
        .split(/\s+/)
        .map((code) => REVERSE_MORSE_MAP[code] ?? "?")
        .join("")
    )
    .join(" ")
}

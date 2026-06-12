import { v4 as uuidv4, v7 as uuidv7 } from "uuid"

import { clamp } from "@/lib/utils"

export type UuidOptions = {
  version: "v4" | "v7"
  count: number
  uppercase: boolean
  noHyphens: boolean
  braces: boolean
  prefix: string
}

export function generateOneUuid(options: UuidOptions) {
  let id = options.version === "v7" ? uuidv7() : uuidv4()
  if (options.noHyphens) {
    id = id.replace(/-/g, "")
  }
  if (options.uppercase) {
    id = id.toUpperCase()
  }
  if (options.braces) {
    id = `{${id}}`
  }
  return `${options.prefix}${id}`
}

export function generateUuidBatch(options: UuidOptions) {
  const count = clamp(options.count, 1, 1000)
  return Array.from({ length: count }, () => generateOneUuid(options))
}

export function uuidResultsToText(values: string[]) {
  return values.join("\n")
}

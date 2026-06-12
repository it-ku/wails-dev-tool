import { JSONPath } from "jsonpath-plus"

import { clamp } from "@/lib/utils"

export type JsonActionResult = {
  result: string
  error: string | null
}

export function formatJson(
  input: string,
  indent: 2 | 4 | "\t" = 2
): JsonActionResult {
  try {
    return { result: JSON.stringify(JSON.parse(input), null, indent), error: null }
  } catch (error) {
    return { result: "", error: normalizeJsonError(input, error) }
  }
}

export function minifyJson(input: string): JsonActionResult {
  try {
    return { result: JSON.stringify(JSON.parse(input)), error: null }
  } catch (error) {
    return { result: "", error: normalizeJsonError(input, error) }
  }
}

export function validateJson(input: string): {
  valid: boolean
  error: string | null
  line?: number
  column?: number
} {
  try {
    JSON.parse(input)
    return { valid: true, error: null }
  } catch (error) {
    const message = normalizeJsonError(input, error)
    const match = message.match(/line (\d+), column (\d+)/)
    return {
      valid: false,
      error: message,
      line: match ? Number(match[1]) : undefined,
      column: match ? Number(match[2]) : undefined,
    }
  }
}

export function queryJsonPath(json: string, path: string): JsonActionResult {
  try {
    const data = JSON.parse(json)
    const result = JSONPath({ path, json: data })
    return { result: JSON.stringify(result, null, 2), error: null }
  } catch (error) {
    return { result: "", error: (error as Error).message }
  }
}

export function jsonToTypeScript(
  input: string,
  rootName = "Root"
): JsonActionResult {
  try {
    const data = JSON.parse(input)
    const interfaces = new Map<string, string>()
    const rootType = inferTsType(data, toTypeName(rootName), interfaces)
    const body = [...interfaces.values()].join("\n\n")
    const prefix =
      rootType === toTypeName(rootName) ? "" : `type ${toTypeName(rootName)} = ${rootType}\n\n`
    return { result: `${prefix}${body}`.trim(), error: null }
  } catch (error) {
    return { result: "", error: normalizeJsonError(input, error) }
  }
}

export function jsonToGoStruct(input: string, rootName = "Root"): JsonActionResult {
  try {
    const data = JSON.parse(input)
    const structs = new Map<string, string>()
    const rootType = inferGoType(data, toTypeName(rootName), structs)
    const body = [...structs.values()].join("\n\n")
    const prefix =
      rootType === toTypeName(rootName)
        ? ""
        : `type ${toTypeName(rootName)} ${rootType}\n\n`
    return { result: `${prefix}${body}`.trim(), error: null }
  } catch (error) {
    return { result: "", error: normalizeJsonError(input, error) }
  }
}

function normalizeJsonError(input: string, error: unknown) {
  const message = (error as Error).message
  const match = message.match(/position (\d+)/)
  if (!match) {
    return message
  }

  const position = clamp(Number(match[1]), 0, input.length)
  const before = input.slice(0, position)
  const lines = before.split(/\r\n|\r|\n/)
  const line = lines.length
  const column = lines[lines.length - 1].length + 1
  return `${message} (line ${line}, column ${column})`
}

function toTypeName(value: string) {
  const normalized = value
    .replace(/^[^A-Za-z]+/, "")
    .replace(/[^A-Za-z0-9]+(.)/g, (_match, char: string) => char.toUpperCase())
  const withUpper = normalized.charAt(0).toUpperCase() + normalized.slice(1)
  return withUpper || "Root"
}

function toFieldName(key: string) {
  const name = toTypeName(key)
  return /^\d/.test(name) ? `Field${name}` : name
}

function inferTsType(value: unknown, name: string, interfaces: Map<string, string>): string {
  if (value === null) {
    return "null"
  }
  if (Array.isArray(value)) {
    if (!value.length) {
      return "unknown[]"
    }
    const childTypes = [...new Set(value.map((item) => inferTsType(item, name, interfaces)))]
    return `Array<${childTypes.join(" | ")}>`
  }
  if (typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
    const lines = entries.map(([key, child]) => {
      const childName = toTypeName(key)
      return `  ${JSON.stringify(key)}: ${inferTsType(child, childName, interfaces)};`
    })
    interfaces.set(name, `export interface ${name} {\n${lines.join("\n")}\n}`)
    return name
  }
  if (typeof value === "string") {
    return "string"
  }
  if (typeof value === "number") {
    return "number"
  }
  if (typeof value === "boolean") {
    return "boolean"
  }
  return "unknown"
}

function inferGoType(value: unknown, name: string, structs: Map<string, string>): string {
  if (value === null) {
    return "any"
  }
  if (Array.isArray(value)) {
    if (!value.length) {
      return "[]any"
    }
    return `[]${inferGoType(value[0], name, structs)}`
  }
  if (typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
    const lines = entries.map(([key, child]) => {
      const fieldName = toFieldName(key)
      const childName = toTypeName(key)
      return `\t${fieldName} ${inferGoType(child, childName, structs)} \`json:"${key}"\``
    })
    structs.set(name, `type ${name} struct {\n${lines.join("\n")}\n}`)
    return name
  }
  if (typeof value === "string") {
    return "string"
  }
  if (typeof value === "number") {
    return Number.isInteger(value) ? "int" : "float64"
  }
  if (typeof value === "boolean") {
    return "bool"
  }
  return "any"
}

import * as React from "react"
import type { editor as MonacoEditorNamespace } from "monaco-editor"
import { parseTree } from "jsonc-parser"

export function useJsonDecorations(
  editor: MonacoEditorNamespace.IStandaloneCodeEditor | null
) {
  React.useEffect(() => {
    if (!editor) {
      return undefined
    }

    const monaco = (window as Window & typeof globalThis & { monaco?: typeof import("monaco-editor") }).monaco
    if (!monaco) {
      return undefined
    }

    let collection: MonacoEditorNamespace.IEditorDecorationsCollection | null = null

    const applyDecorations = () => {
      const model = editor.getModel()
      if (!model) {
        return
      }

      const root = parseTree(model.getValue())
      const decorations: MonacoEditorNamespace.IModelDeltaDecoration[] = []

      if (root) {
        const walk = (node: NonNullable<ReturnType<typeof parseTree>>) => {
          if (node.type === "array" || node.type === "object") {
            const count = node.children?.length ?? 0
            const endPosition = model.getPositionAt(node.offset + node.length - 1)
            const label =
              node.type === "array"
                ? `${count} item${count === 1 ? "" : "s"}`
                : `${count} key${count === 1 ? "" : "s"}`
            decorations.push({
              range: new monaco.Range(
                endPosition.lineNumber,
                endPosition.column,
                endPosition.lineNumber,
                endPosition.column
              ),
              options: {
                after: {
                  content: `  // ${label}`,
                  inlineClassName: "json-count-decoration",
                },
              },
            })
          }
          node.children?.forEach((child) => walk(child))
        }
        walk(root)
      }

      if (collection) {
        collection.set(decorations)
      } else {
        collection = editor.createDecorationsCollection(decorations)
      }
    }

    // Apply immediately and on every content change
    applyDecorations()
    const disposable = editor.onDidChangeModelContent(applyDecorations)

    return () => {
      disposable.dispose()
      collection?.clear()
    }
  }, [editor])
}

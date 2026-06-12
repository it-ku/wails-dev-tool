import Editor, { type OnMount } from "@monaco-editor/react"
import * as React from "react"
import type { editor as MonacoEditorNamespace } from "monaco-editor"

import { useTheme } from "@/components/theme-provider"
import { useJsonDecorations } from "@/hooks/useJsonDecorations"

type MonacoEditorProps = {
  value: string
  onChange?: (value: string) => void
  language?: string
  readOnly?: boolean
  className?: string
}

export function MonacoEditor({
  value,
  onChange,
  language = "json",
  readOnly = false,
  className,
}: MonacoEditorProps) {
  const { resolvedTheme } = useTheme()
  const [editor, setEditor] =
    React.useState<MonacoEditorNamespace.IStandaloneCodeEditor | null>(null)
  useJsonDecorations(language === "json" ? editor : null)

  const handleMount = React.useCallback<OnMount>((instance, monaco) => {
    window.monaco = monaco
    setEditor(instance)
  }, [])

  return (
    <div className={className}>
      <Editor
        height="100%"
        language={language}
        value={value}
        theme={resolvedTheme === "light" ? "light" : "vs-dark"}
        onChange={(nextValue) => onChange?.(nextValue ?? "")}
        onMount={handleMount}
        options={{
          automaticLayout: true,
          folding: true,
          foldingStrategy: "indentation",
          showFoldingControls: "always",
          fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
          fontLigatures: true,
          fontSize: 13,
          lineNumbers: "on",
          minimap: { enabled: false },
          readOnly,
          scrollBeyondLastLine: false,
          tabSize: 2,
          wordWrap: "on",
        }}
      />
    </div>
  )
}

declare global {
  interface Window {
    monaco?: typeof import("monaco-editor")
  }
}

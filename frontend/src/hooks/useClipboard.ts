import * as React from "react"
import { toast } from "sonner"

export function useClipboard() {
  const [copied, setCopied] = React.useState(false)

  const copy = React.useCallback(async (value: string) => {
    if (!value) {
      toast.error("没有可复制的内容")
      return false
    }

    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      toast.success("已复制到剪贴板")
      window.setTimeout(() => setCopied(false), 1500)
      return true
    } catch (error) {
      toast.error(`复制失败：${(error as Error).message}`)
      return false
    }
  }, [])

  return { copied, copy }
}

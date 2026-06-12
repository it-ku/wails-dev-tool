import { Check, Copy } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useClipboard } from "@/hooks/useClipboard"

type CopyButtonProps = {
  value: string
  label?: string
  className?: string
}

export function CopyButton({ value, label = "复制", className }: CopyButtonProps) {
  const { copied, copy } = useClipboard()

  return (
    <Button
      type="button"
      variant="outline"
      size={label ? "sm" : "icon-sm"}
      className={className}
      onClick={() => void copy(value)}
      title={copied ? "已复制" : label}
    >
      {copied ? <Check /> : <Copy />}
      {label ? <span>{copied ? "已复制" : label}</span> : null}
    </Button>
  )
}

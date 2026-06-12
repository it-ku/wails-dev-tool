import type * as React from "react"
import type { LucideIcon } from "lucide-react"

type ToolLayoutProps = {
  icon: LucideIcon
  title: string
  description: string
  children: React.ReactNode
}

export function ToolLayout({
  icon: Icon,
  title,
  description,
  children,
}: ToolLayoutProps) {
  return (
    <main className="flex h-full min-w-0 flex-1 flex-col overflow-hidden">
      <header className="border-b border-border px-6 py-5">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icon className="size-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-xl font-semibold tracking-normal">{title}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{description}</p>
          </div>
        </div>
      </header>
      <div className="min-h-0 flex-1 overflow-auto p-6">{children}</div>
    </main>
  )
}

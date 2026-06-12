import * as React from "react"

import { cn } from "@/lib/utils"

type SectionCardProps = React.ComponentProps<"section"> & {
  title?: string
  description?: string
  action?: React.ReactNode
}

export function SectionCard({
  title,
  description,
  action,
  children,
  className,
  ...props
}: SectionCardProps) {
  return (
    <section
      className={cn(
        "rounded-lg border border-border bg-card p-4 text-card-foreground shadow-sm",
        className
      )}
      {...props}
    >
      {title || description || action ? (
        <div className="mb-3 flex items-start justify-between gap-3">
          <div className="min-w-0">
            {title ? <h2 className="text-sm font-semibold">{title}</h2> : null}
            {description ? (
              <p className="mt-1 text-xs text-muted-foreground">{description}</p>
            ) : null}
          </div>
          {action}
        </div>
      ) : null}
      {children}
    </section>
  )
}

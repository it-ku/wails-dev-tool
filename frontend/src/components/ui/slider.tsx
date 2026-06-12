import * as React from "react"

import { cn } from "@/lib/utils"

function Slider({
  className,
  ...props
}: Omit<React.ComponentProps<"input">, "type">) {
  return (
    <input
      type="range"
      data-slot="slider"
      className={cn("h-8 w-full accent-primary", className)}
      {...props}
    />
  )
}

export { Slider }

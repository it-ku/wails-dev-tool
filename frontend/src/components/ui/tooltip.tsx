import * as React from "react"

type TooltipProps = {
  children: React.ReactNode
}

function TooltipProvider({ children }: TooltipProps) {
  return <>{children}</>
}

function Tooltip({ children }: TooltipProps) {
  return <>{children}</>
}

function TooltipTrigger({ children }: TooltipProps) {
  return <>{children}</>
}

function TooltipContent({ children }: TooltipProps) {
  return <span className="sr-only">{children}</span>
}

export { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger }

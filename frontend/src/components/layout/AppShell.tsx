import * as React from "react"

import { Sidebar } from "@/components/layout/Sidebar"

type AppShellProps = {
  children: React.ReactNode
}

type WailsWindow = Window &
  typeof globalThis & {
    _wails?: {
      environment?: {
        OS?: string
      }
    }
  }

function isMacWailsWindow() {
  return (window as WailsWindow)._wails?.environment?.OS === "darwin"
}

function useMacWailsWindow() {
  const [isMac, setIsMac] = React.useState(() => isMacWailsWindow())

  React.useEffect(() => {
    if (isMac) {
      return undefined
    }

    let attempts = 0
    const timer = window.setInterval(() => {
      attempts += 1

      if (isMacWailsWindow()) {
        setIsMac(true)
        window.clearInterval(timer)
        return
      }

      if (attempts >= 40) {
        window.clearInterval(timer)
      }
    }, 50)

    return () => {
      window.clearInterval(timer)
    }
  }, [isMac])

  return isMac
}

export function AppShell({ children }: AppShellProps) {
  const isMac = useMacWailsWindow()

  return (
    <div className="flex h-svh min-h-[680px] min-w-[1024px] flex-col overflow-hidden bg-background text-foreground">
      {isMac ? (
        <div className="wails-drag-region flex h-[50px] shrink-0 items-center justify-center border-b border-sidebar-border bg-sidebar text-xs font-medium text-muted-foreground">
          开发者工具箱
        </div>
      ) : null}
      <div className="flex min-h-0 flex-1">
        <Sidebar />
        {children}
      </div>
    </div>
  )
}

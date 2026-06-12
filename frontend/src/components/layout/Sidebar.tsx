import {
  BadgeCent,
  Braces,
  CreditCard,
  Fingerprint,
  KeyRound,
  LockKeyhole,
  Moon,
  Shuffle,
  Sun,
  Wrench,
} from "lucide-react"
import { NavLink } from "react-router-dom"

import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { useTheme } from "@/components/theme-provider"
import { cn } from "@/lib/utils"

const navItems = [
  { to: "/json", label: "JSON", icon: Braces },
  { to: "/encode", label: "编码解码", icon: Shuffle },
  { to: "/uuid", label: "UUID", icon: KeyRound },
  { to: "/crypto", label: "加密解密", icon: LockKeyhole },
  { to: "/idcard", label: "身份证", icon: Fingerprint },
  { to: "/bankcard", label: "银行卡", icon: CreditCard },
]

export function Sidebar() {
  const { resolvedTheme, setTheme } = useTheme()
  const darkActive = resolvedTheme === "dark"

  return (
    <aside className="flex w-[220px] shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground">
      <div className="flex h-16 items-center gap-2 px-4">
        <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Wrench className="size-5" />
        </div>
        <div className="min-w-0">
          <div className="font-semibold">DevTools</div>
          <div className="text-xs text-muted-foreground">开发者工具箱</div>
        </div>
      </div>
      <Separator />
      <nav className="flex flex-1 flex-col gap-1 px-3 py-4">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                "flex h-11 items-center gap-3 rounded-lg border-l-3 border-transparent px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                isActive &&
                  "border-l-primary bg-sidebar-accent text-sidebar-accent-foreground"
              )
            }
          >
            <Icon className="size-4" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-sidebar-border p-3">
        <div className="flex h-10 items-center justify-between rounded-lg px-3 text-sm text-muted-foreground">
          <div className="flex min-w-0 items-center gap-2">
            {darkActive ? <Moon className="size-4" /> : <Sun className="size-4" />}
            <span>{darkActive ? "深色主题" : "浅色主题"}</span>
          </div>
          <Switch
            aria-label="切换深色主题"
            checked={darkActive}
            onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
          />
        </div>
        <div className="mt-2 flex items-center gap-2 px-3 text-xs text-muted-foreground">
          <BadgeCent className="size-3" />
          本地运行
        </div>
      </div>
    </aside>
  )
}

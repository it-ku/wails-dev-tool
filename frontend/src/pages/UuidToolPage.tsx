import * as React from "react"
import { KeyRound, RefreshCw } from "lucide-react"
import { toast } from "sonner"

import { ResultList } from "@/components/common/ResultList"
import { SectionCard } from "@/components/common/SectionCard"
import { ToolLayout } from "@/components/layout/ToolLayout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { generateUuidBatch, type UuidOptions } from "@/lib/uuid-utils"

export function UuidToolPage() {
  const [options, setOptions] = React.useState<UuidOptions>({
    version: "v7",
    count: 10,
    uppercase: false,
    noHyphens: false,
    braces: false,
    prefix: "",
  })
  const [results, setResults] = React.useState<string[]>(() =>
    generateUuidBatch({
      version: "v7",
      count: 10,
      uppercase: false,
      noHyphens: false,
      braces: false,
      prefix: "",
    })
  )

  const generate = React.useCallback(() => {
    const values = generateUuidBatch(options)
    setResults(values)
    toast.success(`已生成 ${values.length} 个 UUID`)
  }, [options])

  return (
    <ToolLayout icon={KeyRound} title="UUID 生成器" description="生成 v4/v7 UUID，支持批量和格式控制">
      <div className="grid min-h-[560px] grid-cols-[320px_minmax(0,1fr)] gap-4">
        <SectionCard title="生成配置">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="uuid-version">版本</Label>
              <Select
                id="uuid-version"
                value={options.version}
                onChange={(event) =>
                  setOptions((current) => ({
                    ...current,
                    version: event.target.value as "v4" | "v7",
                  }))
                }
              >
                <option value="v4">UUID v4 随机</option>
                <option value="v7">UUID v7 时间有序</option>
              </Select>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="uuid-count">数量</Label>
                <Input
                  id="uuid-count"
                  className="w-20"
                  type="number"
                  min={1}
                  max={1000}
                  value={options.count}
                  onChange={(event) =>
                    setOptions((current) => ({ ...current, count: Number(event.target.value) }))
                  }
                />
              </div>
              <Slider
                min={1}
                max={1000}
                value={options.count}
                onChange={(event) =>
                  setOptions((current) => ({ ...current, count: Number(event.target.value) }))
                }
              />
            </div>
            {[
              ["uppercase", "大写"],
              ["noHyphens", "无连字符"],
              ["braces", "花括号包裹"],
            ].map(([key, label]) => (
              <div key={key} className="flex items-center justify-between">
                <Label>{label}</Label>
                <Switch
                  checked={Boolean(options[key as keyof UuidOptions])}
                  onCheckedChange={(checked) =>
                    setOptions((current) => ({ ...current, [key]: checked }))
                  }
                />
              </div>
            ))}
            <div className="space-y-2">
              <Label htmlFor="uuid-prefix">前缀</Label>
              <Input
                id="uuid-prefix"
                value={options.prefix}
                onChange={(event) =>
                  setOptions((current) => ({ ...current, prefix: event.target.value }))
                }
                placeholder="user_"
              />
            </div>
            <Button type="button" className="w-full" onClick={generate}>
              <RefreshCw />
              生成
            </Button>
          </div>
        </SectionCard>
        <ResultList
          items={results.map((value) => ({ id: value, primary: value }))}
          emptyText="点击生成 UUID"
          fileName="uuid-list.txt"
        />
      </div>
    </ToolLayout>
  )
}

import * as React from "react"
import { Fingerprint, RefreshCw } from "lucide-react"
import { toast } from "sonner"

import { ResultList } from "@/components/common/ResultList"
import { SectionCard } from "@/components/common/SectionCard"
import { ToolLayout } from "@/components/layout/ToolLayout"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import {
  generateIdCards,
  getCities,
  getDefaultIdCardOptions,
  getDistricts,
  getProvinces,
  validateIdCard,
  type IdCardOptions,
  type IdCardResult,
} from "@/lib/idcard-utils"

export function IdCardToolPage() {
  const [options, setOptions] = React.useState<IdCardOptions>(() => getDefaultIdCardOptions())
  const [results, setResults] = React.useState<IdCardResult[]>(() =>
    generateIdCards(getDefaultIdCardOptions())
  )
  const [validateInput, setValidateInput] = React.useState("")
  const [validateResult, setValidateResult] = React.useState<ReturnType<typeof validateIdCard> | null>(null)

  const provinces = getProvinces()
  const cities = getCities(options.provinceCode)
  const districts = getDistricts(options.cityCode)

  const generate = () => {
    try {
      const values = generateIdCards(options)
      setResults(values)
      toast.success(`已生成 ${values.length} 个身份证号`)
    } catch (error) {
      toast.error((error as Error).message)
    }
  }

  return (
    <ToolLayout icon={Fingerprint} title="身份证号生成器" description="生成、解析和校验中国居民身份证号码">
      <div className="grid min-h-[560px] grid-cols-[320px_minmax(0,1fr)] gap-4">
        <SectionCard title="生成配置" description="行政区划为内置常用快照">
          <div className="space-y-3">
            <Field label="省份">
              <Select
                value={options.provinceCode}
                onChange={(event) => {
                  const provinceCode = event.target.value
                  const cityCode = getCities(provinceCode)[0]?.code ?? ""
                  setOptions((current) => ({
                    ...current,
                    provinceCode,
                    cityCode,
                    districtCode: "random",
                  }))
                }}
              >
                {provinces.map((province) => (
                  <option key={province.code} value={province.code}>
                    {province.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="城市">
              <Select
                value={options.cityCode}
                onChange={(event) =>
                  setOptions((current) => ({
                    ...current,
                    cityCode: event.target.value,
                    districtCode: "random",
                  }))
                }
              >
                {cities.map((city) => (
                  <option key={city.code} value={city.code}>
                    {city.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="区县">
              <Select
                value={options.districtCode}
                onChange={(event) =>
                  setOptions((current) => ({ ...current, districtCode: event.target.value }))
                }
              >
                <option value="random">随机区县</option>
                {districts.map((district) => (
                  <option key={district.code} value={district.code}>
                    {district.name}
                  </option>
                ))}
              </Select>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="最小年龄">
                <Input
                  type="number"
                  min={0}
                  max={120}
                  value={options.minAge}
                  onChange={(event) =>
                    setOptions((current) => ({ ...current, minAge: Number(event.target.value) }))
                  }
                />
              </Field>
              <Field label="最大年龄">
                <Input
                  type="number"
                  min={0}
                  max={120}
                  value={options.maxAge}
                  onChange={(event) =>
                    setOptions((current) => ({ ...current, maxAge: Number(event.target.value) }))
                  }
                />
              </Field>
            </div>
            <Field label="性别">
              <Select
                value={options.gender}
                onChange={(event) =>
                  setOptions((current) => ({
                    ...current,
                    gender: event.target.value as IdCardOptions["gender"],
                  }))
                }
              >
                <option value="random">随机</option>
                <option value="male">男</option>
                <option value="female">女</option>
              </Select>
            </Field>
            <Field label="数量">
              <Input
                type="number"
                min={1}
                max={100}
                value={options.count}
                onChange={(event) =>
                  setOptions((current) => ({ ...current, count: Number(event.target.value) }))
                }
              />
            </Field>
            <Button type="button" className="w-full" onClick={generate}>
              <RefreshCw />
              生成
            </Button>
          </div>
        </SectionCard>
        <div className="flex min-h-0 flex-col gap-4">
          <ResultList
            items={results.map((item) => ({
              id: item.id,
              primary: item.id,
              secondary: `${item.province}${item.city}${item.district} · ${item.gender} · ${item.birthDate} · ${item.age} 岁`,
            }))}
            emptyText="点击生成身份证号"
            fileName="idcard-list.txt"
          />
          <SectionCard title="身份证校验">
            <div className="flex items-center gap-2">
              <Input
                value={validateInput}
                onChange={(event) => setValidateInput(event.target.value)}
                placeholder="输入 18 位身份证号码"
              />
              <Button
                type="button"
                onClick={() => setValidateResult(validateIdCard(validateInput))}
              >
                校验
              </Button>
            </div>
            {validateResult ? (
              <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                <Badge variant={validateResult.valid ? "default" : "destructive"}>
                  {validateResult.valid ? "有效" : "无效"}
                </Badge>
                <span className="text-muted-foreground">
                  {validateResult.valid && validateResult.info
                    ? `${validateResult.info.province}${validateResult.info.city}${validateResult.info.district} · ${validateResult.info.gender} · ${validateResult.info.birthDate}`
                    : validateResult.error}
                </span>
              </div>
            ) : null}
          </SectionCard>
        </div>
      </div>
    </ToolLayout>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
    </div>
  )
}

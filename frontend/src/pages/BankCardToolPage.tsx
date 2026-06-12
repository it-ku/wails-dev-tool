import * as React from "react"
import { CreditCard, RefreshCw } from "lucide-react"
import { toast } from "sonner"

import { ResultList } from "@/components/common/ResultList"
import { SectionCard } from "@/components/common/SectionCard"
import { ToolLayout } from "@/components/layout/ToolLayout"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { getBankList, getBinsByBank } from "@/data/banks"

import {
  generateBankCards,
  validateBankCard,
  type BankCardResult,
  type BankCardOptions,
} from "@/lib/bankcard-utils"

export function BankCardToolPage() {
  const banks = getBankList()
  const initialOptions: BankCardOptions = {
    bankName: banks[0],
    cardType: "debit",
    count: 10,
  }
  const [options, setOptions] = React.useState<BankCardOptions>(initialOptions)
  const [results, setResults] = React.useState<BankCardResult[]>(() =>
    generateBankCards(initialOptions)
  )
  const [validateInput, setValidateInput] = React.useState("")
  const [validateResult, setValidateResult] = React.useState<ReturnType<typeof validateBankCard> | null>(null)

  const generate = React.useCallback(() => {
    const bins = getBinsByBank(options.bankName, options.cardType)
    if (!bins.length) {
      toast.error(`${options.bankName} 暂无${options.cardType === 'debit' ? '借记卡' : '信用卡'} BIN 数据`)
      return
    }
    const values = generateBankCards(options)
    setResults(values)
    toast.success(`已生成 ${values.length} 个银行卡号`)
  }, [options])


  return (
    <ToolLayout icon={CreditCard} title="银行卡号生成器" description="生成带 Luhn 校验位的测试卡号，并支持校验">
      <div className="grid min-h-[560px] grid-cols-[320px_minmax(0,1fr)] gap-4">
        <SectionCard title="生成配置" description="BIN 为常见银行子集">
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>银行</Label>
              <Select
                value={options.bankName}
                onChange={(event) =>
                  setOptions((current) => ({ ...current, bankName: event.target.value }))
                }
              >
                {banks.map((bank) => (
                  <option key={bank} value={bank}>
                    {bank}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-2">
              <Label>卡类型</Label>
              <Select
                value={options.cardType}
                onChange={(event) =>
                  setOptions((current) => ({
                    ...current,
                    cardType: event.target.value as BankCardOptions["cardType"],
                  }))
                }
              >
                <option value="debit">借记卡</option>
                <option value="credit">信用卡</option>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>数量</Label>
              <Input
                type="number"
                min={1}
                max={100}
                value={options.count}
                onChange={(event) =>
                  setOptions((current) => ({ ...current, count: Number(event.target.value) }))
                }
              />
            </div>
            <Button type="button" className="w-full" onClick={generate}>
              <RefreshCw />
              生成
            </Button>
          </div>
        </SectionCard>
        <div className="flex min-h-0 flex-col gap-4">
          <ResultList
            items={results.map((item) => ({
              id: item.cardNumber,
              primary: item.formattedNumber,
              secondary: `${item.bankName} · ${item.cardType} · ${item.network}`,
              meta: item.cardNumber,
            }))}
            emptyText="点击生成银行卡号"
            fileName="bankcard-list.txt"
          />
          <SectionCard title="Luhn 校验">
            <div className="flex items-center gap-2">
              <Input
                value={validateInput}
                onChange={(event) => setValidateInput(event.target.value)}
                placeholder="输入银行卡号"
              />
              <Button
                type="button"
                onClick={() => setValidateResult(validateBankCard(validateInput))}
              >
                校验
              </Button>
            </div>
            {validateResult ? (
              <div className="mt-3 flex items-center gap-2 text-sm">
                <Badge variant={validateResult.valid ? "default" : "destructive"}>
                  {validateResult.valid ? "通过" : "未通过"}
                </Badge>
                <span className="text-muted-foreground">{validateResult.message}</span>
              </div>
            ) : null}
          </SectionCard>
        </div>
      </div>
    </ToolLayout>
  )
}

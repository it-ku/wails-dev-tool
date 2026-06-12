import * as React from "react"
import { Braces, Download, RotateCcw, Shuffle, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { CopyButton } from "@/components/common/CopyButton"
import { MonacoEditor } from "@/components/editor/MonacoEditor"
import { ToolLayout } from "@/components/layout/ToolLayout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  formatJson,
  jsonToGoStruct,
  jsonToTypeScript,
  minifyJson,
  queryJsonPath,
  validateJson,
} from "@/lib/json-utils"
import { downloadText } from "@/lib/utils"

type JsonTab = "format" | "minify" | "validate" | "jsonpath" | "typescript" | "golang"

const SAMPLE_JSON = `{
  "name": "DevTools",
  "features": ["json", "crypto", "uuid"],
  "active": true
}`

export function JsonToolPage() {
  const [input, setInput] = React.useState(SAMPLE_JSON)
  const [output, setOutput] = React.useState("")
  const [activeTab, setActiveTab] = React.useState<JsonTab>("format")
  const [indent, setIndent] = React.useState<"2" | "4" | "tab">("2")
  const [jsonPath, setJsonPath] = React.useState("$..features")

  const outputLanguage =
    activeTab === "typescript" ? "typescript" : activeTab === "golang" ? "go" : "json"

  const run = React.useCallback(
    (tab = activeTab) => {
      const indentation = indent === "tab" ? "\t" : Number(indent) === 4 ? 4 : 2
      const result =
        tab === "format"
          ? formatJson(input, indentation)
          : tab === "minify"
            ? minifyJson(input)
            : tab === "jsonpath"
              ? queryJsonPath(input, jsonPath)
              : tab === "typescript"
                ? jsonToTypeScript(input)
                : tab === "golang"
                  ? jsonToGoStruct(input)
                  : (() => {
                      const validation = validateJson(input)
                      return {
                        result: validation.valid
                          ? "JSON 格式有效"
                          : `JSON 格式错误：${validation.error}`,
                        error: validation.valid ? null : validation.error,
                      }
                    })()

      setOutput(result.result)
      if (result.error) {
        toast.error(result.error)
      } else {
        toast.success("处理完成")
      }
    },
    [activeTab, indent, input, jsonPath]
  )

  return (
    <ToolLayout icon={Braces} title="JSON 处理工具" description="格式化、压缩、校验、JSONPath 查询和类型生成">
      <div className="flex h-full min-h-[560px] flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as JsonTab)}>
            <TabsList className="flex flex-wrap">
              <TabsTrigger value="format">格式化</TabsTrigger>
              <TabsTrigger value="minify">压缩</TabsTrigger>
              <TabsTrigger value="validate">校验</TabsTrigger>
              <TabsTrigger value="jsonpath">JSONPath</TabsTrigger>
              <TabsTrigger value="typescript">TS 类型</TabsTrigger>
              <TabsTrigger value="golang">Go 结构体</TabsTrigger>
            </TabsList>
          </Tabs>
          <div className="flex items-center gap-2">
            <Label htmlFor="json-indent">缩进</Label>
            <Select
              id="json-indent"
              className="w-24"
              value={indent}
              onChange={(event) => setIndent(event.target.value as "2" | "4" | "tab")}
            >
              <option value="2">2 空格</option>
              <option value="4">4 空格</option>
              <option value="tab">Tab</option>
            </Select>
          </div>
        </div>
        {activeTab === "jsonpath" ? (
          <div className="flex items-center gap-2">
            <Input value={jsonPath} onChange={(event) => setJsonPath(event.target.value)} />
            <Button type="button" onClick={() => run("jsonpath")}>
              查询
            </Button>
          </div>
        ) : null}
        <div className="grid min-h-0 flex-1 grid-cols-2 gap-4">
          <MonacoEditor
            className="min-h-0 overflow-hidden rounded-lg border border-border"
            value={input}
            onChange={setInput}
          />
          <MonacoEditor
            className="min-h-0 overflow-hidden rounded-lg border border-border"
            value={output}
            language={outputLanguage}
            readOnly
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={() => run()}>
              执行
            </Button>
            <Button type="button" variant="outline" onClick={() => run("format")}>
              格式化
            </Button>
            <Button type="button" variant="outline" onClick={() => run("minify")}>
              压缩
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setInput(output)
                setOutput(input)
              }}
            >
              <Shuffle />
              交换
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setInput("")
                setOutput("")
              }}
            >
              <Trash2 />
              清空
            </Button>
            <Button type="button" variant="outline" onClick={() => setInput(SAMPLE_JSON)}>
              <RotateCcw />
              示例
            </Button>
          </div>
          <div className="flex gap-2">
            <CopyButton value={output} label="复制输出" />
            <Button
              type="button"
              variant="outline"
              onClick={() => downloadText("json-tool-output.txt", output)}
              disabled={!output}
            >
              <Download />
              下载
            </Button>
          </div>
        </div>
      </div>
    </ToolLayout>
  )
}

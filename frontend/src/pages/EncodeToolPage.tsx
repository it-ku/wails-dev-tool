import * as React from "react"
import { Download, Eraser, Shuffle, Upload } from "lucide-react"
import { toast } from "sonner"

import { CopyButton } from "@/components/common/CopyButton"
import { ToolLayout } from "@/components/layout/ToolLayout"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import {
  base64Decode,
  base64Encode,
  base64ToBlob,
  base64UrlDecode,
  base64UrlEncode,
  fileToBase64,
  hexDecode,
  hexEncode,
  htmlDecode,
  htmlEncode,
  morseDecode,
  morseEncode,
  unicodeDecode,
  unicodeEncode,
  urlDecode,
  urlEncode,
} from "@/lib/encode-utils"

type EncodeTab = "base64" | "url" | "html" | "unicode" | "hex" | "morse"

export function EncodeToolPage() {
  const [activeTab, setActiveTab] = React.useState<EncodeTab>("base64")
  const [input, setInput] = React.useState("Hello, 世界")
  const [output, setOutput] = React.useState("")
  const [base64Mode, setBase64Mode] = React.useState<"standard" | "urlsafe">("standard")

  const transform = React.useCallback(
    (direction: "encode" | "decode") => {
      try {
        const result =
          activeTab === "base64"
            ? direction === "encode"
              ? base64Mode === "urlsafe"
                ? base64UrlEncode(input)
                : base64Encode(input)
              : base64Mode === "urlsafe"
                ? base64UrlDecode(input)
                : base64Decode(input)
            : activeTab === "url"
              ? direction === "encode"
                ? urlEncode(input)
                : urlDecode(input)
              : activeTab === "html"
                ? direction === "encode"
                  ? htmlEncode(input)
                  : htmlDecode(input)
                : activeTab === "unicode"
                  ? direction === "encode"
                    ? unicodeEncode(input)
                    : unicodeDecode(input)
                  : activeTab === "hex"
                    ? direction === "encode"
                      ? hexEncode(input)
                      : hexDecode(input)
                    : direction === "encode"
                      ? morseEncode(input)
                      : morseDecode(input)
        setOutput(result)
        toast.success(direction === "encode" ? "编码完成" : "解码完成")
      } catch (error) {
        toast.error((error as Error).message)
      }
    },
    [activeTab, base64Mode, input]
  )

  const downloadBlob = React.useCallback(() => {
    try {
      const url = URL.createObjectURL(base64ToBlob(output || input))
      const link = document.createElement("a")
      link.href = url
      link.download = "decoded-file"
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
    } catch (error) {
      toast.error((error as Error).message)
    }
  }, [input, output])

  return (
    <ToolLayout icon={Shuffle} title="编码 / 解码工具" description="Base64、URL、HTML 实体、Unicode、Hex 和 Morse 转换">
      <div className="flex max-w-5xl flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as EncodeTab)}>
            <TabsList>
              <TabsTrigger value="base64">Base64</TabsTrigger>
              <TabsTrigger value="url">URL</TabsTrigger>
              <TabsTrigger value="html">HTML 实体</TabsTrigger>
              <TabsTrigger value="unicode">Unicode</TabsTrigger>
              <TabsTrigger value="hex">Hex</TabsTrigger>
              <TabsTrigger value="morse">Morse</TabsTrigger>
            </TabsList>
          </Tabs>
          {activeTab === "base64" ? (
            <div className="flex items-center gap-2">
              <Label htmlFor="base64-mode">模式</Label>
              <Select
                id="base64-mode"
                className="w-36"
                value={base64Mode}
                onChange={(event) => setBase64Mode(event.target.value as "standard" | "urlsafe")}
              >
                <option value="standard">标准 Base64</option>
                <option value="urlsafe">URL Safe</option>
              </Select>
            </div>
          ) : null}
        </div>
        <Label>输入</Label>
        <Textarea
          className="min-h-48 font-mono"
          value={input}
          onChange={(event) => setInput(event.target.value)}
        />
        {activeTab === "base64" ? (
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" asChild>
              <label>
                <Upload />
                选择文件
                <input
                  className="hidden"
                  type="file"
                  onChange={(event) => {
                    const file = event.target.files?.[0]
                    if (file) {
                      void fileToBase64(file).then(setInput)
                    }
                  }}
                />
              </label>
            </Button>
            <Button type="button" variant="outline" onClick={downloadBlob}>
              <Download />
              Base64 下载文件
            </Button>
          </div>
        ) : null}
        <div className="flex flex-wrap justify-center gap-2">
          <Button type="button" onClick={() => transform("encode")}>
            编码
          </Button>
          <Button type="button" variant="outline" onClick={() => transform("decode")}>
            解码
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
            <Eraser />
            清空
          </Button>
        </div>
        <div className="flex items-center justify-between gap-2">
          <Label>输出</Label>
          <CopyButton value={output} label="复制输出" />
        </div>
        <Textarea className="min-h-48 font-mono" value={output} readOnly />
      </div>
    </ToolLayout>
  )
}

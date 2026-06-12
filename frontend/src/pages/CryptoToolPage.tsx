import * as React from "react"
import { FileUp, LockKeyhole, RefreshCw } from "lucide-react"
import { toast } from "sonner"

import { CopyButton } from "@/components/common/CopyButton"
import { SectionCard } from "@/components/common/SectionCard"
import { ToolLayout } from "@/components/layout/ToolLayout"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import {
  HASH_ALGORITHMS,
  aesDecryptLegacy,
  aesEncryptLegacy,
  computeFileHash,
  computeHash,
  computeHmac,
  generateRandomIv,
  generateRandomKey,
  type AesKeySize,
  type AesMode,
  type HashAlgorithm,
  type HmacAlgorithm,
  type OutputFormat,
} from "@/lib/crypto-utils"
import { aesGcmDecrypt, aesGcmEncrypt } from "@/lib/webcrypto-aes"

type CryptoTab = "hash" | "hmac" | "aes"

export function CryptoToolPage() {
  const [activeTab, setActiveTab] = React.useState<CryptoTab>("hash")
  const [hashInput, setHashInput] = React.useState("hello")
  const [hashFormat, setHashFormat] = React.useState<OutputFormat>("hex")
  const [hashResults, setHashResults] = React.useState<Record<HashAlgorithm, string>>({
    MD5: "",
    SHA1: "",
    SHA256: "",
    SHA512: "",
    "SHA3-256": "",
  })
  const [hmacMessage, setHmacMessage] = React.useState("hello")
  const [hmacKey, setHmacKey] = React.useState("secret")
  const [hmacAlgorithm, setHmacAlgorithm] = React.useState<HmacAlgorithm>("SHA256")
  const [hmacFormat, setHmacFormat] = React.useState<OutputFormat>("hex")
  const [hmacResult, setHmacResult] = React.useState("")
  const [aesMode, setAesMode] = React.useState<AesMode>("GCM")
  const [aesKeySize, setAesKeySize] = React.useState<AesKeySize>(256)
  const [aesKey, setAesKey] = React.useState(() => generateRandomKey(256))
  const [aesIv, setAesIv] = React.useState(() => generateRandomIv(16))
  const [aesFormat, setAesFormat] = React.useState<OutputFormat>("base64")
  const [aesInput, setAesInput] = React.useState("hello")
  const [aesOutput, setAesOutput] = React.useState("")

  const computeHashes = React.useCallback(() => {
    const next = Object.fromEntries(
      HASH_ALGORITHMS.map((algorithm) => [
        algorithm,
        computeHash(hashInput, algorithm, hashFormat),
      ])
    ) as Record<HashAlgorithm, string>
    setHashResults(next)
    toast.success("Hash 计算完成")
  }, [hashFormat, hashInput])

  const computeSelectedHmac = React.useCallback(() => {
    setHmacResult(computeHmac(hmacMessage, hmacKey, hmacAlgorithm, hmacFormat))
    toast.success("HMAC 计算完成")
  }, [hmacAlgorithm, hmacFormat, hmacKey, hmacMessage])

  const runAes = React.useCallback(
    async (direction: "encrypt" | "decrypt") => {
      const result =
        aesMode === "GCM"
          ? direction === "encrypt"
            ? await aesGcmEncrypt({
                plaintext: aesInput,
                keyHex: aesKey,
                outputFormat: aesFormat,
              })
            : await aesGcmDecrypt({ envelope: aesInput, keyHex: aesKey })
          : direction === "encrypt"
            ? aesEncryptLegacy({
                plaintext: aesInput,
                keyHex: aesKey,
                ivHex: aesIv,
                mode: aesMode,
                outputFormat: aesFormat,
              })
            : aesDecryptLegacy({
                ciphertext: aesInput,
                keyHex: aesKey,
                ivHex: aesIv,
                mode: aesMode,
                inputFormat: aesFormat,
              })
      setAesOutput(result.result)
      if (result.error) {
        toast.error(result.error)
      } else {
        toast.success(direction === "encrypt" ? "加密完成" : "解密完成")
      }
    },
    [aesFormat, aesInput, aesIv, aesKey, aesMode]
  )

  return (
    <ToolLayout icon={LockKeyhole} title="加密 / 解密工具" description="Hash、HMAC 和 AES 本地加密解密">
      <div className="flex max-w-5xl flex-col gap-4">
        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as CryptoTab)}>
          <TabsList>
            <TabsTrigger value="hash">Hash</TabsTrigger>
            <TabsTrigger value="hmac">HMAC</TabsTrigger>
            <TabsTrigger value="aes">AES 对称加密</TabsTrigger>
          </TabsList>
        </Tabs>
        {activeTab === "hash" ? (
          <SectionCard title="Hash 摘要" description="文本和文件均在本机计算">
            <div className="grid gap-3">
              <div className="flex items-center gap-2">
                <Label htmlFor="hash-format">输出</Label>
                <Select
                  id="hash-format"
                  className="w-28"
                  value={hashFormat}
                  onChange={(event) => setHashFormat(event.target.value as OutputFormat)}
                >
                  <option value="hex">Hex</option>
                  <option value="base64">Base64</option>
                </Select>
              </div>
              <Textarea
                className="min-h-36 font-mono"
                value={hashInput}
                onChange={(event) => setHashInput(event.target.value)}
              />
              <div className="flex flex-wrap gap-2">
                <Button type="button" onClick={computeHashes}>
                  计算 Hash
                </Button>
                <Button variant="outline" asChild>
                  <label>
                    <FileUp />
                    文件 Hash
                    <input
                      className="hidden"
                      type="file"
                      onChange={(event) => {
                        const file = event.target.files?.[0]
                        if (!file) {
                          return
                        }
                        void Promise.all(
                          HASH_ALGORITHMS.map(async (algorithm) => [
                            algorithm,
                            await computeFileHash(file, algorithm),
                          ])
                        ).then((entries) => {
                          setHashResults(Object.fromEntries(entries) as Record<HashAlgorithm, string>)
                          toast.success("文件 Hash 计算完成")
                        })
                      }}
                    />
                  </label>
                </Button>
              </div>
              <div className="divide-y divide-border rounded-lg border border-border">
                {HASH_ALGORITHMS.map((algorithm) => (
                  <div key={algorithm} className="grid grid-cols-[90px_minmax(0,1fr)_auto] items-center gap-3 p-3">
                    <Badge variant="outline">{algorithm}</Badge>
                    <div className="break-all font-mono text-xs">{hashResults[algorithm]}</div>
                    <CopyButton value={hashResults[algorithm]} label="" />
                  </div>
                ))}
              </div>
            </div>
          </SectionCard>
        ) : null}
        {activeTab === "hmac" ? (
          <SectionCard title="HMAC 消息认证码">
            <div className="grid gap-3">
              <div className="grid grid-cols-2 gap-3">
                <Select value={hmacAlgorithm} onChange={(event) => setHmacAlgorithm(event.target.value as HmacAlgorithm)}>
                  <option value="MD5">HMAC-MD5</option>
                  <option value="SHA256">HMAC-SHA256</option>
                  <option value="SHA512">HMAC-SHA512</option>
                </Select>
                <Select value={hmacFormat} onChange={(event) => setHmacFormat(event.target.value as OutputFormat)}>
                  <option value="hex">Hex</option>
                  <option value="base64">Base64</option>
                </Select>
              </div>
              <Input value={hmacKey} onChange={(event) => setHmacKey(event.target.value)} placeholder="密钥" />
              <Textarea className="min-h-36 font-mono" value={hmacMessage} onChange={(event) => setHmacMessage(event.target.value)} />
              <Button type="button" onClick={computeSelectedHmac}>计算 HMAC</Button>
              <div className="flex items-start gap-2 rounded-lg border border-border p-3">
                <div className="min-w-0 flex-1 break-all font-mono text-sm">{hmacResult}</div>
                <CopyButton value={hmacResult} label="" />
              </div>
            </div>
          </SectionCard>
        ) : null}
        {activeTab === "aes" ? (
          <SectionCard title="AES 加密 / 解密" description="GCM 使用 WebCrypto，默认 AES-GCM-256 与 12 字节随机 IV">
            <div className="grid gap-3">
              <div className="grid grid-cols-3 gap-3">
                <Select value={aesMode} onChange={(event) => setAesMode(event.target.value as AesMode)}>
                  <option value="GCM">AES-GCM</option>
                  <option value="CBC">AES-CBC</option>
                  <option value="ECB">AES-ECB</option>
                </Select>
                <Select
                  value={aesKeySize}
                  onChange={(event) => {
                    const size = Number(event.target.value) as AesKeySize
                    setAesKeySize(size)
                    setAesKey(generateRandomKey(size))
                  }}
                >
                  <option value={128}>128 位</option>
                  <option value={192}>192 位</option>
                  <option value={256}>256 位</option>
                </Select>
                <Select value={aesFormat} onChange={(event) => setAesFormat(event.target.value as OutputFormat)}>
                  <option value="base64">Base64</option>
                  <option value="hex">Hex</option>
                </Select>
              </div>
              <div className="flex gap-2">
                <Input className="font-mono" value={aesKey} onChange={(event) => setAesKey(event.target.value)} />
                <Button type="button" variant="outline" onClick={() => setAesKey(generateRandomKey(aesKeySize))}>
                  <RefreshCw />
                  密钥
                </Button>
              </div>
              {aesMode !== "GCM" ? (
                <div className="flex gap-2">
                  <Input className="font-mono" value={aesIv} onChange={(event) => setAesIv(event.target.value)} />
                  <Button type="button" variant="outline" onClick={() => setAesIv(generateRandomIv(16))}>
                    <RefreshCw />
                    IV
                  </Button>
                </div>
              ) : null}
              <Textarea className="min-h-36 font-mono" value={aesInput} onChange={(event) => setAesInput(event.target.value)} />
              <div className="flex gap-2">
                <Button type="button" onClick={() => void runAes("encrypt")}>加密</Button>
                <Button type="button" variant="outline" onClick={() => void runAes("decrypt")}>解密</Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setAesInput(aesOutput)
                    setAesOutput(aesInput)
                  }}
                >
                  交换
                </Button>
              </div>
              <div className="flex items-start gap-2 rounded-lg border border-border p-3">
                <div className="min-h-16 min-w-0 flex-1 break-all font-mono text-sm">{aesOutput}</div>
                <CopyButton value={aesOutput} label="" />
              </div>
            </div>
          </SectionCard>
        ) : null}
      </div>
    </ToolLayout>
  )
}

import { CopyButton } from "@/components/common/CopyButton"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { downloadText } from "@/lib/utils"

export type ResultListItem = {
  id: string
  primary: string
  secondary?: string
  meta?: string
}

type ResultListProps = {
  items: ResultListItem[]
  emptyText: string
  fileName: string
}

export function ResultList({ items, emptyText, fileName }: ResultListProps) {
  const allText = items.map((item) => item.primary).join("\n")

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <div className="flex flex-wrap justify-end gap-2">
        <CopyButton value={allText} label="复制全部" />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => downloadText(fileName, allText)}
          disabled={!items.length}
        >
          下载 .txt
        </Button>
      </div>
      <ScrollArea className="min-h-72 flex-1 rounded-lg border border-border">
        {items.length ? (
          <div className="divide-y divide-border">
            {items.map((item) => (
              <div
                key={item.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 p-3"
              >
                <div className="min-w-0">
                  <div className="break-all font-mono text-sm">{item.primary}</div>
                  {item.secondary ? (
                    <div className="mt-1 text-xs text-muted-foreground">
                      {item.secondary}
                    </div>
                  ) : null}
                  {item.meta ? (
                    <div className="mt-1 text-xs text-muted-foreground">
                      {item.meta}
                    </div>
                  ) : null}
                </div>
                <CopyButton value={item.primary} label="" />
              </div>
            ))}
          </div>
        ) : (
          <div className="flex h-72 items-center justify-center text-sm text-muted-foreground">
            {emptyText}
          </div>
        )}
      </ScrollArea>
    </div>
  )
}

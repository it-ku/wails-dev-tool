import * as React from "react"
import { Select as SelectPrimitive } from "radix-ui"
import { Check, ChevronDown } from "lucide-react"

import { cn } from "@/lib/utils"

type SelectOption = {
  value: string
  label: React.ReactNode
  disabled?: boolean
}

type SelectProps = Omit<
  React.SelectHTMLAttributes<HTMLSelectElement>,
  "children" | "onChange" | "size"
> & {
  children: React.ReactNode
  onChange?: React.ChangeEventHandler<HTMLSelectElement>
}

function getSelectOptions(children: React.ReactNode) {
  return React.Children.toArray(children).flatMap<SelectOption>((child) => {
    if (!React.isValidElement<React.OptionHTMLAttributes<HTMLOptionElement>>(child)) {
      return []
    }

    if (child.type !== "option") {
      return []
    }

    const { children: label, disabled, value } = child.props

    return [
      {
        value: value?.toString() ?? "",
        label,
        disabled,
      },
    ]
  })
}

function Select({
  className,
  children,
  value,
  defaultValue,
  onChange,
  disabled,
  required,
  name,
  id,
  autoComplete,
  form,
  ...props
}: SelectProps) {
  const options = React.useMemo(() => getSelectOptions(children), [children])
  const selectedOption = options.find((option) => option.value === value)

  return (
    <SelectPrimitive.Root
      value={value?.toString()}
      defaultValue={defaultValue?.toString()}
      disabled={disabled}
      required={required}
      name={name}
      autoComplete={autoComplete}
      form={form}
      onValueChange={(nextValue) =>
        onChange?.({
          target: { value: nextValue },
          currentTarget: { value: nextValue },
        } as React.ChangeEvent<HTMLSelectElement>)
      }
    >
      <SelectPrimitive.Trigger
        id={id}
        data-slot="select"
        className={cn(
          "flex h-8 w-full items-center justify-between gap-2 rounded-lg border border-input bg-card px-3 py-1 text-left text-sm text-foreground shadow-xs outline-none transition-colors hover:border-primary/50 hover:bg-muted/40 focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-50 [&>span]:min-w-0 [&>span]:truncate",
          className
        )}
        {...props}
      >
        <SelectPrimitive.Value>
          {selectedOption?.label}
        </SelectPrimitive.Value>
        <SelectPrimitive.Icon asChild>
          <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          className="z-50 max-h-72 min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-lg border border-border bg-popover text-popover-foreground shadow-lg"
          position="popper"
          sideOffset={4}
        >
          <SelectPrimitive.Viewport className="p-1">
            {options.map((option) => (
              <SelectPrimitive.Item
                key={option.value}
                value={option.value}
                disabled={option.disabled}
                className="relative flex h-8 cursor-default select-none items-center rounded-md py-1 pr-8 pl-8 text-sm outline-none transition-colors data-[disabled]:pointer-events-none data-[highlighted]:bg-primary data-[highlighted]:text-primary-foreground data-[state=checked]:bg-accent/10 data-[state=checked]:text-accent data-[disabled]:opacity-50"
              >
                <SelectPrimitive.ItemIndicator className="absolute left-2 flex size-4 items-center justify-center">
                  <Check className="size-4" />
                </SelectPrimitive.ItemIndicator>
                <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  )
}

function NativeSelect({
  className,
  children,
  ...props
}: React.ComponentProps<"select">) {
  return (
    <div className="relative">
      <select
        data-slot="select"
        className={cn(
          "h-8 w-full appearance-none rounded-lg border border-input bg-card px-3 py-1 pr-9 text-sm text-foreground shadow-xs outline-none transition-colors hover:border-primary/50 hover:bg-muted/40 focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
    </div>
  )
}

export {
  Select,
  NativeSelect,
}

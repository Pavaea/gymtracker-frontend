import * as React from "react"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-11 w-full min-w-0 rounded-control border border-border bg-surface-2 px-3 text-base text-fg placeholder:text-fg-muted selection:bg-gold selection:text-on-gold transition-colors duration-150 ease-out outline-none motion-reduce:transition-none",
        "file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-fg",
        "focus-visible:border-gold focus-visible:ring-2 focus-visible:ring-gold-subtle",
        "aria-invalid:border-danger disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

export { Input }

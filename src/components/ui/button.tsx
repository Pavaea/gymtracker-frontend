import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-control text-base font-medium transition-colors duration-150 ease-out outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-5 [&_svg]:shrink-0 shrink-0 motion-reduce:transition-none",
    {
        variants: {
            variant: {
                default: "bg-gold text-on-gold hover:bg-gold-hover active:bg-gold-hover",
                secondary:
                    "bg-surface-2 text-fg border border-border hover:border-border-strong active:bg-surface-3",
                ghost: "text-fg-secondary hover:bg-surface-2 hover:text-fg active:bg-surface-3",
                destructive: "text-danger hover:bg-danger-subtle",
            },
            size: {
                default: "h-11 px-4 lg:h-10",
                icon: "size-11 lg:size-10",
            },
        },
        defaultVariants: {
            variant: "default",
            size: "default",
        },
    }
)

function Button({
                    className,
                    variant,
                    size,
                    asChild = false,
                    ...props
                }: React.ComponentProps<"button"> &
    VariantProps<typeof buttonVariants> & {
    asChild?: boolean
}) {
    const Comp = asChild ? Slot : "button"

    return (
        <Comp
            data-slot="button"
            className={cn(buttonVariants({ variant, size, className }))}
            {...props}
        />
    )
}

export { Button }

"use client"

import * as React from "react"
import * as TogglePrimitive from "@radix-ui/react-toggle"
import { type VariantProps, cva } from "class-variance-authority"

import { cn } from "@/lib/utils"

const toggleVariants = cva(
    "pbx-inline-flex pbx-items-center pbx-justify-center pbx-rounded-md pbx-text-sm pbx-font-medium pbx-transition-colors data-[state=on]:pbx-bg-accent data-[state=on]:pbx-text-accent-foreground focus-visible:pbx-outline-none focus-visible:pbx-ring-2 focus-visible:pbx-ring-ring focus-visible:pbx-ring-offset-2 disabled:pbx-pointer-events-none disabled:pbx-opacity-50 pbx-ring-offset-background hover:pbx-bg-muted hover:pbx-text-muted-foreground",
    {
        variants: {
            variant: {
                default: "pbx-bg-transparent",
                outline: "pbx-bg-transparent pbx-border pbx-border-input hover:pbx-bg-accent hover:pbx-text-accent-foreground"
            },
            size: {
                default: "pbx-h-10 pbx-px-3",
                sm: "pbx-h-9 pbx-px-2.5",
                lg: "pbx-h-11 pbx-px-5"
            }
        },
        defaultVariants: {
            variant: "default",
            size: "default"
        }
    }
)

const Toggle = React.forwardRef<
    React.ElementRef<typeof TogglePrimitive.Root>,
    React.ComponentPropsWithoutRef<typeof TogglePrimitive.Root> & VariantProps<typeof toggleVariants>
>(({ className, variant, size, ...props }, ref) => (
    <TogglePrimitive.Root ref={ref} className={cn(toggleVariants({ variant, size, className }))} {...props} />
))

Toggle.displayName = TogglePrimitive.Root.displayName

export { Toggle, toggleVariants }

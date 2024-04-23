import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { type VariantProps, cva } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
    "pbx-inline-flex pbx-items-center pbx-justify-center pbx-rounded-md pbx-text-sm pbx-font-medium pbx-transition-colors focus-visible:pbx-outline-none disabled:pbx-opacity-50 disabled:pbx-pointer-events-none pbx-ring-offset-background",
    {
        variants: {
            variant: {
                default: "pbx-bg-primary pbx-text-primary-foreground hover:pbx-bg-primary/90",
                default2: "pbx-bg-slate-500 pbx-text-white hover:pbx-bg-slate-600/90",
                pfx: "pbx-bg-pricefx-blue pbx-text-primary-foreground hover:pbx-bg-pricefx-blue/90",
                gradient: "pbx-bg-gradient-to-br pbx-from-cyan-500 pbx-to-blue-500 pbx-text-white hover:opacity-90",
                success: "pbx-bg-green-600 pbx-text-secondary-foreground hover:pbx-bg-green-600/90",
                destructive: "pbx-bg-destructive pbx-text-destructive-foreground hover:pbx-bg-destructive/90",
                outline: "pbx-border pbx-border-input hover:pbx-bg-accent hover:pbx-text-accent-foreground",
                secondary: "pbx-bg-secondary pbx-text-secondary-foreground hover:pbx-bg-secondary/90",
                ghost: "hover:pbx-bg-accent hover:pbx-text-accent-foreground",
                link: "underline-offset-4 hover:pbx-underline pbx-text-primary",
                blank: "",
            },
            size: {
                default: "pbx-h-10 pbx-py-2 pbx-px-4",
                xs: "pbx-h-6 pbx-px-3 pbx-rounded-md",
                sm: "pbx-h-9 pbx-px-3 pbx-rounded-md",
                lg: "pbx-h-11 pbx-px-8 pbx-rounded-md"
            }
        },
        defaultVariants: {
            variant: "default",
            size: "default"
        }
    }
)

export interface ButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement>,
        VariantProps<typeof buttonVariants> {
    asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant, size, asChild = false, ...props }, ref) => {
        const Comp = asChild ? Slot : "button"
        return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    }
)
Button.displayName = "Button"

export { Button, buttonVariants }

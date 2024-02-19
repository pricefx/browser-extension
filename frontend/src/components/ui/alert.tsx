import * as React from "react"
import { type VariantProps, cva } from "class-variance-authority"

import { cn } from "@/lib/utils"

const alertVariants = cva(
    "pbx-relative pbx-w-full pbx-rounded-lg pbx-border pbx-p-4 [&>svg]:pbx-absolute [&>svg]:pbx-text-foreground [&>svg]:pbx-left-4 [&>svg]:pbx-top-4 [&>svg+div]:translate-y-[-3px] [&:has(svg)]:pbx-pl-11",
    {
        variants: {
            variant: {
                default: "pbx-bg-background pbx-text-foreground",
                destructive:
                    "pbx-text-destructive pbx-border-destructive/50 dark:pbx-border-destructive [&>svg]:pbx-text-destructive pbx-text-destructive",
                warning:
                    "pbx-text-amber-500 pbx-border-amber-500/50 dark:pbx-border-amber-500 [&>svg]:pbx-text-amber-500 pbx-text-amber-500"
            }
        },
        defaultVariants: {
            variant: "default"
        }
    }
)

const Alert = React.forwardRef<
    HTMLDivElement,
    React.HTMLAttributes<HTMLDivElement> & VariantProps<typeof alertVariants>
>(({ className, variant, ...props }, ref) => (
    <div ref={ref} role="alert" className={cn(alertVariants({ variant }), className)} {...props} />
))
Alert.displayName = "Alert"

const AlertTitle = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLHeadingElement>>(
    ({ className, ...props }, ref) => (
        <h5 ref={ref} className={cn("pbx-mb-1 pbx-text-base pbx-font-medium pbx-leading-none pbx-tracking-tight", className)} {...props} />
    )
)
AlertTitle.displayName = "AlertTitle"

const AlertDescription = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
    ({ className, ...props }, ref) => (
        <div ref={ref} className={cn("pbx-text-sm [&_p]:pbx-leading-relaxed", className)} {...props} />
    )
)
AlertDescription.displayName = "AlertDescription"

export { Alert, AlertTitle, AlertDescription }

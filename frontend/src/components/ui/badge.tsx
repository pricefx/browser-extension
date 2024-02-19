import * as React from "react"
import { type VariantProps, cva } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
    "pbx-inline-flex pbx-items-center pbx-border pbx-rounded-full pbx-px-2.5 pbx-py-0.5 pbx-text-xs pbx-font-semibold pbx-transition-colors focus:pbx-outline-none focus:pbx-ring-2 focus:pbx-ring-ring focus:pbx-ring-offset-2",
    {
        variants: {
            variant: {
                default: "pbx-bg-primary hover:pbx-bg-primary/80 pbx-border-transparent pbx-text-primary-foreground",
                secondary: "pbx-bg-secondary hover:pbx-bg-secondary/80 pbx-border-transparent pbx-text-secondary-foreground",
                destructive: "pbx-bg-destructive hover:pbx-bg-destructive/80 pbx-border-transparent pbx-text-destructive-foreground",
                outline: "pbx-text-foreground pbx-border-foreground",
                outlineFaded: "pbx-text-foreground/50 pbx-border-foreground/50",
                ghost: "pbx-text-foreground pbx-border-foreground pbx-border-0"
            }
        },
        defaultVariants: {
            variant: "default"
        }
    }
)

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
    return <div className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { Badge, badgeVariants }

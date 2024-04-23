import * as React from "react"

import { cn } from "@/lib/utils"

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(({ className, ...props }, ref) => {
    return (
        <textarea
            className={cn(
                "pbx-flex pbx-min-h-[80px] pbx-w-full pbx-rounded-md pbx-border pbx-border-input pbx-bg-transparent pbx-px-3 pbx-py-2 pbx-text-sm pbx-ring-offset-background placeholder:pbx-text-muted-foreground focus-visible:pbx-outline-none focus-visible:pbx-ring-2 focus-visible:pbx-ring-ring focus-visible:pbx-ring-offset-2 disabled:pbx-cursor-not-allowed disabled:pbx-opacity-50",
                className
            )}
            ref={ref}
            {...props}
        />
    )
})
Textarea.displayName = "Textarea"

export { Textarea }

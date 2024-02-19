import * as React from "react"

import { cn } from "@/lib/utils"

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(({ className, type, ...props }, ref) => {
    return (
        <input
            type={type}
            className={cn(
                "pbx-flex pbx-h-10 pbx-w-full pbx-rounded-md pbx-border pbx-border-input pbx-bg-transparent pbx-px-3 pbx-py-2 pbx-text-sm pbx-ring-0 pbx-ring-offset-background file:pbx-border-0 file:pbx-bg-transparent file:pbx-text-sm file:pbx-font-medium placeholder:pbx-text-muted-foreground focus-visible:pbx-outline-none disabled:pbx-cursor-not-allowed disabled:pbx-opacity-50",
                className
            )}
            ref={ref}
            {...props}
        />
    )
})
Input.displayName = "Input"

export { Input }

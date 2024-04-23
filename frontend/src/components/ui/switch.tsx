"use client"

import * as React from "react"
import * as SwitchPrimitives from "@radix-ui/react-switch"

import { cn } from "@/lib/utils"

const Switch = React.forwardRef<
    React.ElementRef<typeof SwitchPrimitives.Root>,
    React.ComponentPropsWithoutRef<typeof SwitchPrimitives.Root> & { thumbClassName?: string }
>(({ className, thumbClassName, ...props }, ref) => (
    <SwitchPrimitives.Root
        className={cn(
            "peer pbx-inline-flex pbx-h-[24px] pbx-w-[44px] shrink-0 pbx-cursor-pointer pbx-items-center pbx-rounded-full pbx-border-2 pbx-border-transparent pbx-transition-colors focus-visible:pbx-outline-none focus-visible:pbx-ring-2 focus-visible:pbx-ring-ring focus-visible:pbx-ring-offset-2 focus-visible:pbx-ring-offset-background disabled:pbx-cursor-not-allowed disabled:pbx-opacity-50 data-[state=checked]:pbx-bg-primary data-[state=unchecked]:pbx-bg-input",
            className
        )}
        {...props}
        ref={ref}>
        <SwitchPrimitives.Thumb
            className={cn(
                "icon-md pbx-pointer-events-none pbx-block pbx-rounded-full pbx-bg-background pbx-p-1 pbx-shadow-lg pbx-ring-0 pbx-transition-transform data-[state=checked]:pbx-translate-x-5 data-[state=unchecked]:pbx-translate-x-0",

                thumbClassName
            )}
        />
    </SwitchPrimitives.Root>
))
Switch.displayName = SwitchPrimitives.Root.displayName

export { Switch }

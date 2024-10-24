import * as React from "react"
import * as CheckboxPrimitive from "@radix-ui/react-checkbox"
import { Check } from "lucide-react"

import { cn } from "@/lib/utils"

const Checkbox = React.forwardRef<
  React.ElementRef<typeof CheckboxPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>
>(({ className, ...props }, ref) => (
  <CheckboxPrimitive.Root
    ref={ref}
    className={cn(
      "pbx-peer pbx-h-4 pbx-w-4 pbx-shrink-0 pbx-rounded-sm pbx-border pbx-border-primary pbx-ring-offset-background focus-visible:pbx-outline-none focus-visible:pbx-ring-2 focus-visible:pbx-ring-ring focus-visible:pbx-ring-offset-2 disabled:pbx-cursor-not-allowed disabled:pbx-opacity-50 data-[state=checked]:pbx-bg-primary data-[state=checked]:pbx-text-primary-foreground",
      className
    )}
    {...props}
  >
    <CheckboxPrimitive.Indicator
      className={cn("pbx-flex pbx-items-center pbx-justify-center pbx-text-current")}
    >
      <Check className="pbx-h-4 pbx-w-4" />
    </CheckboxPrimitive.Indicator>
  </CheckboxPrimitive.Root>
))
Checkbox.displayName = CheckboxPrimitive.Root.displayName

export { Checkbox }

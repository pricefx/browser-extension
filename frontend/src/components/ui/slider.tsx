import * as React from "react"
import * as SliderPrimitive from "@radix-ui/react-slider"

import { cn } from "@/lib/utils"

const Slider = React.forwardRef<
  React.ElementRef<typeof SliderPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root>
>(({ className, ...props }, ref) => (
  <SliderPrimitive.Root
    ref={ref}
    className={cn(
      "pbx-relative pbx-flex pbx-w-full touch-none pbx-select-none pbx-items-center",
      className
    )}
    {...props}
  >
    <SliderPrimitive.Track className="pbx-relative pbx-h-2 pbx-w-full pbx-grow pbx-overflow-hidden pbx-rounded-full pbx-bg-secondary">
      <SliderPrimitive.Range className="pbx-absolute pbx-h-full pbx-bg-primary" />
    </SliderPrimitive.Track>
    <SliderPrimitive.Thumb className="icon-md pbx-block pbx-rounded-full pbx-border-2 pbx-border-primary pbx-bg-background pbx-ring-offset-background pbx-transition-colors focus-visible:pbx-outline-none focus-visible:pbx-ring-2 focus-visible:pbx-ring-ring focus-visible:pbx-ring-offset-2 disabled:pbx-pointer-events-none disabled:pbx-opacity-50" />
  </SliderPrimitive.Root>
))
Slider.displayName = SliderPrimitive.Root.displayName

export { Slider }

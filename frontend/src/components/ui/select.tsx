import * as React from "react"
// @ts-ignore
import * as SelectPrimitive from "@radix-ui/react-select"
import { Check, ChevronDown } from "lucide-react"

import { cn } from "@/lib/utils"

const Select = SelectPrimitive.Root

const SelectGroup = SelectPrimitive.Group

const SelectValue = SelectPrimitive.Value

const SelectTrigger = React.forwardRef<
    React.ElementRef<typeof SelectPrimitive.Trigger>,
    React.ComponentPropsWithoutRef<typeof SelectPrimitive.Trigger>
>(({ className, children, ...props }, ref) => (
    <SelectPrimitive.Trigger
        ref={ref}
        className={cn(
            "pbx-flex pbx-h-10 pbx-w-full pbx-items-center pbx-justify-between pbx-rounded-md pbx-border pbx-border-input pbx-bg-transparent pbx-px-3 pbx-py-2 pbx-text-sm pbx-ring-offset-background placeholder:pbx-text-muted-foreground focus:pbx-outline-none focus:pbx-ring-2 focus:pbx-ring-ring focus:pbx-ring-offset-2 disabled:pbx-cursor-not-allowed disabled:pbx-opacity-50",
            className
        )}
        {...props}>
        {children}
        <SelectPrimitive.Icon asChild>
            <ChevronDown className="icon-sm pbx-opacity-50" />
        </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
))
SelectTrigger.displayName = SelectPrimitive.Trigger.displayName

const SelectContent = React.forwardRef<
    React.ElementRef<typeof SelectPrimitive.Content>,
    React.ComponentPropsWithoutRef<typeof SelectPrimitive.Content>
>(({ className, children, position = "popper", ...props }, ref) => (
    <SelectPrimitive.Portal>
        <SelectPrimitive.Content
            ref={ref}
            className={cn(
                "pbx-relative pbx-z-50 pbx-min-w-[8rem] pbx-overflow-hidden pbx-rounded-md pbx-border pbx-bg-popover pbx-text-popover-foreground pbx-shadow-md data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
                position === "popper" &&
                    "data-[side=bottom]:pbx-translate-y-1 data-[side=left]:pbx--translate-x-1 data-[side=right]:pbx-translate-x-1 data-[side=top]:pbx--translate-y-1",
                className
            )}
            position={position}
            {...props}>
            <SelectPrimitive.Viewport
                className={cn(
                    "pbx-p-1",
                    position === "popper" &&
                        "pbx-h-[var(--radix-select-trigger-height)] pbx-w-full pbx-min-w-[var(--radix-select-trigger-width)]"
                )}>
                {children}
            </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
))
SelectContent.displayName = SelectPrimitive.Content.displayName

const SelectLabel = React.forwardRef<
    React.ElementRef<typeof SelectPrimitive.Label>,
    React.ComponentPropsWithoutRef<typeof SelectPrimitive.Label>
>(({ className, ...props }, ref) => (
    <SelectPrimitive.Label ref={ref} className={cn("pbx-py-1.5 pbx-pl-8 pbx-pr-2 pbx-text-sm pbx-font-semibold", className)} {...props} />
))
SelectLabel.displayName = SelectPrimitive.Label.displayName

const SelectItem = React.forwardRef<
    React.ElementRef<typeof SelectPrimitive.Item>,
    React.ComponentPropsWithoutRef<typeof SelectPrimitive.Item>
>(({ className, children, ...props }, ref) => (
    <SelectPrimitive.Item
        ref={ref}
        className={cn(
            "pbx-relative pbx-flex pbx-w-full pbx-cursor-default pbx-select-none pbx-items-center pbx-rounded-sm pbx-py-1.5 pbx-pl-8 pbx-pr-2 pbx-text-sm pbx-outline-none focus:pbx-bg-accent focus:pbx-text-accent-foreground data-[disabled]:pbx-pointer-events-none data-[disabled]:pbx-opacity-50",
            className
        )}
        {...props}>
        <span className="pbx-absolute pbx-left-2 pbx-flex pbx-h-3.5 pbx-w-3.5 pbx-items-center pbx-justify-center">
            <SelectPrimitive.ItemIndicator>
                <Check className="icon-sm" />
            </SelectPrimitive.ItemIndicator>
        </span>

        <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
))
SelectItem.displayName = SelectPrimitive.Item.displayName

const SelectSeparator = React.forwardRef<
    React.ElementRef<typeof SelectPrimitive.Separator>,
    React.ComponentPropsWithoutRef<typeof SelectPrimitive.Separator>
>(({ className, ...props }, ref) => (
    <SelectPrimitive.Separator ref={ref} className={cn("pbx--mx-1 pbx-my-1 pbx-h-px pbx-bg-muted", className)} {...props} />
))
SelectSeparator.displayName = SelectPrimitive.Separator.displayName

export { Select, SelectGroup, SelectValue, SelectTrigger, SelectContent, SelectLabel, SelectItem, SelectSeparator }

"use client"

import * as React from "react"
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu"
import { Check, ChevronRight, Circle } from "lucide-react"

import { cn } from "@/lib/utils"

const DropdownMenu = DropdownMenuPrimitive.Root

const DropdownMenuTrigger = DropdownMenuPrimitive.Trigger

const DropdownMenuGroup = DropdownMenuPrimitive.Group

const DropdownMenuPortal = DropdownMenuPrimitive.Portal

const DropdownMenuSub = DropdownMenuPrimitive.Sub

const DropdownMenuRadioGroup = DropdownMenuPrimitive.RadioGroup

const DropdownMenuSubTrigger = React.forwardRef<
    React.ElementRef<typeof DropdownMenuPrimitive.SubTrigger>,
    React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.SubTrigger> & {
        inset?: boolean
    }
>(({ className, inset, children, ...props }, ref) => (
    <DropdownMenuPrimitive.SubTrigger
        ref={ref}
        className={cn(
            "pbx-flex pbx-cursor-default pbx-select-none pbx-items-center pbx-rounded-sm pbx-px-2 pbx-py-1.5 pbx-text-sm pbx-outline-none focus:pbx-bg-accent data-[state=open]:pbx-bg-accent",
            inset && "pbx-pl-8",
            className
        )}
        {...props}>
        {children}
        <ChevronRight className="icon-sm pbx-ml-auto" />
    </DropdownMenuPrimitive.SubTrigger>
))
DropdownMenuSubTrigger.displayName = DropdownMenuPrimitive.SubTrigger.displayName

const DropdownMenuSubContent = React.forwardRef<
    React.ElementRef<typeof DropdownMenuPrimitive.SubContent>,
    React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.SubContent>
>(({ className, ...props }, ref) => (
    <DropdownMenuPrimitive.SubContent
        ref={ref}
        className={cn(
            "pbx-z-50 pbx-min-w-[8rem] pbx-overflow-hidden pbx-rounded-md pbx-border pbx-bg-popover pbx-p-1 pbx-text-popover-foreground pbx-shadow-md animate-in data-[side=bottom]:slide-in-from-top-1 data-[side=left]:slide-in-from-right-1 data-[side=right]:slide-in-from-left-1 data-[side=top]:slide-in-from-bottom-1",
            className
        )}
        {...props}
    />
))
DropdownMenuSubContent.displayName = DropdownMenuPrimitive.SubContent.displayName

const DropdownMenuContent = React.forwardRef<
    React.ElementRef<typeof DropdownMenuPrimitive.Content>,
    React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Content>
>(({ className, sideOffset = 4, ...props }, ref) => (
    <DropdownMenuPrimitive.Portal>
        <DropdownMenuPrimitive.Content
            ref={ref}
            sideOffset={sideOffset}
            className={cn(
                "pbx-z-50 pbx-min-w-[8rem] pbx-overflow-hidden pbx-rounded-md pbx-border pbx-bg-popover pbx-p-1 pbx-text-popover-foreground pbx-shadow-md animate-in data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
                className
            )}
            {...props}
        />
    </DropdownMenuPrimitive.Portal>
))
DropdownMenuContent.displayName = DropdownMenuPrimitive.Content.displayName

const DropdownMenuItem = React.forwardRef<
    React.ElementRef<typeof DropdownMenuPrimitive.Item>,
    React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Item> & {
        inset?: boolean
    }
>(({ className, inset, ...props }, ref) => (
    <DropdownMenuPrimitive.Item
        ref={ref}
        className={cn(
            "pbx-relative pbx-flex pbx-cursor-default pbx-select-none pbx-items-center pbx-rounded-sm pbx-px-2 pbx-py-1.5 pbx-text-sm pbx-outline-none pbx-transition-colors focus:pbx-bg-accent focus:pbx-text-accent-foreground data-[disabled]:pbx-pointer-events-none data-[disabled]:pbx-opacity-50",
            inset && "pbx-pl-8",
            className
        )}
        {...props}
    />
))
DropdownMenuItem.displayName = DropdownMenuPrimitive.Item.displayName

const DropdownMenuCheckboxItem = React.forwardRef<
    React.ElementRef<typeof DropdownMenuPrimitive.CheckboxItem>,
    React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.CheckboxItem>
>(({ className, children, checked, ...props }, ref) => (
    <DropdownMenuPrimitive.CheckboxItem
        ref={ref}
        className={cn(
            "pbx-relative pbx-flex pbx-cursor-default pbx-select-none pbx-items-center pbx-rounded-sm pbx-py-1.5 pbx-pl-8 pbx-pr-2 pbx-text-sm pbx-outline-none pbx-transition-colors focus:pbx-bg-accent focus:pbx-text-accent-foreground data-[disabled]:pbx-pointer-events-none data-[disabled]:pbx-opacity-50",
            className
        )}
        checked={checked}
        {...props}>
        <span className="pbx-absolute pbx-left-2 pbx-flex pbx-h-3.5 pbx-w-3.5 pbx-items-center pbx-justify-center">
            <DropdownMenuPrimitive.ItemIndicator>
                <Check className="icon-sm" />
            </DropdownMenuPrimitive.ItemIndicator>
        </span>
        {children}
    </DropdownMenuPrimitive.CheckboxItem>
))
DropdownMenuCheckboxItem.displayName = DropdownMenuPrimitive.CheckboxItem.displayName

const DropdownMenuRadioItem = React.forwardRef<
    React.ElementRef<typeof DropdownMenuPrimitive.RadioItem>,
    React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.RadioItem>
>(({ className, children, ...props }, ref) => (
    <DropdownMenuPrimitive.RadioItem
        ref={ref}
        className={cn(
            "pbx-relative pbx-flex pbx-cursor-default pbx-select-none pbx-items-center pbx-rounded-sm pbx-py-1.5 pbx-pl-8 pbx-pr-2 pbx-text-sm pbx-outline-none pbx-transition-colors focus:pbx-bg-accent focus:pbx-text-accent-foreground data-[disabled]:pbx-pointer-events-none data-[disabled]:pbx-opacity-50",
            className
        )}
        {...props}>
        <span className="pbx-absolute pbx-left-2 pbx-flex pbx-h-3.5 pbx-w-3.5 pbx-items-center pbx-justify-center">
            <DropdownMenuPrimitive.ItemIndicator>
                <Circle className="pbx-h-2 pbx-w-2 pbx-fill-current" />
            </DropdownMenuPrimitive.ItemIndicator>
        </span>
        {children}
    </DropdownMenuPrimitive.RadioItem>
))
DropdownMenuRadioItem.displayName = DropdownMenuPrimitive.RadioItem.displayName

const DropdownMenuLabel = React.forwardRef<
    React.ElementRef<typeof DropdownMenuPrimitive.Label>,
    React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Label> & {
        inset?: boolean
    }
>(({ className, inset, ...props }, ref) => (
    <DropdownMenuPrimitive.Label
        ref={ref}
        className={cn("pbx-px-2 pbx-py-1.5 pbx-text-sm pbx-font-semibold", inset && "pbx-pl-8", className)}
        {...props}
    />
))
DropdownMenuLabel.displayName = DropdownMenuPrimitive.Label.displayName

const DropdownMenuSeparator = React.forwardRef<
    React.ElementRef<typeof DropdownMenuPrimitive.Separator>,
    React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Separator>
>(({ className, ...props }, ref) => (
    <DropdownMenuPrimitive.Separator ref={ref} className={cn("pbx--mx-1 pbx-my-1 pbx-h-px pbx-bg-muted", className)} {...props} />
))
DropdownMenuSeparator.displayName = DropdownMenuPrimitive.Separator.displayName

const DropdownMenuShortcut = ({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) => {
    return <span className={cn("pbx-ml-auto pbx-text-xs pbx-tracking-widest opacity-60", className)} {...props} />
}
DropdownMenuShortcut.displayName = "DropdownMenuShortcut"

export {
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuCheckboxItem,
    DropdownMenuRadioItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuShortcut,
    DropdownMenuGroup,
    DropdownMenuPortal,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
    DropdownMenuRadioGroup
}

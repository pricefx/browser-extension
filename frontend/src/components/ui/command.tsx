import * as React from "react"
import { type DialogProps } from "@radix-ui/react-dialog"
import { Command as CommandPrimitive } from "cmdk"
import { Search } from "lucide-react"

import { Dialog, DialogContent } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

const Command = React.forwardRef<
    React.ElementRef<typeof CommandPrimitive>,
    React.ComponentPropsWithoutRef<typeof CommandPrimitive>
>(({ className, ...props }, ref) => (
    <CommandPrimitive
        ref={ref}
        className={cn(
            "pbx-flex pbx-h-full pbx-w-full pbx-flex-col pbx-overflow-hidden pbx-rounded-md pbx-bg-popover pbx-text-popover-foreground",
            className
        )}
        {...props}
    />
))
Command.displayName = CommandPrimitive.displayName

interface CommandDialogProps extends DialogProps {}

const CommandDialog = ({ children, ...props }: CommandDialogProps) => {
    return (
        <Dialog {...props}>
            <DialogContent className="pbx-overflow-hidden pbx-p-0 pbx-shadow-lg">
                <Command className="[&_[cmdk-group-heading]]:pbx-px-2 [&_[cmdk-group-heading]]:pbx-font-medium [&_[cmdk-group-heading]]:pbx-text-muted-foreground [&_[cmdk-group]:not([hidden])_~[cmdk-group]]:pbx-pt-0 [&_[cmdk-group]]:pbx-px-2 [&_[cmdk-input-wrapper]_svg]:pbx-h-5 [&_[cmdk-input-wrapper]_svg]:pbx-w-5 [&_[cmdk-input]]:pbx-h-12 [&_[cmdk-item]]:pbx-px-2 [&_[cmdk-item]]:pbx-py-3 [&_[cmdk-item]_svg]:pbx-h-5 [&_[cmdk-item]_svg]:pbx-w-5">
                    {children}
                </Command>
            </DialogContent>
        </Dialog>
    )
}

const CommandInput = React.forwardRef<
    React.ElementRef<typeof CommandPrimitive.Input>,
    React.ComponentPropsWithoutRef<typeof CommandPrimitive.Input>
>(({ className, ...props }, ref) => (
    <div className="pbx-flex pbx-items-center pbx-border-b pbx-px-3" cmdk-input-wrapper="">
        <Search className="icon-sm pbx-mr-2 shrink-0 pbx-opacity-50" />
        <CommandPrimitive.Input
            ref={ref}
            className={cn(
                "pbx-flex pbx-h-11 pbx-w-full pbx-rounded-md pbx-bg-transparent pbx-py-3 pbx-text-sm pbx-outline-none placeholder:pbx-text-muted-foreground disabled:pbx-cursor-not-allowed disabled:pbx-opacity-50",
                className
            )}
            {...props}
        />
    </div>
))

CommandInput.displayName = CommandPrimitive.Input.displayName

const CommandList = React.forwardRef<
    React.ElementRef<typeof CommandPrimitive.List>,
    React.ComponentPropsWithoutRef<typeof CommandPrimitive.List>
>(({ className, ...props }, ref) => (
    <CommandPrimitive.List
        ref={ref}
        className={cn("pbx-max-h-[360px] pbx-overflow-y-auto pbx-overflow-x-hidden", className)}
        {...props}
    />
))

CommandList.displayName = CommandPrimitive.List.displayName

const CommandEmpty = React.forwardRef<
    React.ElementRef<typeof CommandPrimitive.Empty>,
    React.ComponentPropsWithoutRef<typeof CommandPrimitive.Empty>
>((props, ref) => <CommandPrimitive.Empty ref={ref} className="pbx-py-6 pbx-text-center pbx-text-sm" {...props} />)

CommandEmpty.displayName = CommandPrimitive.Empty.displayName

const CommandGroup = React.forwardRef<
    React.ElementRef<typeof CommandPrimitive.Group>,
    React.ComponentPropsWithoutRef<typeof CommandPrimitive.Group>
>(({ className, ...props }, ref) => (
    <CommandPrimitive.Group
        ref={ref}
        className={cn(
            "pbx-overflow-hidden pbx-p-1 pbx-text-foreground [&_[cmdk-group-heading]]:pbx-px-2 [&_[cmdk-group-heading]]:pbx-py-1.5 [&_[cmdk-group-heading]]:pbx-text-xs [&_[cmdk-group-heading]]:pbx-font-medium [&_[cmdk-group-heading]]:pbx-text-muted-foreground",
            className
        )}
        {...props}
    />
))

CommandGroup.displayName = CommandPrimitive.Group.displayName

const CommandSeparator = React.forwardRef<
    React.ElementRef<typeof CommandPrimitive.Separator>,
    React.ComponentPropsWithoutRef<typeof CommandPrimitive.Separator>
>(({ className, ...props }, ref) => (
    <CommandPrimitive.Separator ref={ref} className={cn("pbx--mx-1 pbx-h-px pbx-bg-border", className)} {...props} />
))
CommandSeparator.displayName = CommandPrimitive.Separator.displayName

const CommandItem = React.forwardRef<
    React.ElementRef<typeof CommandPrimitive.Item>,
    React.ComponentPropsWithoutRef<typeof CommandPrimitive.Item>
>(({ className, ...props }, ref) => (
    <CommandPrimitive.Item
        ref={ref}
        className={cn(
            "pbx-relative pbx-flex pbx-cursor-default pbx-select-none pbx-items-center pbx-rounded-sm pbx-px-2 pbx-py-1.5 pbx-text-sm pbx-outline-none aria-selected:pbx-bg-accent aria-selected:pbx-text-accent-foreground data-[disabled]:pbx-pointer-events-none data-[disabled]:pbx-opacity-50",
            className
        )}
        {...props}
    />
))

CommandItem.displayName = CommandPrimitive.Item.displayName

const CommandShortcut = ({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) => {
    return <span className={cn("pbx-ml-auto pbx-text-xs pbx-tracking-widest pbx-text-muted-foreground", className)} {...props} />
}
CommandShortcut.displayName = "CommandShortcut"

export {
    Command,
    CommandDialog,
    CommandInput,
    CommandList,
    CommandEmpty,
    CommandGroup,
    CommandItem,
    CommandShortcut,
    CommandSeparator
}

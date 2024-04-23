"use client"

import * as React from "react"
import * as DialogPrimitive from "@radix-ui/react-dialog"
import {X} from "lucide-react"

import {cn} from "@/lib/utils"

const Dialog = DialogPrimitive.Root

const DialogTrigger = DialogPrimitive.Trigger

const overlayZIndex = "pbx-z-[1000]"
const contentZIndex = "pbx-z-[1001]"

const DialogPortal = ({className, children, ...props}: DialogPrimitive.DialogPortalProps) => (
    <DialogPrimitive.Portal className={cn(className)} {...props}>
        <div className={cn("pbx-fixed pbx-inset-0 pbx-flex pbx-items-start pbx-justify-center sm:pbx-items-center", overlayZIndex)}>{children}</div>
    </DialogPrimitive.Portal>
)
DialogPortal.displayName = DialogPrimitive.Portal.displayName

const DialogOverlay = React.forwardRef<
    React.ElementRef<typeof DialogPrimitive.Overlay>,
    React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({className, ...props}, ref) => (
    <DialogPrimitive.Overlay
        ref={ref}
        className={cn(
            "pbx-fixed pbx-inset-0 pbx-bg-background/80 backdrop-blur-sm pbx-transition-all pbx-duration-100 data-[state=closed]:animate-out data-[state=closed]:fade-out data-[state=open]:fade-in", overlayZIndex,
            className
        )}
        {...props}
    />
))
DialogOverlay.displayName = DialogPrimitive.Overlay.displayName

const DialogContent = React.forwardRef<
    React.ElementRef<typeof DialogPrimitive.Content>,
    React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>
>(({className, children, ...props}, ref) => (
    <DialogPortal>
        <DialogOverlay className={overlayZIndex}/>
        <DialogPrimitive.Content
            ref={ref}
            className={cn(
                "pbx-fixed pbx-grid pbx-w-full pbx-gap-4 pbx-rounded-b-lg pbx-border pbx-bg-background pbx-p-6 pbx-shadow-lg animate-in data-[state=open]:fade-in-90 data-[state=open]:slide-in-from-bottom-10 sm:pbx-max-w-lg sm:pbx-rounded-lg sm:zoom-in-90 data-[state=open]:sm:slide-in-from-bottom-0",
                contentZIndex, className
            )}
            {...props}>
            {children}
            <DialogPrimitive.Close
                className="pbx-absolute pbx-right-4 pbx-top-4 pbx-rounded-sm opacity-70 pbx-ring-offset-background pbx-transition-opacity hover:pbx-opacity-100 focus:pbx-outline-none focus:pbx-ring-2 focus:pbx-ring-ring focus:pbx-ring-offset-2 disabled:pbx-pointer-events-none data-[state=open]:pbx-bg-accent data-[state=open]:pbx-text-muted-foreground">
                <X className="icon-sm"/>
                <span className="pbx-sr-only">Close</span>
            </DialogPrimitive.Close>
        </DialogPrimitive.Content>
    </DialogPortal>
))
DialogContent.displayName = DialogPrimitive.Content.displayName

const DialogHeader = ({className, ...props}: React.HTMLAttributes<HTMLDivElement>) => (
    <div className={cn("pbx-flex pbx-flex-col pbx-space-y-1.5 pbx-text-center sm:pbx-text-left", className)} {...props} />
)
DialogHeader.displayName = "DialogHeader"

const DialogFooter = ({className, ...props}: React.HTMLAttributes<HTMLDivElement>) => (
    <div className={cn("pbx-flex pbx-flex-col-reverse sm:pbx-flex-row sm:pbx-justify-end sm:pbx-space-x-2", className)} {...props} />
)
DialogFooter.displayName = "DialogFooter"

const DialogTitle = React.forwardRef<
    React.ElementRef<typeof DialogPrimitive.Title>,
    React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({className, ...props}, ref) => (
    <DialogPrimitive.Title
        ref={ref}
        className={cn("pbx-text-lg pbx-font-semibold pbx-leading-none pbx-tracking-tight", className)}
        {...props}
    />
))
DialogTitle.displayName = DialogPrimitive.Title.displayName

const DialogDescription = React.forwardRef<
    React.ElementRef<typeof DialogPrimitive.Description>,
    React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({className, ...props}, ref) => (
    <DialogPrimitive.Description ref={ref} className={cn("pbx-text-sm pbx-text-muted-foreground", className)} {...props} />
))
DialogDescription.displayName = DialogPrimitive.Description.displayName

export {Dialog, DialogTrigger, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription}

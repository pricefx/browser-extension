import * as React from "react"
import * as ToastPrimitives from "@radix-ui/react-toast"
import { type VariantProps, cva } from "class-variance-authority"
import { X } from "lucide-react"

import { useToast } from "@/components/ui/use-toast"
import { cn } from "@/lib/utils"

const ToastProvider = ToastPrimitives.Provider

const ToastViewport = React.forwardRef<
    React.ElementRef<typeof ToastPrimitives.Viewport>,
    React.ComponentPropsWithoutRef<typeof ToastPrimitives.Viewport>
>(({ className, ...props }, ref) => (
    <ToastPrimitives.Viewport
        ref={ref}
        className={cn(
            "pbx-fixed pbx-top-0 pbx-z-[100] pbx-flex pbx-max-h-screen pbx-w-full pbx-flex-col-reverse pbx-p-4 sm:pbx-bottom-0 sm:pbx-right-0 sm:pbx-top-auto sm:pbx-flex-col md:pbx-max-w-[420px]",
            className
        )}
        {...props}
    />
))
ToastViewport.displayName = ToastPrimitives.Viewport.displayName

const toastVariants = cva(
    "data-[swipe=move]:pbx-transition-none group pbx-relative pbx-pointer-events-auto pbx-flex pbx-w-full pbx-items-center pbx-justify-between pbx-space-x-4 pbx-overflow-hidden pbx-rounded-md pbx-border pbx-p-6 pbx-pr-8 pbx-shadow-lg pbx-transition-all data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)] data-[swipe=cancel]:pbx-translate-x-0 data-[swipe=end]:translate-x-[var(--radix-toast-swipe-end-x)] data-[state=open]:animate-in data-[state=closed]:animate-out data-[swipe=end]:animate-out data-[state=closed]:fade-out-80 data-[state=open]:slide-in-from-top-full data-[state=open]:sm:slide-in-from-bottom-full data-[state=closed]:slide-out-to-right-full",
    {
        variants: {
            variant: {
                default: "pbx-bg-background pbx-border",
                success: "pbx-bg-background pbx-border-green-500",
                destructive: "group destructive pbx-border-destructive pbx-bg-destructive pbx-text-destructive-foreground"
            }
        },
        defaultVariants: {
            variant: "default"
        }
    }
)

const Toast = React.forwardRef<
    React.ElementRef<typeof ToastPrimitives.Root>,
    React.ComponentPropsWithoutRef<typeof ToastPrimitives.Root> & VariantProps<typeof toastVariants>
>(({ className, variant, ...props }, ref) => {
    return <ToastPrimitives.Root ref={ref} className={cn(toastVariants({ variant }), className)} {...props} />
})
Toast.displayName = ToastPrimitives.Root.displayName

const ToastAction = React.forwardRef<
    React.ElementRef<typeof ToastPrimitives.Action>,
    React.ComponentPropsWithoutRef<typeof ToastPrimitives.Action>
>(({ className, ...props }, ref) => (
    <ToastPrimitives.Action
        ref={ref}
        className={cn(
            "pbx-inline-flex pbx-h-8 shrink-0 pbx-items-center pbx-justify-center pbx-rounded-md pbx-border pbx-bg-transparent pbx-px-3 pbx-text-sm pbx-font-medium pbx-ring-offset-background pbx-transition-colors hover:pbx-bg-secondary focus:pbx-outline-none focus:pbx-ring-2 focus:pbx-ring-ring focus:pbx-ring-offset-2 disabled:pbx-pointer-events-none disabled:pbx-opacity-50 group-[.destructive]:pbx-border-destructive/30 group-[.destructive]:hover:pbx-border-destructive/30 group-[.destructive]:hover:pbx-bg-destructive group-[.destructive]:hover:pbx-text-destructive-foreground group-[.destructive]:focus:pbx-ring-destructive",
            className
        )}
        {...props}
    />
))
ToastAction.displayName = ToastPrimitives.Action.displayName

const ToastClose = React.forwardRef<
    React.ElementRef<typeof ToastPrimitives.Close>,
    React.ComponentPropsWithoutRef<typeof ToastPrimitives.Close>
>(({ className, ...props }, ref) => (
    <ToastPrimitives.Close
        ref={ref}
        className={cn(
            "pbx-absolute pbx-right-2 pbx-top-2 pbx-rounded-md pbx-p-1 pbx-text-foreground/50 pbx-opacity-0 pbx-transition-opacity hover:pbx-text-foreground focus:pbx-opacity-100 focus:pbx-outline-none focus:pbx-ring-2 pbx-group-hover:pbx-opacity-100 group-[.destructive]:pbx-text-red-300 group-[.destructive]:hover:pbx-text-red-50 group-[.destructive]:focus:pbx-ring-red-400 group-[.destructive]:focus:pbx-ring-offset-red-600",
            className
        )}
        toast-close=""
        {...props}>
        <X className="icon-sm" />
    </ToastPrimitives.Close>
))
ToastClose.displayName = ToastPrimitives.Close.displayName

const ToastTitle = React.forwardRef<
    React.ElementRef<typeof ToastPrimitives.Title>,
    React.ComponentPropsWithoutRef<typeof ToastPrimitives.Title>
>(({ className, ...props }, ref) => (
    <ToastPrimitives.Title ref={ref} className={cn("pbx-text-sm pbx-font-semibold", className)} {...props} />
))
ToastTitle.displayName = ToastPrimitives.Title.displayName

const ToastDescription = React.forwardRef<
    React.ElementRef<typeof ToastPrimitives.Description>,
    React.ComponentPropsWithoutRef<typeof ToastPrimitives.Description>
>(({ className, ...props }, ref) => (
    <ToastPrimitives.Description ref={ref} className={cn("pbx-text-sm opacity-90", className)} {...props} />
))
ToastDescription.displayName = ToastPrimitives.Description.displayName

type ToastProps = React.ComponentPropsWithoutRef<typeof Toast>

type ToastActionElement = React.ReactElement<typeof ToastAction>
;("use client")

export function Toaster() {
    const { toasts } = useToast()

    return (
        <ToastProvider>
            {toasts.map(function ({ id, title, description, action, ...props }) {
                return (
                    <Toast key={id} {...props} className={""}>
                        <div className="pbx-grid pbx-gap-1 ">
                            {title && <ToastTitle>{title}</ToastTitle>}
                            {description && <ToastDescription>{description}</ToastDescription>}
                        </div>
                        {action}
                        <ToastClose />
                    </Toast>
                )
            })}
            <ToastViewport />
        </ToastProvider>
    )
}

export {
    type ToastProps,
    type ToastActionElement,
    ToastProvider,
    ToastViewport,
    Toast,
    ToastTitle,
    ToastDescription,
    ToastClose,
    ToastAction
}

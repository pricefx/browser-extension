import { cn } from "@/lib/utils"

function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("pbx-animate-pulse pbx-rounded-md pbx-bg-muted", className)}
      {...props}
    />
  )
}

export { Skeleton }

import { cn } from "@/lib/utils"

const Code = ({ className = "", children, onClick = () => {} }) => {
    return (
        <span className={cn("pbx-rounded-sm pbx-bg-background/80 pbx-px-1 pbx-py-0.5 pbx-font-semibold", className)} onClick={onClick}>
            {children}
        </span>
    )
}

export default Code

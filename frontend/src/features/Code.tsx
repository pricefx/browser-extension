import { cn } from "@/lib/utils"

const Code = ({ className = "", children, onClick = () => {} }) => {
    return (
        <span className={cn("rounded-sm bg-background/80 px-1 py-0.5 font-semibold", className)} onClick={onClick}>
            {children}
        </span>
    )
}

export default Code

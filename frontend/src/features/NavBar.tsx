import { useEffect } from "react"
import { clsx } from "clsx"
import { Settings, Wrench } from "lucide-react"

import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { SPACE } from "@/lib/data"
import { cn } from "@/lib/utils"
import type { NavItem } from "@/types/types"

type NavBarProps = {
    navItems: NavItem[]
    highlightSpacers?: boolean
    testUrl?: string
}

const NavBar = ({ navItems, highlightSpacers, testUrl = "" }: NavBarProps) => {
    useEffect(() => {
        console.log("NavBar navItems", navItems[navItems.length - 1])
    }, [navItems])
    const getIcon = (icon: string) => {
        switch (icon) {
            case "Settings":
                return <Settings className="icon-sm" />
            case "Wrench":
                return <Wrench className="icon-sm" />
        }
    }

    const buildUrl = (testUrl: string, href: string): string => {
        if (!testUrl) {
            return href
        }
        if (href.startsWith("/")) {
            return new URL(testUrl).origin + href
        }
        return testUrl + href
    }

    return (
        <>
            {navItems.map((navItem, i) =>
                navItem.label !== SPACE ? (
                    <TooltipProvider key={"navbar-item-" + i}>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <a
                                    key={navItem.label + i}
                                    href={buildUrl(testUrl, navItem.href)}
                                    className={
                                        "group flex gap-x-2 rounded-md text-sm font-semibold leading-6 text-indigo-200 hover:text-white"
                                    }
                                    target={navItem.href?.startsWith("/") ? "_blank" : undefined}>
                                    <span
                                        className={clsx(
                                            "font-sans gap-1 mx-0.5 my-1 flex h-7 items-center justify-center rounded-lg border-2 border-white/50 hover:border-white px-1 py-3.5 text-sm text-white hover:bg-opacity-70",
                                            navItem.label.length < 3 && !navItem.icon ? "w-8" : ""
                                        )}>
                                        {getIcon(navItem.icon)}
                                        {navItem.label}
                                    </span>
                                </a>
                            </TooltipTrigger>
                            <TooltipContent side={"bottom"}>
                                <p>{navItem.tooltip}</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                ) : (
                    <div
                        key={"navbar-spacer-" + i}
                        className={cn("w-2 min-w-[8px]", { "bg-red-500": highlightSpacers })}
                    />
                )
            )}
        </>
    )
}
export default NavBar

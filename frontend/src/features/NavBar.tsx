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
                                        "group pbx-flex pbx-gap-x-2 pbx-rounded-md pbx-text-sm pbx-font-semibold pbx-leading-6 pbx-text-indigo-200 hover:pbx-text-white"
                                    }
                                    target={navItem.href?.startsWith("/") ? "_blank" : undefined}>
                                    <span
                                        className={clsx(
                                            "pbx-font-sans pbx-gap-1 pbx-mx-0.5 pbx-my-1 pbx-flex pbx-h-7 pbx-items-center pbx-justify-center pbx-rounded-lg pbx-border-2 pbx-border-white/50 hover:pbx-border-white pbx-px-1 pbx-py-3.5 pbx-text-sm pbx-text-white hover:pbx-bg-opacity-70",
                                            navItem.label.length < 3 && !navItem.icon ? "pbx-w-8" : ""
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
                        className={cn("pbx-w-2 pbx-min-w-[8px]", { "pbx-bg-red-500": highlightSpacers })}
                    />
                )
            )}
        </>
    )
}
export default NavBar

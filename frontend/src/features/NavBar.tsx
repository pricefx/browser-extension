import { clsx } from "clsx"

import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

const NavBar = ({ navItems }) => {
    return (
        <>
            {navItems.map((navItem, i) =>
                navItem.label || navItem.icon ? (
                    <TooltipProvider key={"navbar-item-" + i}>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <a
                                    key={navItem.label + i}
                                    href={navItem.href}
                                    className={
                                        "group flex gap-x-2 rounded-md text-sm font-semibold leading-6 text-indigo-200 hover:text-white"
                                    }
                                    target={navItem.target}>
                                    <span
                                        className={clsx(
                                            "gap-1 mx-0.5 my-1 flex h-7 items-center justify-center rounded-lg border-2 border-white/50 hover:border-white px-1 py-3.5 text-sm text-white hover:bg-opacity-70",
                                            navItem.label.length < 3 && !navItem.icon ? "w-8" : ""
                                        )}>
                                        {navItem.icon}
                                        {navItem.label}
                                    </span>
                                </a>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>{navItem.tooltip}</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                ) : (
                    <div key={"navbar-spacer-" + i} className={"w-2"} />
                )
            )}
        </>
    )
}
export default NavBar

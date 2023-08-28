import { Storage } from "@plasmohq/storage"
import { useStorage } from "@plasmohq/storage/dist/hook"
import { useEffect, useState } from "react"
import { clsx } from "clsx"
import cssText from "data-text:@/style.css"
import { Settings } from "lucide-react"
import type { PlasmoCSConfig } from "plasmo"

import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { useSessionStorage } from "@/hooks/useSessionStorage"
import { StorageKey } from "@/storage/keys"

// export const getInlineAnchor: PlasmoGetInlineAnchor = async () => {
//     return document.getElementById("pfxui-login__submit-button")
//         ?? document.querySelector('button[data-test="login-loginbutton-button"]')
// }

// TODO: replaces element
// export const getRootContainer = () => document.getElementById("pfxui-login__submit-button").parentElement

// TODO: fixed position
// export const getOverlayAnchor: PlasmoGetOverlayAnchor = async () =>
//     document.getElementById("pfxui-login__submit-button")

export const config: PlasmoCSConfig = {
    matches: ["https://*.pricefx.com/*", "https://*.pricefx.eu/*", "*://*/sfdc/", "http://localhost/*"]
}

interface CommandData {
    label: string
    href: string
    target?: string
}

// use this to expand and scrape the main menu (run in dev console)

// let data = []
// document.querySelector("span.ucAppHeader__toggleButton").click()
// setTimeout(() => {
//     Array.from(document.querySelector("ul[data-test=main-menu]").querySelectorAll("li.ant-menu-submenu")).forEach(x => x.firstChild.click())
//     setTimeout(() => {
//         Array.from(document.querySelector("ul[data-test=main-menu]").querySelectorAll("li.ant-menu-submenu")).forEach(x => {
//                 if (!x.classList.contains("ant-menu-submenu-open")) {
//                     x.firstChild.click()
//                 }
//             }
//         )
//         setTimeout(() => {
//
//             for (let x of Array.from(document.querySelector("ul[data-test=main-menu]").querySelectorAll("a"))) {
//                 if (!x.hasAttribute("target")) {
//                     data.push({label: x.firstChild.innerHTML.replace("amp;", ""), href: x.href.replace(window.location.origin, "")})
//                 }
//             }
//         }, 500)
//     }, 500)
// }, 500)

const navItemsData = [
    { label: "DB", href: "#/dashboards", tooltip: "Dashboards" },
    { label: "", href: "" },
    { label: "DS", href: "#/pa/data-manager/datasources", tooltip: "Data Sources" },
    { label: "DM", href: "#/pa/data-manager/datamarts", tooltip: "Datamarts" },
    { label: "DL", href: "#/pa/data-manager/dataloads", tooltip: "Dataloads" },
    { label: "", href: "" },
    { label: "PL", href: "#/pb/pricelists", tooltip: "Pricelists" },
    { label: "PG", href: "#/pb/lpgs", tooltip: "Live Price Grids" },
    { label: "", href: "" },
    { label: "Q", href: "#/qc/quotes", tooltip: "Quotes" },
    { label: "CT", href: "#/pm/contracts", tooltip: "Contracts" },
    { label: "RA", href: "#/rm/rebate-agreements", tooltip: "Rebate Agreements" },
    // { label: "RR", href: "#/rm/rebate-records" , tooltip: "},
    { label: "", href: "" },
    { label: "P", href: "#/md/products", tooltip: "Product Master" },
    { label: "PX", href: "#/md/product-extensions", tooltip: "Product Extensions" },
    {
        label: "PX",
        href: "#/administration/configuration/md/product-master-extension",
        icon: <Settings className={"h-3 w-3"} />,
        tooltip: "PX Configuration"
    },
    { label: "", href: "" },
    { label: "C", href: "#/md/customers", tooltip: "Customer Master" },
    { label: "CX", href: "#/md/customer-extensions", tooltip: "Customer Extensions" },
    {
        label: "CX",
        href: "#/administration/configuration/md/customer-master-extension",
        icon: <Settings className={"h-3 w-3"} />,
        tooltip: "CX Configuration"
    },
    { label: "", href: "" },
    { label: "PP", href: "#/parameters", tooltip: "Company Parameters" },
    {
        label: "CF",
        href: "#/administration/configuration/system-configuration/calculation-flow",
        tooltip: "Calculation Flow"
    },
    {
        label: "CFS",
        href: "#/administration/configuration/cfs/calculated-field-sets",
        tooltip: "Calculated Field Sets"
    },
    { label: "U", href: "#/administration/useradmin", tooltip: "User Admin" },
    { label: "", href: "" },
    {
        label: "GS",
        href: "#/administration/configuration/system-configuration/general-settings",
        tooltip: "General Settings"
    }, //icon: cogIcon},
    { label: "Logic", href: "#/administration/logics/calculationlogics/genericlogic", tooltip: "Logics" },
    { label: "", href: "" },
    { label: "Jobs", href: "#/administration/logs/jobs", tooltip: "Jobs" },
    {
        label: "Logs",
        href: "/pricefx/{{partition}}/servelog",
        target: "_blank",
        tooltip: "Logs"
    },
    { label: "", href: "" }
]

export const getStyle = () => {
    const style = document.createElement("style")
    style.textContent = cssText
    return style
}

const syncStorage = new Storage({
    area: "sync"
})

const NavBar = () => {
    const [partition, setPartition] = useState(undefined)
    const [navItems, setNavItems] = useState([])
    const [navBarEnabled] = useStorage({
        key: StorageKey.PrefNavBarEnabled,
        instance: syncStorage
    })
    
    useEffect(() => {
        let interval: NodeJS.Timeout
        if (navBarEnabled) {
            interval = setInterval(() => {
                const partitionFromSessionStorage = sessionStorage.getItem(StorageKey.SystemPartition);
                console.log("partitionFromSessionStorage", partitionFromSessionStorage)
                
                if (partitionFromSessionStorage) {
                    setPartition(partitionFromSessionStorage)
                    clearInterval(interval)
                }
            }, 1000); // Run every 1 second

            // Clear interval after 30 seconds
            setTimeout(() => {
                clearInterval(interval);
            }, 30000);

        }

        return () => clearInterval(interval); // Clean up interval on component unmount
    }, [navBarEnabled]);

    useEffect(() => {
        if (partition) {
            let newNavItems = navItemsData.map((navItem) => {
                if (navItem.href.includes("{{partition}}")) {
                    navItem.href = navItem.href.replace("{{partition}}", partition)
                }
                return navItem
            })
            setNavItems(newNavItems)
        }
    }, [partition])

    useEffect(() => {
        let intervalId = setInterval(() => {
            let breadcrumbs = document.getElementsByClassName("ucAppHeader__title")

            if (breadcrumbs && breadcrumbs.length > 0) {
                breadcrumbs[0].remove()
                clearInterval(intervalId)
            }
        }, 1000)

        return () => clearInterval(intervalId)
    }, [])

    if (!navBarEnabled || !partition) {
        return <></>
    }

    return (
        <div className={"fixed inset-x-0 top-0 mx-auto flex w-fit justify-center"}>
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
        </div>
    )
}
export default NavBar

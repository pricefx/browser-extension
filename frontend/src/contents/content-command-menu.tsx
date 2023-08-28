import "@/content.css"
import { Storage } from "@plasmohq/storage"
import { useStorage } from "@plasmohq/storage/dist/hook"
import { useEffect, useState } from "react"
import cssText from "data-text:@/style.css"
import { ExternalLink, History } from "lucide-react"
import type { PlasmoCSConfig } from "plasmo"

import { Button } from "@/components/ui/button"
import {
    CommandDialog,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    CommandSeparator
} from "@/components/ui/command"
import { useSessionStorage } from "@/hooks/useSessionStorage"
import { StorageKey } from "@/storage/keys"

export const config: PlasmoCSConfig = {
    matches: ["https://*.pricefx.com/*", "https://*.pricefx.eu/*", "*://*/sfdc/", "http://localhost/*"]
}

// workaround to allow command entries to appear twice in the command menu
const RECENT = "__recent__"

const localStorage = new Storage({
    area: "local"
})
const syncStorage = new Storage({
    area: "sync"
})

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

const commandGroups = new Map<string, CommandData[]>(
    Object.entries({
        Analytics: [
            {
                label: "Data Feeds",
                href: "#/pa/data-manager/datafeeds"
            },
            {
                label: "Data Sources",
                href: "#/pa/data-manager/datasources"
            },
            {
                label: "Datamarts",
                href: "#/pa/data-manager/datamarts"
            },
            {
                label: "Data Loads",
                href: "#/pa/data-manager/dataloads"
            },
            {
                label: "Rollups",
                href: "#/pa/rollups"
            },
            {
                label: "Datamart Viewer",
                href: "#/pa/data-analyzer/datamarts"
            },
            {
                label: "Bar & Line",
                href: "#/pa/data-analyzer/bar"
            },
            {
                label: "Box Plot",
                href: "#/pa/data-analyzer/boxplot"
            },
            {
                label: "Bubble",
                href: "#/pa/data-analyzer/bubble"
            },
            {
                label: "Data Table",
                href: "#/pa/data-analyzer/datatable"
            },
            {
                label: "Heatmap",
                href: "#/pa/data-analyzer/heatmap"
            },
            {
                label: "Histogram",
                href: "#/pa/data-analyzer/histogram"
            },
            {
                label: "Pie",
                href: "#/pa/data-analyzer/pie"
            },
            {
                label: "Scatter",
                href: "#/pa/data-analyzer/scatter"
            },
            {
                label: "Time Series",
                href: "#/pa/data-analyzer/timeseries"
            },
            {
                label: "Detailed Time Series",
                href: "#/pa/data-analyzer/timeseries_datetime"
            },
            {
                label: "Waterfall",
                href: "#/pa/data-analyzer/waterfall"
            },
            {
                label: "Waterfall Comparison",
                href: "#/pa/data-analyzer/waterfallcomparison"
            }
        ],
        Logics: [
            {
                label: "Generic Logic",
                href: "#/administration/logics/calculationlogics/genericlogic"
            },
            {
                label: "Groovy Library logic",
                href: "#/administration/logics/calculationlogics/groovylibrary"
            }
        ],
        Configuration: [
            {
                label: "General Settings",
                href: "#/administration/configuration/system-configuration/general-settings"
            },
            {
                label: "Logs",
                href: "/pricefx/{{partition}}/servelog",
                target: "_blank"
            },
            {
                label: "Logs (Loki)",
                href: "/pricefx/{{partition}}/servelokilog",
                target: "_blank"
            },
            {
                label: "PX Configuration",
                href: "#/administration/configuration/md/product-master-extension"
            },
            {
                label: "CX Configuration",
                href: "#/administration/configuration/md/customer-master-extension"
            },
            {
                label: "User Admin",
                href: "#/administration/useradmin"
            },
            {
                label: "Jobs",
                href: "#/administration/logs/jobs"
            }
        ],
        Data: [
            {
                label: "Products",
                href: "#/md/products"
            },
            {
                label: "Customers",
                href: "#/md/customers"
            },
            {
                label: "Product Extension PX",
                href: "#/md/product-extensions"
            },
            {
                label: "Customer Extension CX",
                href: "#/md/customer-extensions"
            },
            {
                label: "Company Parameters PP",
                href: "#/parameters"
            },
            {
                label: "Dashboards",
                href: "#/dashboards"
            }
        ],
        "Price Setting": [
            {
                label: "Price Setting Types",
                href: "#/pb/types"
            },
            {
                label: "Manual Price Lists",
                href: "#/pb/manualpricelists"
            },
            {
                label: "Price Lists",
                href: "#/pb/pricelists"
            },
            {
                label: "Live Price Grids",
                href: "#/pb/lpgs"
            },
            {
                label: "Price Setting Simulations",
                href: "#/pb/simulations"
            },
            {
                label: "Calculation Grids",
                href: "#/pb/cg"
            }
        ],
        Quoting: [
            {
                label: "Quote Types",
                href: "#/qc/quote-types"
            },
            {
                label: "Quotes",
                href: "#/qc/quotes"
            },
            {
                label: "Quote Mass Update",
                href: "#/qc/quote-mass-update"
            },
            {
                label: "Quote Price Records",
                href: "#/qc/price-records"
            }
        ],
        "Deal Planning": [
            {
                label: "Plan Types",
                href: "#/lo/plan-types"
            },
            {
                label: "Deal Plans",
                href: "#/lo/deal-plans"
            }
        ],
        "Agreements & Promotions": [
            {
                label: "Contract Condition Types",
                href: "#/pm/contract-types"
            },
            {
                label: "Agreement & Promotion Types",
                href: "#/pm/contract-header-types"
            },
            {
                label: "Agreements & Promotions",
                href: "#/pm/contracts"
            },
            {
                label: "Contract Mass Update",
                href: "#/pm/contract-mass-update"
            },
            {
                label: "Contract Price Records",
                href: "#/pm/price-records"
            }
        ],
        Rebates: [
            {
                label: "Scheme Agreement Types",
                href: "#/rm/rebate-header-types"
            },
            {
                label: "Scheme Types",
                href: "#/rm/rebate-types"
            },
            {
                label: "Scheme Templates",
                href: "#/rm/rebate-agreement-templates"
            },
            {
                label: "Schemes",
                href: "#/rm/rebate-agreements"
            },
            {
                label: "Accrual Calculations",
                href: "#/rm/calculations"
            },
            {
                label: "Scheme Records",
                href: "#/rm/rebate-records"
            },
            {
                label: "Scheme Payouts",
                href: "#/rm/payout-records"
            }
        ],
        "Sales Compensations": [
            {
                label: "Compensation Types",
                href: "#/sc/compensation-header-types"
            },
            {
                label: "SC Condition Types",
                href: "#/sc/compensation-condition-types"
            },
            {
                label: "Compensation Plans",
                href: "#/sc/compensation-plans"
            },
            {
                label: "Calculations",
                href: "#/sc/calculations"
            },
            {
                label: "Compensation Records",
                href: "#/sc/compensation-records"
            },
            {
                label: "Accrual Records",
                href: "#/sc/accrual-records"
            }
        ],
        "Channel Management": [
            {
                label: "Claim Types",
                href: "#/cm/claim-types"
            },
            {
                label: "Claims",
                href: "#/cm/claims"
            },
            {
                label: "Claim Records",
                href: "#/cm/claim-records"
            }
        ],
        Optimization: [
            {
                label: "Model Types",
                href: "#/po/pricing-guidance/model-types"
            },
            {
                label: "Models",
                href: "#/po/pricing-guidance/models"
            },
            {
                label: "Policy Records",
                href: "#/po/pricing-guidance/policy-records"
            },
            {
                label: "Optimization Engine",
                href: "#/po/optimization-engine"
            },
            {
                label: "Model Classes",
                href: "#/po/model-classes"
            },
            {
                label: "Models (MO)",
                href: "#/po/model-objects"
            }
        ]
    })
)

export const getStyle = () => {
    const style = document.createElement("style")
    style.textContent = cssText
    return style
}

const ContentCommandMenu = () => {
    const [partition, setPartition] = useState(undefined)
    const [open, setOpen] = useState(false)
    const [recentCommands, setRecentCommands] = useState<CommandData[]>([])
    const [searchResults, setSearchResults] = useState(commandGroups)
    const [isCtrlPressed, setIsCtrlPressed] = useState(false)

    const [commandMenuEnabled] = useStorage({
        key: StorageKey.PrefCommandMenuEnabled,
        instance: syncStorage
    })

    useEffect(() => {
        let interval: NodeJS.Timeout
        if (commandMenuEnabled) {
            interval = setInterval(() => {
                const partitionFromSessionStorage = sessionStorage.getItem(StorageKey.SystemPartition);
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
    }, [commandMenuEnabled]);

    useEffect(() => {
        if (partition) {
            // let newNavItems = navItemsData.map((navItem) => {
            //     if (navItem.href.includes("{{partition}}")) {
            //         navItem.href = navItem.href.replace("{{partition}}", partition)
            //     }
            //     if (navItem.href.startsWith("/modules")) {
            //         navItem.href = extractModulePath() + navItem.href
            //     }
            //     return navItem
            // })
            // setNavItems(newNavItems)

            searchResults.forEach((group) => {
                for (let item of group) {
                    if (item.href.includes("{{partition}}")) {
                        item.href = item.href.replace("{{partition}}", partition)
                    }
                }
            })
        }
    }, [partition])

    useEffect(() => {
        const down = (e: KeyboardEvent) => {
            if (e.key === "k" && (e.ctrlKey || e.metaKey)) {
                e.preventDefault()
                setOpen((open) => !open)
            } else if (e.key === "Escape") {
                setOpen(false)
            } else if (e.key === "Control" || e.key === "Meta") {
                setIsCtrlPressed(() => true)
            }
        }
        const up = (e: KeyboardEvent) => {
            if (e.key === "Control" || e.key === "Meta") {
                setIsCtrlPressed(() => false)
            }
        }

        if (commandMenuEnabled && partition) {
            document.addEventListener("keydown", down)
            document.addEventListener("keyup", up)
        } else {
            document.removeEventListener("keydown", down)
            document.removeEventListener("keyup", up)
        }
        return () => {
            document.removeEventListener("keydown", down)
            document.removeEventListener("keyup", up)
        }
    }, [commandMenuEnabled, partition])

    useEffect(() => {
        localStorage.get<string[]>(StorageKey.RecentCommands).then((value) => {
            if (value) {
                let commands = []
                value.forEach((recent) => {
                    let foundCommand = searchCommands(recent)
                    if (foundCommand) {
                        commands.push(foundCommand)
                    }
                })
                setRecentCommands(commands)
            }
        })
    }, [])

    const handleCommand = (commandLabel: string, newWindow = false) => {
        if (commandLabel.includes(RECENT)) {
            commandLabel = commandLabel.replace(RECENT, "")
        }

        let command = searchCommands(commandLabel)

        if (command) {
            if (command.href) {
                setOpen(false)
                if (command.target === "_blank" || newWindow || isCtrlPressed) {
                    let url = ""
                    if (command.href.startsWith("#/")) {
                        url = window.location.href.split("#")[0] + command.href
                    } else if (command.href.startsWith("/")) {
                        url = window.location.origin + command.href
                    }
                    if (url) {
                        window.open(url, "_blank")
                    }
                } else {
                    window.location.href = command.href
                }
            }
            setRecentCommands((recentCommands) => {
                const index = recentCommands.findIndex((obj) => obj.label.toLowerCase() === commandLabel)

                if (index !== -1) {
                    const foundItem = recentCommands[index]
                    recentCommands.splice(index, 1)
                    recentCommands.unshift(foundItem)
                } else {
                    recentCommands.unshift(command)
                    while (recentCommands.length > 5) {
                        recentCommands.pop()
                    }
                }
                localStorage.set(
                    StorageKey.RecentCommands,
                    recentCommands.map((c) => c.label)
                )

                return recentCommands
            })
        }
    }

    const searchCommands = (commandLabel: string): CommandData | undefined => {
        for (const group of commandGroups.values()) {
            for (const command of group) {
                if (command.label.toLowerCase() === commandLabel.toLowerCase()) {
                    return command
                }
            }
        }
        return undefined // Return undefined if the command is not found
    }

    const openCommandNewWindow = (e: any, command: CommandData) => {
        e.stopPropagation()
        handleCommand(command.label, true)
    }

    if (!commandMenuEnabled || !partition) {
        return <></>
    }

    return (
        <CommandDialog open={open} onOpenChange={setOpen}>
            <CommandInput placeholder="Type a command or search..." className={"border-0 border-transparent"} />
            <CommandList>
                <CommandEmpty>No results found.</CommandEmpty>
                {recentCommands && recentCommands.length > 0 && (
                    <CommandGroup heading="Recent">
                        {recentCommands.map((item) => (
                            <CommandLauncherItem
                                key={item.label + RECENT}
                                item={item}
                                value={item.label + RECENT}
                                handleCommand={handleCommand}
                                openCommandNewWindow={openCommandNewWindow}>
                                <span>
                                    <History className={"mr-2 h-4 w-4"} />
                                </span>
                            </CommandLauncherItem>
                        ))}
                    </CommandGroup>
                )}
                {Array.from(searchResults.keys()).map((group, i) => (
                    <div key={group + i}>
                        <CommandSeparator />
                        <CommandGroup heading={group}>
                            {commandGroups.get(group).map((item, j) => (
                                <CommandLauncherItem
                                    key={item.label + j + "CommandLauncherItem"}
                                    item={item}
                                    value={item.label}
                                    handleCommand={handleCommand}
                                    openCommandNewWindow={openCommandNewWindow}
                                />
                            ))}
                        </CommandGroup>
                    </div>
                ))}
            </CommandList>
        </CommandDialog>
    )
}

const CommandLauncherItem = ({ openCommandNewWindow, handleCommand, item, value, children = undefined }) => {
    return (
        <CommandItem className={"!py-0.5"} onSelect={handleCommand} value={value}>
            {children}
            <span>{item.label}</span>
            <Button
                size={"sm"}
                variant={"ghost"}
                className={"-mr-1 ml-auto border-0 bg-background text-slate-600 hover:bg-slate-200"}
                onClick={(e) => openCommandNewWindow(e, item)}>
                <ExternalLink className={"h-4 w-4"} />
            </Button>
        </CommandItem>
    )
}
export default ContentCommandMenu

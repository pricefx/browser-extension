import { Storage } from "@plasmohq/storage"
import { useStorage } from "@plasmohq/storage/dist/hook"
import { useEffect, useState } from "react"
import { clsx } from "clsx"
import cssText from "data-text:@/style.css"
import { ChevronDown, ChevronUp } from "lucide-react"
import type { PlasmoCSConfig, PlasmoGetOverlayAnchor, PlasmoWatchOverlayAnchor } from "plasmo"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"
import { PricefxAppOnly } from "@/components/utilities/PriceFxAppOnly"
import Spinner from "@/features/spinner"
import { StorageKey } from "@/storage/keys"

export const config: PlasmoCSConfig = {
    matches: ["https://*.pricefx.com/*", "https://*.pricefx.eu/*", "*://*/sfdc/", "http://localhost/*"]
}

export const watchOverlayAnchor: PlasmoWatchOverlayAnchor = (updatePosition) => {
    const interval = setInterval(() => {
        void updatePosition()
    }, 420)

    return () => {
        clearInterval(interval)
    }
}
export const getOverlayAnchor: PlasmoGetOverlayAnchor = async () => {
    return document.getElementsByClassName("ant-tabs-tab-btn")[
        document.getElementsByClassName("ant-tabs-tab-btn")?.length - 1
    ]
}

const DM_VIEW = /^#\/pa\/data-manager\/datamarts\/\d+\.DM$/
const DS_VIEW = /^#\/pa\/data-manager\/datasources\/\d+\.DMDS$/
const DF_VIEW = /^#\/pa\/data-manager\/datafeeds\/\d+\.DMF$/

// TODO: replaces element
// export const getRootContainer = () => document.getElementById("pfxui-login__submit-button").parentElement

// TODO: fixed position
// export const getOverlayAnchor: PlasmoGetOverlayAnchor = async () =>
//     document.getElementById("pfxui-login__submit-button")

export const getStyle = () => {
    const style = document.createElement("style")
    style.textContent = cssText
    style.textContent += `
#plasmo-shadow-container {
    z-index: 1000 !important;    
}`
    return style
}

const syncStorage = new Storage({
    area: "sync"
})

const DataloadDropdown = () => {
    const [isLoading, setIsLoading] = useState(false)
    const [partition, setPartition] = useState(undefined)
    const [show, setShow] = useState(true)
    const [open, setOpen] = useState(false)
    const [dataLoads, setDataLoads] = useState([])
    const [relatedDlsEnabled] = useStorage({
        key: StorageKey.PrefRelatedDLEnabled,
        instance: syncStorage
    })

    useEffect(() => {
        if (partition) {
            void fetchDataloads()
        }
    }, [partition])

    useEffect(() => {
        let interval: NodeJS.Timeout
        if (relatedDlsEnabled) {
            interval = setInterval(() => {
                const partitionFromSessionStorage = sessionStorage.getItem(StorageKey.SystemPartition)
                if (partitionFromSessionStorage) {
                    setPartition(partitionFromSessionStorage)
                    clearInterval(interval)
                }
            }, 1000) // Run every 1 second

            // Clear interval after 30 seconds
            setTimeout(() => {
                clearInterval(interval)
            }, 30000)
        }

        return () => clearInterval(interval) // Clean up interval on component unmount
    }, [relatedDlsEnabled])

    useEffect(() => {
        let interval: NodeJS.Timeout
        if (partition && open) {
            void fetchDataloads()
            const anyPending = dataLoads.some((dl) => dl.status === "PENDING" || dl.status === "PROCESSING")
            if (anyPending) {
                interval = setInterval(() => {
                    void fetchDataloads()
                }, 10000)
            }
        }
        return () => clearInterval(interval)
    }, [open, partition])

    useEffect(() => {
        let oldHref = document.location.href
        new MutationObserver((mutations) =>
            mutations.forEach(
                () => oldHref !== document.location.href && ((oldHref = document.location.href), onUrlChange())
            )
        ).observe(document.querySelector("body"), { childList: true, subtree: true })
    }, [])

    function onUrlChange() {
        setShow(() => isCorrectPage())
    }

    function isCorrectPage() {
        return (
            !!window.location.hash.match(DM_VIEW) ||
            !!window.location.hash.match(DS_VIEW) ||
            !!window.location.hash.match(DF_VIEW)
        )
    }

    function capitalizeFirstLetter(inputString) {
        if (typeof inputString !== "string") {
            return inputString // Return unchanged if input is not a string
        }
        return inputString.charAt(0).toUpperCase() + inputString.slice(1).toLowerCase()
    }

    const fetchDataloads = async () => {
        try {
            let typedId =
                window.location.hash.split("datamarts/")[1] ||
                window.location.hash.split("datasources/")[1] ||
                window.location.hash.split("datafeeds/")[1]

            if (typedId) {
                try {
                    setIsLoading(true)
                    const response = await fetch(`/pricefx/${partition}/datamart.getfcs/${typedId}`)
                    const data = await response.json()
                    if (data.response?.data) {
                        let dmdsSource = data.response.data[0].sourceName

                        if (dmdsSource) {
                            const response = await fetch(`/pricefx/${partition}/datamart.getdataloads`)
                            const data = await response.json()
                            if (data.response?.data) {
                                let dataLoads = data.response.data.filter((dl) => dl.targetName === dmdsSource)
                                setDataLoads(dataLoads)
                            }
                        }
                    }
                } catch (e) {}
                setIsLoading(false)
            }
        } catch (e) {}
    }

    if (!show || !relatedDlsEnabled || (!window.location.hash.endsWith("DM") && !window.location.hash.endsWith("DS"))) {
        return null
    }
    const chevronClass = "ml-1 icon-md font-bold"

    return (
        <DropdownMenu open={open} onOpenChange={setOpen}>
            <DropdownMenuTrigger>
                <div className="absolute left-8 -mt-2 w-40">
                    <Button
                        variant={"ghost"}
                        className={clsx(
                            "leading-tight pl-4 pr-2 ml-4",
                            true ? "h-8 text-sm mx-1 " : "h-10 text-base mx-2"
                        )}>
                        DataLoads
                        {open ? <ChevronUp className={chevronClass} /> : <ChevronDown className={chevronClass} />}
                    </Button>
                </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent className={"absolute left-12 z-[1000] mt-5 w-max"}>
                {dataLoads.length > 0 ? (
                    <>
                        {isLoading && (
                            <div className="absolute inset-0 bg-slate-300/10 transition-opacity">
                                <div className="flex h-full w-full items-center justify-center opacity-25">
                                    <Spinner />
                                </div>
                            </div>
                        )}
                        <div className="grid gap-1">
                            {dataLoads.map((dl) => (
                                <DropdownMenuItem asChild>
                                    <a
                                        href={"/app/modules/#/pa/data-manager/dataloads/" + dl.typedId}
                                        className={"grid cursor-pointer grid-cols-4 gap-2 text-slate-800"}>
                                        <div className={"col-span-3 flex w-full text-sm"}>
                                            {dl.type?.includes("CALCULATION") ? dl.label : dl.type}
                                        </div>
                                        <Badge
                                            variant={"outline"}
                                            className={clsx(
                                                "ml-2 border-0 rounded-sm text-xs bg-secondary justify-center bg-slate-200 ",
                                                {
                                                    "bg-red-100 text-red-800": dl.status === "ERROR",
                                                    "bg-green-100 text-green-800": dl.status === "READY",
                                                    "bg-blue-100 text-blue-800": dl.status === "DRAFT",
                                                    "bg-amber-100 text-amber-800":
                                                        dl.status === "PROCESSING" || dl.status === "PENDING"
                                                }
                                            )}>
                                            {capitalizeFirstLetter(dl.status)}
                                        </Badge>
                                    </a>
                                </DropdownMenuItem>
                            ))}
                        </div>
                    </>
                ) : (
                    <div className="">
                        <Skeleton className="m-2 h-6 w-44 px-2 py-0.5" />
                        <Skeleton className="m-2 h-6 w-44 px-2 py-0.5" />
                        <Skeleton className="m-2 h-6 w-44 px-2 py-0.5" />
                    </div>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
export default PricefxAppOnly(DataloadDropdown)

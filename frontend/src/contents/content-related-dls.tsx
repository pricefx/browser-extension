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

// TODO: pbx-fixed position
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
    const chevronClass = "pbx-ml-1 icon-md pbx-font-bold"

    return (
        <DropdownMenu open={open} onOpenChange={setOpen}>
            <DropdownMenuTrigger>
                <div className="pbx-absolute pbx-left-8 pbx--mt-2 pbx-w-40">
                    <Button
                        variant={"ghost"}
                        className={clsx(
                            "pbx-leading-tight pbx-pl-4 pbx-pr-2 pbx-ml-4",
                            true ? "pbx-h-8 pbx-text-sm pbx-mx-1 " : "pbx-h-10 pbx-text-base pbx-mx-2"
                        )}>
                        DataLoads
                        {open ? <ChevronUp className={chevronClass} /> : <ChevronDown className={chevronClass} />}
                    </Button>
                </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent className={"pbx-absolute pbx-left-12 pbx-z-[1000] pbx-mt-5 pbx-w-max"}>
                {dataLoads.length > 0 ? (
                    <>
                        {isLoading && (
                            <div className="pbx-absolute pbx-inset-0 pbx-bg-slate-300/10 pbx-transition-opacity">
                                <div className="pbx-flex pbx-h-full pbx-w-full pbx-items-center pbx-justify-center pbx-opacity-25">
                                    <Spinner />
                                </div>
                            </div>
                        )}
                        <div className="pbx-grid pbx-gap-1">
                            {dataLoads.map((dl) => (
                                <DropdownMenuItem asChild>
                                    <a
                                        href={"/app/modules/#/pa/data-manager/dataloads/" + dl.typedId}
                                        className={
                                            "pbx-grid pbx-cursor-pointer pbx-grid-cols-4 pbx-gap-2 pbx-text-slate-800"
                                        }>
                                        <div className={"pbx-col-span-3 pbx-flex pbx-w-full pbx-text-sm"}>
                                            {dl.type?.includes("CALCULATION") ? dl.label : dl.type}
                                        </div>
                                        <Badge
                                            variant={"outline"}
                                            className={clsx(
                                                "pbx-ml-2 pbx-border-0 pbx-rounded-sm pbx-text-xs pbx-justify-center pbx-bg-slate-200 ",
                                                {
                                                    "pbx-bg-red-100 pbx-text-red-800": dl.status === "ERROR",
                                                    "pbx-bg-green-100 pbx-text-green-800": dl.status === "READY",
                                                    "pbx-bg-blue-100 pbx-text-blue-800": dl.status === "DRAFT",
                                                    "pbx-bg-amber-100 pbx-text-amber-800":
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
                        <Skeleton className="pbx-m-2 pbx-h-6 pbx-w-44 pbx-px-2 pbx-py-0.5" />
                        <Skeleton className="pbx-m-2 pbx-h-6 pbx-w-44 pbx-px-2 pbx-py-0.5" />
                        <Skeleton className="pbx-m-2 pbx-h-6 pbx-w-44 pbx-px-2 pbx-py-0.5" />
                    </div>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
export default PricefxAppOnly(DataloadDropdown)

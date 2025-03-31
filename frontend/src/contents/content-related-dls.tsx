import { Storage } from "@plasmohq/storage"
import { useStorage } from "@plasmohq/storage/dist/hook"
import { useEffect, useState } from "react"
import { Dialog, DialogContent, DialogTrigger } from "@radix-ui/react-dialog"
import clsx from "clsx"
import cssText from "data-text:@/style.css"
import { Loader2 } from "lucide-react"
import type { PlasmoCSConfig, PlasmoGetInlineAnchor } from "plasmo"

import { Badge } from "@/components/ui/badge"
import { PricefxAppOnly } from "@/components/utilities/PriceFxAppOnly"
import { usePricefxAutomation } from "@/hooks/usePricefxAutomation"
import { StorageKey } from "@/storage/keys"

export const config: PlasmoCSConfig = {
    matches: ["https://*.pricefx.com/*", "https://*.pricefx.eu/*", "*://*/sfdc/", "http://localhost/*"]
}

export const getInlineAnchor: PlasmoGetInlineAnchor = async () => {
    return document.querySelector(
        "div.module.priceAnalyzer > section.sharedAppContent > section.sharedAppContent div.ant-tabs-nav-list"
    )
}

// injects tailwind css for use in styling of component
export const getStyle = () => {
    const style = document.createElement("style")
    style.textContent = cssText
    return style
}

const syncStorage = new Storage({
    area: "sync"
})

const DataloadDropdown = () => {
    const pfxClient = usePricefxAutomation()
    const [open, setOpen] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [dataLoads, setDataLoads] = useState([])
    const [relatedDlsEnabled] = useStorage({
        key: StorageKey.PrefRelatedDLEnabled,
        instance: syncStorage
    })

    const constructDataLoadUrl = (typedId: string) => {
        return `/app/modules/#/pa/data-manager/dataloads/${typedId}`
    }

    // refreshes data loads when the dropdown is opened
    useEffect(() => {
        if (open) {
            void fetchDataloads()
        }
    }, [open])

    const fetchDataloads = async () => {
        setIsLoading(true)
        setTimeout(() => console.log("waiting"), 2000)
        try {
            let typedId =
                window.location.hash.split("datamarts/")[1] ||
                window.location.hash.split("datasources/")[1] ||
                window.location.hash.split("datafeeds/")[1]

            let id = typedId.split(".")[0]
            let type = typedId.split(".")[1]
            let source = (
                await pfxClient.fetchObjects(type, undefined, undefined, 0, 1, {
                    _constructor: "AdvancedCriteria",
                    operator: "and",
                    criteria: [
                        {
                            fieldName: "id",
                            operator: "equals",
                            value: id
                        }
                    ]
                })
            )?.[0]

            if (source) {
                const sourceName = source.sourceName
                const relatedDls = await pfxClient.fetchObjects("DMDL", undefined, undefined, 0, 100, {
                    _constructor: "AdvancedCriteria",
                    operator: "and",
                    criteria: [
                        {
                            fieldName: "targetName",
                            operator: "equals",
                            value: sourceName
                        }
                    ]
                })

                if (relatedDls) {
                    setDataLoads(relatedDls)
                    console.log("Related DLS", relatedDls)
                }
            }
        } catch (e) {}
        setIsLoading(false)
    }

    return (
        relatedDlsEnabled && (
            <div>
                <Dialog open={open} onOpenChange={setOpen}>
                    <DialogTrigger asChild>
                        <div className="pbx-px-1 pbx-py-2 pbx-inline-flex pbx-cursor-pointer">Data Loads</div>
                    </DialogTrigger>
                    <DialogContent>
                        <div className="pbx-px-4 pbx-py-2">
                            <h2 className="pbx-text-lg pbx-font-semibold">Related Data Loads</h2>
                            {isLoading ? (
                                <div className="pbx-flex pbx-justify-center pbx-items-center pbx-h-4">
                                    <Loader2 className="pbx-w-4 pbx-h-4 pbx-animate-spin" />
                                </div>
                            ) : (
                                dataLoads.map((dl) => (
                                    <a
                                        key={dl.typedId}
                                        href={constructDataLoadUrl(dl.typedId)}
                                        className="pbx-grid pbx-grid-cols-3 pbx-gap-2 pbx-mb-1 pbx-cursor-pointer hover:pbx-underline">
                                        <div className="">{dl.type}</div>
                                        <div className="">{dl.label}</div>
                                        <div
                                            className={clsx("pbx-font-bold", {
                                                "pbx-text-red-800": dl.status === "ERROR",
                                                "pbx-text-green-600": dl.status === "READY",
                                                "pbx-text-blue-600": dl.status === "DRAFT",
                                                "pbx-text-amber-800":
                                                    dl.status === "PROCESSING" || dl.status === "PENDING"
                                            })}>
                                            {dl.status}
                                        </div>
                                    </a>
                                ))
                            )}
                        </div>
                    </DialogContent>
                </Dialog>
            </div>
        )
    )
}
export default PricefxAppOnly(DataloadDropdown)

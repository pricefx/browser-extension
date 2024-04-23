import { useStorage } from "@plasmohq/storage/dist/hook"
import { useEffect, useState } from "react"
import { clsx } from "clsx"
import commandMenuExample from "data-base64:/assets/command-menu-example.gif"
import { ChevronsUpDown } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Switch } from "@/components/ui/switch"
import Code from "@/features/Code"
import { StorageKey } from "@/storage/keys"

const CommandMenu = ({ syncStorage, theme }) => {
    const [isMac, setIsMac] = useState(false)
    const [commandMenuEnabled, setCommandMenuEnabled] = useStorage({
        key: StorageKey.PrefCommandMenuEnabled,
        instance: syncStorage
    })

    useEffect(() => {
        chrome.runtime.getPlatformInfo((info) => {
            setIsMac(info.os === "mac")
        })
    }, [])

    return (
        <div className="pbx-flex pbx-justify-center">
            <div
                className={clsx(
                    "hover:pbx-border-foreground pbx-w-full pbx-max-w-xl pbx-cursor-pointer pbx-space-y-8 pbx-rounded-md pbx-border pbx-p-4",
                    commandMenuEnabled ? "pbx-border-primary" : "pbx-border-slate-500"
                )}
                onClick={() => setCommandMenuEnabled((x) => !x)}>
                <div className={"pbx-mt-2 pbx-grid pbx-grid-cols-2 pbx-gap-2 pbx-space-x-4"}>
                    <div className="pbx-w-72 pbx-space-y-2 ">
                        <p className="pbx-text-base pbx-font-semibold pbx-leading-none">{"Command Menu"}</p>
                        <p>
                            <Code className={"pbx-border pbx-border-foreground pbx-px-4"}>{isMac ? "⌘K" : "Ctrl + K"}</Code>
                        </p>
                        <p className="pbx-text-sm pbx-text-muted-foreground">
                            Launch a command menu within pricefx to navigate around the application like a power-user ⚡
                        </p>
                    </div>

                    <div className={"pbx-flex pbx-justify-end"}>
                        <Switch checked={commandMenuEnabled} onCheckedChange={setCommandMenuEnabled} />
                    </div>
                </div>
                <Collapsible>
                    <CollapsibleTrigger onClick={(e) => e.stopPropagation()}>
                        <div className="pbx-flex pbx-items-center pbx-justify-between">
                            <Button variant="ghost" className="pbx-p-2">
                                <div className="pbx-text-sm pbx-font-semibold">Example</div>
                                <ChevronsUpDown className="icon-sm pbx-ml-2" />
                                <span className="pbx-sr-only">Toggle</span>
                            </Button>
                        </div>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                        <img src={commandMenuExample} alt={"command menu example"} />
                    </CollapsibleContent>
                </Collapsible>
            </div>
        </div>
    )
}

export default CommandMenu

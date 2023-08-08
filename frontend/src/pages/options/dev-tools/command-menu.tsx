import { useStorage } from "@plasmohq/storage/dist/hook"
import { useEffect, useState } from "react"
import { clsx } from "clsx"
import commandMenuExample from "data-base64:/assets/command-menu-example.gif"
import { ChevronsUpDown } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { CommandShortcut } from "@/components/ui/command"
import { Label } from "@/components/ui/label"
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
        <div className="flex justify-center">
            <div
                className={clsx(
                    "hover:border-foreground w-full max-w-xl cursor-pointer space-y-8 rounded-md border p-4",
                    commandMenuEnabled ? "border-primary" : "border-slate-500"
                )}
                onClick={() => setCommandMenuEnabled((x) => !x)}>
                <div className={"mt-2 grid grid-cols-2 gap-2 space-x-4"}>
                    <div className="w-72 space-y-2 ">
                        <p className="text-base font-semibold leading-none">{"Command Menu"}</p>
                        <p>
                            <Code className={"border border-foreground px-4"}>{isMac ? "⌘K" : "Ctrl + K"}</Code>
                        </p>
                        <p className="text-sm text-muted-foreground">
                            Launch a command menu within pricefx to navigate around the application like a power-user ⚡
                        </p>
                    </div>

                    <div className={"flex justify-end"}>
                        <Switch checked={commandMenuEnabled} onCheckedChange={setCommandMenuEnabled} />
                    </div>
                </div>
                <Collapsible>
                    <CollapsibleTrigger onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-between">
                            <Button variant="ghost" className="p-2">
                                <div className="text-sm font-semibold">Example</div>
                                <ChevronsUpDown className="ml-2 h-4 w-4" />
                                <span className="sr-only">Toggle</span>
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

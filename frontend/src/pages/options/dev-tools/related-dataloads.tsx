import { useStorage } from "@plasmohq/storage/dist/hook"
import React from "react"
import { clsx } from "clsx"
import example from "data-base64:/assets/related-dls.png"

import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { StorageKey } from "@/storage/keys"
import navBarExample from "data-base64:/assets/dev-tools-nav-bar-example.png";
import {Collapsible, CollapsibleContent, CollapsibleTrigger} from "@/components/ui/collapsible";
import {Button} from "@/components/ui/button";
import {ChevronsUpDown} from "lucide-react";
import commandMenuExample from "data-base64:*";

const RelatedDataloads = ({ syncStorage }) => {
    const [prefEnabled, setPrefEnabled] = useStorage({
        key: StorageKey.PrefRelatedDLEnabled,
        instance: syncStorage
    })

    return (
        <div className="flex justify-center">
            <div
                className={clsx(
                    "hover:border-foreground w-full max-w-xl cursor-pointer space-y-8 rounded-md border p-4 group",
                    prefEnabled ? "border-primary" : "border-slate-500"
                )}
                onClick={() => setPrefEnabled((x) => !x)}>
                <div className={"mt-2 grid grid-cols-2 gap-2 space-x-4"}>
                    <div className="w-96 space-y-1 ">
                        <p className="text-base font-semibold leading-none">Related Dataloads</p>
                        <p className="text-sm text-muted-foreground">
                            Show links to related dataloads on a DS/DM page.
                        </p>
                    </div>

                    <div className={"flex justify-end"}>
                        <Switch checked={prefEnabled} onCheckedChange={setPrefEnabled} />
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
                    <img className={"mt-2"} src={example} alt={"gitgrep example"} />
                    </CollapsibleContent>
                </Collapsible>
            </div>
        </div>
    )
}

export default RelatedDataloads

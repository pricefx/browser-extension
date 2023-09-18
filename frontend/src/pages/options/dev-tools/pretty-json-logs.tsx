import { useStorage } from "@plasmohq/storage/dist/hook"
import React from "react"
import { clsx } from "clsx"
import example from "data-base64:/assets/pretty-logs.png"

import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { StorageKey } from "@/storage/keys"
import {Collapsible, CollapsibleContent, CollapsibleTrigger} from "@/components/ui/collapsible";
import {Button} from "@/components/ui/button";
import {AlertTriangle, ChevronsUpDown} from "lucide-react";
import {Alert, AlertDescription, AlertTitle} from "@/components/ui/alert";
import Code from "@/features/Code";

const PrettyJsonLogs = ({ syncStorage }) => {
    const [prefEnabled, setPrefEnabled] = useStorage({
        key: StorageKey.PrefPrettyJsonLogsEnabled,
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
                    <div className="w-96 space-y-2 ">
                        <p className="text-base font-semibold leading-none">Pretty JSON logs</p>
                        <p className="text-sm text-muted-foreground">
                            Format JSON logs in a more readable way, with Colour!
                        </p>
                        <p className="text-sm text-muted-foreground">
                            Logs the json to the console for easier navigation of large json objects, eg: contracts/quotes
                        </p>
                    </div>


                    <div className={"flex justify-end"}>
                        <Switch checked={prefEnabled} onCheckedChange={setPrefEnabled} />
                    </div>
                </div>
                        <Alert variant={"warning"} className="mt-2">
                            <AlertTriangle className="h-5 w-5" />
                            <div>
                                <AlertDescription>
                                    <p>In order for the json formatting to be applied you must encode your variable/s with api.jsonEncode()</p>
                                    <p>
                                        <Code>api.logInfo("#####", api.jsonEncode(["SomeLabel": myVariable], false))</Code>
                                    </p>
                                </AlertDescription>
                            </div>
                        </Alert>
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

export default PrettyJsonLogs

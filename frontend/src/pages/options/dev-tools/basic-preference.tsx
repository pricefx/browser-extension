import { useStorage } from "@plasmohq/storage/dist/hook"
import React from "react"
import { clsx } from "clsx"
import { ChevronsUpDown, Wrench } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Switch } from "@/components/ui/switch"

const BasicPreference = ({
    data: { exampleImage, title, description, preferenceKey, configurePage },
    syncStorage,
    setConfigPage,
    children
}) => {
    const [prefEnabled, setPrefEnabled] = useStorage({
        key: preferenceKey,
        instance: syncStorage
    })

    const descriptionRows = description.split("\n").map((row, i) => (
        <p key={title + i} className="text-sm text-muted-foreground">
            {row}
        </p>
    ))

    const handleConfigPageClick = (e) => {
        e.stopPropagation()
        setConfigPage(configurePage)
    }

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
                        <p className="text-base font-semibold leading-none">{title}</p>
                        {descriptionRows}
                    </div>

                    <div className={"flex justify-end"}>
                        {configurePage && (
                            <Button variant="outline" className="-mt-2 mr-2 border-slate-300 p-2 dark:border-slate-600" onClick={handleConfigPageClick}>
                                <Wrench className="h-5 w-5" />
                                <span className="sr-only">Configure navbar</span>
                            </Button>
                        )}
                        <Switch checked={prefEnabled} onCheckedChange={setPrefEnabled} />
                    </div>
                </div>
                {children}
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
                        <img className={"mt-2"} src={exampleImage} alt={"example"} />
                    </CollapsibleContent>
                </Collapsible>
            </div>
        </div>
    )
}

export default BasicPreference

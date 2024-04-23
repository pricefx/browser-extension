import { Storage } from "@plasmohq/storage"
import { useStorage } from "@plasmohq/storage/dist/hook"
import React from "react"
import { clsx } from "clsx"
import { ChevronsUpDown, Settings } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Switch } from "@/components/ui/switch"
import type { PreferenceData } from "@/types/types"

type BasicPreferenceProps = {
    data: PreferenceData
    syncStorage: Storage
    children: React.JSX.Element
    handleNav: (s: string) => void
}
const BasicPreference = ({ data, syncStorage, handleNav, children }: BasicPreferenceProps) => {
    const { exampleImage, title, description, preferenceKey, configurePage } = data
    const [prefEnabled, setPrefEnabled] = useStorage({
        key: preferenceKey,
        instance: syncStorage
    })

    const descriptionRows = description.split("\n").map((row, i) => (
        <p key={title + i} className="pbx-text-sm pbx-text-muted-foreground">
            {row}
        </p>
    ))

    const handleConfigPageClick = (e) => {
        e.stopPropagation()
        handleNav(configurePage)
    }

    return (
        <div className="pbx-flex pbx-justify-center">
            <div
                className={clsx(
                    "hover:pbx-border-foreground pbx-w-full pbx-max-w-xl pbx-cursor-pointer pbx-space-y-8 pbx-rounded-md pbx-border pbx-p-4 group",
                    prefEnabled ? "pbx-border-primary" : "pbx-border-slate-500"
                )}
                onClick={() => setPrefEnabled((x) => !x)}>
                <div className={"pbx-mt-2 pbx-grid pbx-grid-cols-2 pbx-gap-2 pbx-space-x-4"}>
                    <div className="pbx-w-96 pbx-space-y-2 ">
                        <p className="pbx-text-base pbx-font-semibold pbx-leading-none">{title}</p>
                        {descriptionRows}
                    </div>

                    <div className={"pbx-flex pbx-justify-end"}>
                        {configurePage && (
                            <a href={configurePage}>
                                <Button variant="ghost" className="pbx--mt-2 pbx-mr-2" onClick={handleConfigPageClick}>
                                    <Settings className="icon-md" />
                                    <span className="pbx-sr-only">Configure navbar</span>
                                </Button>
                            </a>
                        )}
                        <Switch checked={prefEnabled} onCheckedChange={setPrefEnabled} />
                    </div>
                </div>
                {children}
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
                        <img className={"pbx-mt-2"} src={exampleImage} alt={"example"} />
                    </CollapsibleContent>
                </Collapsible>
            </div>
        </div>
    )
}

export default BasicPreference

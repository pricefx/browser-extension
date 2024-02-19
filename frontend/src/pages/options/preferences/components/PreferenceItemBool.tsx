import { useStorage } from "@plasmohq/storage/dist/hook"
import React from "react"
import { clsx } from "clsx"

import { Switch } from "@/components/ui/switch"

const PreferenceItemBool = ({
    title,
    description,
    syncStorage,
    storageKey,
    children = undefined,
    defaultValue = undefined
}) => {
    const [preferenceState, setPreference] = useStorage(
        {
            key: storageKey,
            instance: syncStorage
        },
        defaultValue
    )

    return (
        <div className="pbx-flex pbx-justify-center">
            <div
                className={clsx(
                    "hover:pbx-border-foreground hover:dark:pbx-border-foreground pbx-w-full pbx-max-w-xl pbx-cursor-pointer pbx-space-y-8 pbx-rounded-md pbx-border pbx-p-4",
                    preferenceState ? "pbx-border-primary" : "pbx-border-slate-300 dark:pbx-border-slate-800"
                )}
                onClick={() => setPreference((x) => !x)}>
                <div className={"pbx-mt-2 pbx-grid pbx-grid-cols-3 pbx-gap-2 pbx-space-x-4"}>
                    <div className="pbx-col-span-2 pbx-space-y-1">
                        <p className="pbx-text-base pbx-font-semibold pbx-leading-none">{title}</p>
                        <p className="pbx-text-sm pbx-text-muted-foreground">{description}</p>
                    </div>
                    <div className={"pbx-col-span-1 pbx-flex pbx-justify-end"}>
                        <Switch checked={preferenceState} onCheckedChange={setPreference} />
                    </div>
                </div>
                {children}
            </div>
        </div>
    )
}

export default PreferenceItemBool

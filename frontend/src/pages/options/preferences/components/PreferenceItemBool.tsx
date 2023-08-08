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
        <div className="flex justify-center">
            <div
                className={clsx(
                    "hover:border-foreground hover:dark:border-foreground w-full max-w-xl cursor-pointer space-y-8 rounded-md border p-4",
                    preferenceState ? "border-primary" : "border-slate-300 dark:border-slate-800"
                )}
                onClick={() => setPreference((x) => !x)}>
                <div className={"mt-2 grid grid-cols-3 gap-2 space-x-4"}>
                    <div className="col-span-2 space-y-1">
                        <p className="text-base font-semibold leading-none">{title}</p>
                        <p className="text-sm text-muted-foreground">{description}</p>
                    </div>
                    <div className={"col-span-1 flex justify-end"}>
                        <Switch checked={preferenceState} onCheckedChange={setPreference} />
                    </div>
                </div>
                {children}
            </div>
        </div>
    )
}

export default PreferenceItemBool

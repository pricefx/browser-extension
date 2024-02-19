import { useStorage } from "@plasmohq/storage/dist/hook"
import React from "react"
import { clsx } from "clsx"

import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { SelectOption } from "@/types/types"

interface Props {
    title: string
    description: string
    syncStorage: any
    storageKey: string
    selectOptions: SelectOption[]
    children?: React.ReactNode
    defaultValue?: any
}

const PreferenceItemSelect = ({
    title,
    description,
    syncStorage,
    storageKey,
    selectOptions,
    children = undefined,
    defaultValue = undefined
}): JSX.Element => {
    const [preferenceState, setPreference] = useStorage(
        {
            key: storageKey,
            instance: syncStorage
        },
        defaultValue
    )

    return (
        <div className="pbx-flex pbx-justify-center">
            <div className={clsx("pbx-w-full pbx-max-w-xl pbx-space-y-8 pbx-rounded-md pbx-border pbx-p-4 pbx-border-slate-500")}>
                <div className={"pbx-mt-2 pbx-grid pbx-grid-cols-2 pbx-gap-2 pbx-space-x-4"}>
                    <div className="pbx-space-y-1 ">
                        <p className="pbx-text-base pbx-font-semibold pbx-leading-none">{title}</p>
                        <p className="pbx-text-sm pbx-text-muted-foreground">{description}</p>
                    </div>
                    <div className={"pbx-flex pbx-justify-end"}>
                        <Select value={preferenceState} onValueChange={setPreference}>
                            <SelectTrigger className="pbx-w-[180px] pbx-border-slate-700">
                                <SelectValue placeholder="Select a fruit" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                    {selectOptions.map((option) => (
                                        <SelectItem key={option.value} value={option.value}>
                                            {" "}
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectGroup>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                {children}
            </div>
        </div>
    )
}

export default PreferenceItemSelect

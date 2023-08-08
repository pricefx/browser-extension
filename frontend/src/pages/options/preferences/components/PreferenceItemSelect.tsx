import { useStorage } from "@plasmohq/storage/dist/hook"
import React, { useEffect } from "react"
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
        <div className="flex justify-center">
            <div className={clsx("w-full max-w-xl space-y-8 rounded-md border p-4 border-slate-500")}>
                <div className={"mt-2 grid grid-cols-2 gap-2 space-x-4"}>
                    <div className="space-y-1 ">
                        <p className="text-base font-semibold leading-none">{title}</p>
                        <p className="text-sm text-muted-foreground">{description}</p>
                    </div>
                    <div className={"flex justify-end"}>
                        <Select value={preferenceState} onValueChange={setPreference}>
                            <SelectTrigger className="w-[180px] border-slate-700">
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

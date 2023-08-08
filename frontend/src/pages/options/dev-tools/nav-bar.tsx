import { useStorage } from "@plasmohq/storage/dist/hook"
import React, { useState } from "react"
import { clsx } from "clsx"
import navBarExample from "data-base64:/assets/dev-tools-nav-bar-example.png"

import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { StorageKey } from "@/storage/keys"

const NavBar = ({ syncStorage }) => {
    const [navBarEnabled, setNavBarEnabled] = useStorage({
        key: StorageKey.PrefNavBarEnabled,
        instance: syncStorage
    })

    return (
        <div className="flex justify-center">
            <div
                className={clsx(
                    "hover:border-foreground w-full max-w-xl cursor-pointer space-y-8 rounded-md border p-4 group",
                    navBarEnabled ? "border-primary" : "border-slate-500"
                )}
                onClick={() => setNavBarEnabled((x) => !x)}>
                <div className={"mt-2 grid grid-cols-2 gap-2 space-x-4"}>
                    <div className="w-72 space-y-1 ">
                        <p className="text-base font-semibold leading-none">{"Nav Bar"}</p>
                        <p className="text-sm text-muted-foreground">
                            {"Say goodbye to nested menus and hello to a quick new way of navigating Pricefx."}
                        </p>
                    </div>

                    <div className={"flex justify-end"}>
                        <Switch checked={navBarEnabled} onCheckedChange={setNavBarEnabled} />
                    </div>
                </div>
                <div>
                    <Label htmlFor="suffix">Example</Label>
                    <img className={"mt-2"} src={navBarExample} alt={"gitgrep example"} />
                </div>
            </div>
        </div>
    )
}

export default NavBar

import { Storage } from "@plasmohq/storage"
import React from "react"
import navBarImage from "data-base64:/assets/dev-tools-nav-bar-example.png"
import prettyLogsImage from "data-base64:/assets/pretty-logs.png"
import relatedDlsImage from "data-base64:/assets/related-dls.png"
import { AlertTriangle } from "lucide-react"

import { Alert, AlertDescription } from "@/components/ui/alert"
import Code from "@/features/Code"
import useTheme from "@/features/use-theme"
import { Page } from "@/lib/utils"
import { Container } from "@/pages/options"
import BasicPreference from "@/pages/options/dev-tools/basic-preference"
import CommandMenu from "@/pages/options/dev-tools/command-menu"
import Gitgrep from "@/pages/options/dev-tools/gitgrep"
import { StorageKey } from "@/storage/keys"
import type { PreferenceData } from "@/types/types"

const PREFS: PreferenceData[] = [
    {
        title: "Nav Bar",
        description: "Say goodbye to nested menus and hello to a quick new way of navigating Pricefx.",
        exampleImage: navBarImage,
        preferenceKey: StorageKey.PrefNavBarEnabled,
        configurePage: Page.DEV_TOOLS_NAVBAR
    },
    {
        title: "Related Dataloads",
        description: "Show links to related dataloads on a DS/DM page.",
        exampleImage: relatedDlsImage,
        preferenceKey: StorageKey.PrefRelatedDLEnabled
    },
    {
        title: "Pretty JSON Logs",
        description:
            "Format JSON logs in a more readable way, with Colour!\nLogs the json to the console for easier navigation of large json objects, eg: contracts/quotes",
        exampleImage: prettyLogsImage,
        preferenceKey: StorageKey.PrefPrettyJsonLogsEnabled,
        children: (
            <Alert variant={"warning"} className="mt-2">
                <AlertTriangle className="icon-md" />
                <div>
                    <AlertDescription>
                        <p>
                            In order for the json formatting to be applied you must encode your variable/s with
                            api.jsonEncode()
                        </p>
                        <p>
                            <Code>api.logInfo("#####", api.jsonEncode(["SomeLabel": myVariable], false))</Code>
                        </p>
                    </AlertDescription>
                </div>
            </Alert>
        )
    }
]

const syncStorage = new Storage({
    area: "sync"
})

const navItemClass =
    "gap-1 mx-0.5 my-1 flex h-7 items-center justify-center rounded-lg border-2 dark:border-white/50 dark:hover:border-white hover:border-foreground px-1 py-3.5 text-sm dark:text-white dark:hover:bg-opacity-70"

const DevTools = ({ handleNav }: { page?: string; handleNav: (s: string) => void }) => {
    const [theme] = useTheme()
    return (
        <Container>
            <div className="flex justify-center">
                <div className={"w-full space-y-4"}>
                    <p className={"py-4 text-base font-semibold"}>
                        These settings are intended for Pricefx developers.
                    </p>
                    <Gitgrep theme={theme} syncStorage={syncStorage} />
                    <CommandMenu theme={theme} syncStorage={syncStorage} />
                    {PREFS.map((data, i) => (
                        <BasicPreference
                            key={data.title + i}
                            data={data}
                            syncStorage={syncStorage}
                            handleNav={handleNav}>
                            {data.children}
                        </BasicPreference>
                    ))}
                </div>
            </div>
        </Container>
    )
}

export default DevTools

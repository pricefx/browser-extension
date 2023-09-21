import { Storage } from "@plasmohq/storage"
import React, { useState } from "react"
import navBarImage from "data-base64:/assets/dev-tools-nav-bar-example.png"
import prettyLogsImage from "data-base64:/assets/pretty-logs.png"
import relatedDlsImage from "data-base64:/assets/related-dls.png"
import { AlertTriangle, ArrowLeft } from "lucide-react"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import Code from "@/features/Code"
import NavBar from "@/features/NavBar"
import useTheme from "@/features/use-theme"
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
        configurePage: "navbar"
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
                <AlertTriangle className="h-5 w-5" />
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

const navItems = [
    { label: "DB", href: "#/dashboards", tooltip: "Dashboards" },
    { label: "", href: "" },
    { label: "DS", href: "#/pa/data-manager/datasources", tooltip: "Data Sources" },
    { label: "DM", href: "#/pa/data-manager/datamarts", tooltip: "Datamarts" },
    { label: "DL", href: "#/pa/data-manager/dataloads", tooltip: "Dataloads" },
    { label: "", href: "" },
    { label: "PL", href: "#/pb/pricelists", tooltip: "Pricelists" },
    { label: "PG", href: "#/pb/lpgs", tooltip: "Live Price Grids" }
]

const DevTools = () => {
    const [configPage, setConfigPage] = useState("")
    const [theme] = useTheme()
    const [icons, setIcons] = useState()
    const [iconn, setIconn] = useState("Accessibility")

    // Object.values(Lucite).forEach((item) => {
    //     if (item && !TestIcon) {
    //         console.log("item", item)
    //         console.log("Lucite.Youtube", Lucite.Youtube)
    //
    //
    //         setTestIcon(prev => item)
    //     }
    //
    // })
    // const TEST = Object.values(Lucite)[0]
    // console.log("TEST", TEST)
    // console.log("TEST displayName", TEST.displayName)
    // console.log("TEST", Object.keys(TEST))

    switch (configPage) {
        case "navbar":
            return (
                <>
                    <Button variant="default" className="ml-80 rounded-full" onClick={() => setConfigPage("")}>
                        <ArrowLeft className="fh-5 w-5" />
                    </Button>
                    <Container>
                        <div className="flex justify-center">
                            <div className={"w-full space-y-4"}>
                                <p className={"py-4 text-base font-semibold"}>Configure the Navbar.</p>
                                <Label htmlFor={"nav-preview"}>Preview</Label>
                                <div className={"mx-auto flex w-full justify-center bg-[#004761]"} id={"nav-preview"}>
                                    <NavBar navItems={navItems} />
                                </div>
                            </div>
                        </div>
                    </Container>
                </>
            )
        default:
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
                                    setConfigPage={setConfigPage}>
                                    {data.children}
                                </BasicPreference>
                            ))}
                        </div>
                    </div>
                </Container>
            )
    }
}

export default DevTools

import { Storage } from "@plasmohq/storage"
import React, { useEffect, useState } from "react"
import { DndContext, PointerSensor, closestCenter, useSensor, useSensors } from "@dnd-kit/core"
import {
    SortableContext,
    arrayMove,
    useSortable,
    verticalListSortingStrategy,
    horizontalListSortingStrategy
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { clsx } from "clsx"
import navBarImage from "data-base64:/assets/dev-tools-nav-bar-example.png"
import prettyLogsImage from "data-base64:/assets/pretty-logs.png"
import relatedDlsImage from "data-base64:/assets/related-dls.png"
import {AlertTriangle, ArrowLeft, GripVertical, Settings} from "lucide-react"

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
import {Input} from "@/components/ui/input";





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

const _navItems = [
    {id: 1, label: "DB", href: "#/dashboards", tooltip: "Dashboards" },
    {id: 2, label: "", href: "" },
    {id: 3, label: "DS", href: "#/pa/data-manager/datasources", tooltip: "Data Sources" },
    {id: 4, label: "DM", href: "#/pa/data-manager/datamarts", tooltip: "Datamarts" },
    {id: 5, label: "DL", href: "#/pa/data-manager/dataloads", tooltip: "Dataloads" },
    {id: 6, label: "", href: "" },
    {id: 7, label: "PL", href: "#/pb/pricelists", tooltip: "Pricelists" },
    {id: 8, label: "PG", href: "#/pb/lpgs", tooltip: "Live Price Grids" },
    {id: 9, label: "", href: "" },
    {id: 10, label: "Q", href: "#/qc/quotes", tooltip: "Quotes" },
    {id: 11, label: "CT", href: "#/pm/contracts", tooltip: "Contracts" },
    {id: 12, label: "RA", href: "#/rm/rebate-agreements", tooltip: "Rebate Agreements" },
    // {id: 1, label: "RR", href: "#/rm/rebate-records" , tooltip: "},
    {id: 13, label: "", href: "" },
    {id: 14, label: "P", href: "#/md/products", tooltip: "Product Master" },
    {id: 15, label: "PX", href: "#/md/product-extensions", tooltip: "Product Extensions" },
    {id: 16,
        label: "PX",
        href: "#/administration/configuration/md/product-master-extension",
        icon: <Settings className={"h-3 w-3"} />,
        tooltip: "PX Configuration"
    },
    {id: 17, label: "", href: "" },
    {id: 18, label: "C", href: "#/md/customers", tooltip: "Customer Master" },
    {id: 19, label: "CX", href: "#/md/customer-extensions", tooltip: "Customer Extensions" },
    {id: 20,
        label: "CX",
        href: "#/administration/configuration/md/customer-master-extension",
        icon: <Settings className={"h-3 w-3"} />,
        tooltip: "CX Configuration"
    },
    {id: 21, label: "", href: "" },
    {id: 22, label: "PP", href: "#/parameters", tooltip: "Company Parameters" },
    {id: 23,
        label: "CF",
        href: "#/administration/configuration/system-configuration/calculation-flow",
        tooltip: "Calculation Flow"
    },
    {id: 24,
        label: "CFS",
        href: "#/administration/configuration/cfs/calculated-field-sets",
        tooltip: "Calculated Field Sets"
    },
    {id: 25, label: "U", href: "#/administration/useradmin", tooltip: "User Admin" },
    {id: 26, label: "", href: "" },
    {id: 27,
        label: "GS",
        href: "#/administration/configuration/system-configuration/general-settings",
        tooltip: "General Settings"
    }, //icon: cogIcon},
    {id: 28, label: "Logic", href: "#/administration/logics/calculationlogics/genericlogic", tooltip: "Logics" },
    {id: 29, label: "", href: "" },
    {id: 30, label: "Jobs", href: "#/administration/logs/jobs", tooltip: "Jobs" },
    {id: 31,
        label: "Logs",
        href: "/pricefx/{{partition}}/servelog",
        target: "_blank",
        tooltip: "Logs"
    },
    {id: 32, label: "", href: "" }
]

const DevTools = () => {
    const [configPage, setConfigPage] = useState("")
    const [theme] = useTheme()

    const [navItems, setNavItems] = useState(_navItems)
    const sensors = useSensors(useSensor(PointerSensor))

    useEffect(() => {
        console.log(navItems.map((i) => i.id))
    }, [navItems])

    function handleDragEnd(event) {
        const { active, over } = event

        if (active.id !== over.id) {
            setNavItems((items) => {
                const oldIndex = items.findIndex((item) => item.id === active.id)
                const newIndex = items.findIndex((item) => item.id === over.id)
                console.log("oldIndex", oldIndex)
                console.log("newIndex", newIndex)

                return arrayMove(items, oldIndex, newIndex)
            })
        }
    }

    function SortableItem(props) {
        const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: props.id })

        const style = {
            transform: CSS.Transform.toString(transform),
            transition
        }

        return (
            <div className={'flex items-center gap-2 rounded-md bg-background'} key={"SortableItem" + props.id} style={style}>
                <Button variant={'blank'} className="ml-2 bg-black bg-opacity-0 px-2 hover:bg-opacity-[0.05]" ref={setNodeRef} {...attributes} {...listeners}>
                    <GripVertical className={'h-5 w-5'}  />
                </Button>
                {props.children}
            </div>
        )
    }

    const handleItemChange = (value: string, id: number, field: string) => {
        setNavItems((items) => {
            const index = items.findIndex((item) => item.id === id)
            let newItems = Array.from(items)
            newItems[index][field] = value
            return newItems
        })
    }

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
                        <div className="mt-20 space-y-2">
                            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                                <SortableContext items={navItems} strategy={verticalListSortingStrategy}>
                                    {navItems.map((navItem, i) => (
                                        <SortableItem key={"SortableItem" + navItem.id} id={navItem.id}>
                                            <div className="m-2 p-2">
                                                {/*    {"Hello my ID is: " + id}*/}

                                                {navItem.label || navItem.icon ? (
                                                    <div className={'flex items-center gap-2'}>
                                                        <a
                                                            key={"navItem" + navItem.label + i}
                                                            href={navItem.href}
                                                            className={
                                                                "group flex gap-x-2 rounded-md text-sm font-semibold leading-6"
                                                            }
                                                            target={navItem.target}>
                                                        <span
                                                            className={clsx(
                                                                "gap-1 mx-0.5 my-1 flex h-7 items-center justify-center rounded-lg border-2 dark:border-white/50 dark:hover:border-white px-1 py-3.5 text-sm dark:text-white dark:hover:bg-opacity-70",
                                                                navItem.label.length < 3 && !navItem.icon ? "w-8" : ""
                                                            )}>
                                                            {navItem.icon}
                                                            {navItem.label}
                                                        </span>
                                                        </a>
                                                        <div className="grid w-full max-w-sm items-center gap-1.5">
                                                            <Label htmlFor="picture">Label</Label>
                                                            <Input value={navItem.label} onChange={e => handleItemChange(e.target.value, navItem.id, "label")}/>
                                                        </div>
                                                        <div className="grid w-full max-w-md items-center gap-1.5">
                                                            <Label htmlFor="picture">Path</Label>
                                                            <Input value={navItem.href} onChange={e => handleItemChange(e.target.value, navItem.id, "href")}/>
                                                        </div>
                                                        <div className="grid w-full max-w-md items-center gap-1.5">
                                                            <Label htmlFor="picture">Tooltip</Label>
                                                            <Input value={navItem.tooltip} onChange={e => handleItemChange(e.target.value, navItem.id, "tooltip")}/>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <span
                                                        key={"navbar-spacer-" + i}
                                                        className={clsx(
                                                            "gap-1 mx-0.5 my-1 flex h-7 items-center justify-center rounded-lg border-2 border-white/50 hover:border-white px-1 py-3.5 text-sm text-white hover:bg-opacity-70",
                                                            navItem.label.length < 3 && !navItem.icon ? "w-8" : ""
                                                        )}>
                                                            {navItem.label}
                                                        </span>
                                                )}
                                            </div>
                                        </SortableItem>
                                    ))}
                                </SortableContext>
                            </DndContext>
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
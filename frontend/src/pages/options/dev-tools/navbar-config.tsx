import { Storage } from "@plasmohq/storage"
import React, { useEffect, useState } from "react"
import { DndContext, PointerSensor, closestCenter, useSensor, useSensors } from "@dnd-kit/core"
import { SortableContext, arrayMove, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import {
    ArrowLeft,
    CheckCircle,
    GripVertical,
    Info,
    Plus,
    RotateCcw,
    RotateCw,
    Settings,
    Trash,
    Wrench
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { ToastAction } from "@/components/ui/toast"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { useToast } from "@/components/ui/use-toast"
import Code from "@/features/Code"
import NavBar from "@/features/NavBar"
import { SPACE, navItemsDefault } from "@/lib/data"
import { compressNavbarToArray, decompressNavbarFromArray } from "@/lib/storage"
import { Page, cn, deepClone, round } from "@/lib/utils"
import { Container } from "@/pages/options"
import { StorageKey } from "@/storage/keys"
import type { NavItem } from "@/types/types"

const toCompareDefault = JSON.stringify(
    deepClone(navItemsDefault).map((item) => {
        item.id = 0
        return item
    })
)

type NavbarConfigProps = {
    handleNav: (page: string) => void
    syncStorage: Storage
}

const NavbarConfig = ({ handleNav, syncStorage }: NavbarConfigProps) => {
    const [navItems, setNavItems] = useState<NavItem[]>([])
    const [navItemsParsed, setNavItemsParsed] = useState([])
    const [testUrl, setTestUrl] = useState("")
    const [testPartition, setTestPartition] = useState("")
    const sensors = useSensors(useSensor(PointerSensor))
    const { toast } = useToast()

    useEffect(() => {
        let items = deepClone(navItems)
        setNavItemsParsed(
            items
                .filter((navItem) => navItem.enabled)
                .map((item) => {
                    item.href = item.href.replace("{{partition}}", testPartition)
                    return item
                })
        )
    }, [testPartition, navItems])

    useEffect(() => {
        if (navItems?.length > 0) {
            void saveUpdates()
        }
    }, [navItems])

    useEffect(() => {
        void init()
    }, [])

    const init = async () => {
        const storedCompressedNavItems = await syncStorage.get<string[][]>(StorageKey.NavBarConfig)

        if (storedCompressedNavItems?.length > 0) {
            setNavItems(decompressNavbarFromArray(storedCompressedNavItems))
        } else {
            setNavItems(deepClone(navItemsDefault))
        }
    }

    const saveUpdates = async () => {
        let compressedNavItems = compressNavbarToArray(navItems)
        if (isDefault(navItems)) {
            await syncStorage.remove(StorageKey.NavBarConfig)
        } else {
            await syncStorage.set(StorageKey.NavBarConfig, compressedNavItems)
        }
    }

    const isDefault = (navItems: NavItem[]) => {
        const toCompare = deepClone(navItems).map((item) => {
            item.id = 0
            return item
        })
        return JSON.stringify(toCompare) === toCompareDefault
    }

    function handleDragEnd(event) {
        const { active, over } = event

        if (active.id !== over.id) {
            setNavItems((items) => {
                const oldIndex = items.findIndex((item) => item.id === active.id)
                const newIndex = items.findIndex((item) => item.id === over.id)
                return arrayMove(items, oldIndex, newIndex)
            })
        }
    }

    function SortableItem({ navItem, raiseItemChange, raiseItemDelete }) {
        const [data, setData] = useState(navItem)
        const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: navItem.id })

        const style = {
            transform: CSS.Transform.toString(transform),
            transition
        }

        const handleItemChange = (value: string, field: string, _: any) => {
            setData((prev) => ({ ...prev, [field]: value }))
        }

        return (
            <div
                className={cn("group flex items-center gap-2 rounded-md bg-background", {
                    "bg-background/30": !navItem.enabled,
                    "ring-2 ring-amber-400 dark:ring-amber-600": !navItem.label
                })}
                style={style}>
                <Button
                    variant={"blank"}
                    className={"ml-2 bg-slate-500 bg-opacity-0 px-2 hover:bg-opacity-[0.15]"}
                    ref={setNodeRef}
                    {...attributes}
                    {...listeners}>
                    <GripVertical className={"icon-md"} />
                </Button>
                <div className={"m-2 flex w-full items-center justify-start"}>
                    {navItem.label === SPACE ? (
                        <span
                            className={cn(
                                "mx-0.5 flex h-7 w-full items-center justify-center gap-1 rounded-md bg-slate-500 bg-opacity-10 px-1 py-4 text-sm font-semibold",
                                {
                                    "opacity-30": !navItem.enabled
                                }
                            )}>
                            Spacer
                        </span>
                    ) : (
                        <div
                            className={cn("grid", {
                                "opacity-30": !navItem.enabled
                            })}>
                            <div className={"grid grid-cols-12 gap-x-2"}>
                                <Input
                                    value={data.label}
                                    placeholder="Label"
                                    onChange={(e) => handleItemChange(e.target.value, "label", navItem.id)}
                                    onBlur={() => raiseItemChange(data["label"], "label", navItem.id)}
                                />
                                <Input
                                    className={"col-span-4"}
                                    value={data.href}
                                    placeholder="Path"
                                    onChange={(e) => handleItemChange(e.target.value, "href", navItem.id)}
                                    onBlur={() => raiseItemChange(data["href"], "href", navItem.id)}
                                />
                                <Input
                                    className={"col-span-2"}
                                    value={data.tooltip}
                                    placeholder="Tooltip"
                                    onChange={(e) => handleItemChange(e.target.value, "tooltip", navItem.id)}
                                    onBlur={() => raiseItemChange(data["tooltip"], "tooltip", navItem.id)}
                                />
                                <div className={"col-span-2"}>
                                    <Select
                                        onValueChange={(value) => raiseItemChange(value, "icon", navItem.id)}
                                        defaultValue={data.icon || undefined}>
                                        <SelectTrigger className="w-[220px]">
                                            <SelectValue placeholder="Select icon" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectGroup>
                                                <SelectItem value="Settings">
                                                    <span className={"flex items-center gap-2"}>
                                                        <Settings className={"icon-sm"} />
                                                        Settings
                                                    </span>
                                                </SelectItem>
                                                <SelectItem value="Wrench">
                                                    <span className={"flex items-center gap-2"}>
                                                        <Wrench className={"icon-sm"} />
                                                        Wrench
                                                    </span>
                                                </SelectItem>
                                                <SelectItem value={null}>Clear</SelectItem>
                                            </SelectGroup>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </div>
                    )}
                    <div className="invisible ml-auto flex items-center gap-2 pl-2 opacity-100 group-hover:visible">
                        <Switch
                            className={"data-[state=unchecked]:bg-slate-400 dark:data-[state=unchecked]:bg-slate-600"}
                            checked={navItem.enabled}
                            onCheckedChange={(value) => raiseItemChange(value, "enabled", navItem.id)}
                        />
                        <Button className={"mx-1"} variant={"destructive"} onClick={() => raiseItemDelete(navItem.id)}>
                            <Trash className={"icon-sm"} />
                        </Button>
                    </div>
                </div>
            </div>
        )
    }

    const handleItemChange = (value: string, field: string, id: number) => {
        setNavItems((items) => items.map((item) => (item.id === id ? { ...item, [field]: value } : item)))
    }

    const handleItemDelete = (id: number) => {
        const itemToDelete = navItems.find((item) => item.id === id)
        toast({
            title: "Deleted item: " + (itemToDelete.label === SPACE ? "Spacer" : itemToDelete.label ?? "Empty"),
            // description: "Friday, February 10, 2023 at 5:57 PM",
            action: (
                <ToastAction altText="restore item" onClick={() => setNavItems(navItems)}>
                    Undo
                </ToastAction>
            )
        })
        setNavItems(() => navItems.filter((item) => item.id !== id))
    }

    const handleFactoryReset = () => {
        toast({
            title: "Reset navbar to default",
            // description: "Friday, February 10, 2023 at 5:57 PM",
            action: (
                <ToastAction altText="restore item" onClick={() => setNavItems([...navItems])}>
                    Undo
                </ToastAction>
            )
        })
        setNavItems(deepClone(navItemsDefault))
    }

    const [highlightSpacers, setHighlightSpacers] = useState(true)

    const handleAddSpacer = () => handleAddLink(SPACE)
    const handleAddLink = (label = "") => {
        let newNavItems = navItems.map((item) => {
            item.id++
            return item
        })
        newNavItems.unshift({ id: 1, label, href: "", enabled: true, tooltip: "", icon: "" })
        setNavItems(newNavItems)
    }

    return (
        <>
            <a href={Page.DEV_TOOLS}>
                <Button variant="default" className="ml-80 rounded-md" onClick={() => handleNav(Page.DEV_TOOLS)}>
                    <ArrowLeft className="ficon-md" />
                </Button>
            </a>
            <Container>
                <div className="flex justify-center">
                    <div className={"h-full w-full space-y-4 "}>
                        <p className={"py-4 text-base font-semibold"}>Configure the Navbar.</p>
                        <div className="ml-auto flex items-end space-x-2">
                            <div className={""}>
                                <Label className={"mb-1 flex items-center gap-2"} htmlFor="test-url">
                                    Test Url
                                    <TooltipProvider delayDuration={100}>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <Info className={"icon-sm cursor-help"} />
                                            </TooltipTrigger>
                                            <TooltipContent>
                                                <p>
                                                    Enter a url to a logged in partition to test the links in the navbar
                                                    preview.
                                                </p>
                                            </TooltipContent>
                                        </Tooltip>
                                    </TooltipProvider>
                                </Label>
                                <Input
                                    id="test-url"
                                    className={"w-96 border-slate-500"}
                                    placeholder={"https://partition.pricefx.eu/app/modules/"}
                                    value={testUrl}
                                    onChange={(e) => setTestUrl(e.target.value)}
                                    onBlur={() => setTestUrl(testUrl.split("#")[0])}
                                />
                            </div>
                            <div>
                                <Label className={"mb-1 flex items-center gap-2"} htmlFor="test-partition">
                                    Test Partition
                                    <TooltipProvider delayDuration={100}>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <Info className={"icon-sm cursor-help"} />
                                            </TooltipTrigger>
                                            <TooltipContent>
                                                <p>
                                                    {"Enter a partition name to be injected as "}
                                                    <Code className={"bg-slate-200 dark:bg-slate-800"}>
                                                        {"{{partition}}"}
                                                    </Code>
                                                    {" into any nav links."}
                                                </p>
                                            </TooltipContent>
                                        </Tooltip>
                                    </TooltipProvider>
                                </Label>
                                <Input
                                    id="test-partition"
                                    className={"w-96 border-slate-500"}
                                    placeholder={"partition-dev"}
                                    value={testPartition}
                                    onChange={(e) => setTestPartition(e.target.value)}
                                />
                            </div>
                            <div className={"mb-2 ml-2 flex items-center gap-2"}>
                                <Switch
                                    className={
                                        "data-[state=unchecked]:bg-slate-400 dark:data-[state=unchecked]:bg-slate-600"
                                    }
                                    id="highlight-spacers"
                                    checked={highlightSpacers}
                                    onCheckedChange={setHighlightSpacers}
                                />
                                <Label htmlFor="highlight-spacers">Highlight Spacers</Label>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="sticky top-0 z-50 mt-2">
                    <div className={"mx-auto flex w-full justify-center bg-[#004761]"} id={"nav-preview"}>
                        <NavBar navItems={navItemsParsed} highlightSpacers={highlightSpacers} testUrl={testUrl} />
                    </div>
                </div>
                <div className="mt-20 space-y-2">
                    <div className={"flex justify-end gap-2"}>
                        <Button variant={"destructive"} className={"gap-2"} onClick={() => handleFactoryReset()}>
                            <RotateCcw className={"icon-md"} />
                            Reset to Default
                        </Button>
                        <Button variant={"secondary"} onClick={() => handleAddSpacer()}>
                            Add Spacer
                        </Button>
                        <Button variant={"secondary"} className={"gap-2"} onClick={() => handleAddLink()}>
                            <Plus className={"icon-md"} />
                            Add Link
                        </Button>
                    </div>
                    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                        <SortableContext items={navItems} strategy={verticalListSortingStrategy}>
                            {navItems.map((navItem, i) => (
                                <SortableItem
                                    key={"SortableItem" + navItem.id}
                                    navItem={navItem}
                                    raiseItemChange={handleItemChange}
                                    raiseItemDelete={handleItemDelete}
                                />
                            ))}
                        </SortableContext>
                    </DndContext>
                </div>
            </Container>
        </>
    )
}

export default NavbarConfig

import React, { useEffect, useState } from "react"
import { DndContext, PointerSensor, closestCenter, useSensor, useSensors } from "@dnd-kit/core"
import { SortableContext, arrayMove, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { ArrowLeft, GripVertical } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import NavBar from "@/features/NavBar"
import { SPACE, navItemsDefault } from "@/lib/data"
import { Page } from "@/lib/utils"
import { Container } from "@/pages/options"

const navItemClass =
    "gap-1 mx-0.5 my-1 flex h-7 items-center justify-center rounded-lg border-2 dark:border-white/50 dark:hover:border-white hover:border-foreground px-1 py-3.5 text-sm dark:text-white dark:hover:bg-opacity-70"

const NavbarConfig = ({ handleNav }) => {
    const [navItems, setNavItems] = useState(navItemsDefault)
    const [navItemData, setNavItemData] = useState({})
    const sensors = useSensors(useSensor(PointerSensor))

    useEffect(() => {
        if (navItems) {
            let data = {}
            navItems.forEach((item) => {
                data[item.id] = item
            })
            setNavItemData(data)
        }
    }, [navItems])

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

    function SortableItem({ navItemData, raiseItemChange }) {
        const [data, setData] = useState(navItemData)
        const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: navItemData.id })

        const style = {
            transform: CSS.Transform.toString(transform),
            transition
        }

        const handleItemChange = (value: string, field: string, _: any) => {
            setData((prev) => ({ ...prev, [field]: value }))
        }

        return (
            <div className={"flex items-center gap-2 rounded-md bg-background"} style={style}>
                <Button
                    variant={"blank"}
                    className={"ml-2 bg-slate-500 bg-opacity-0 px-2 hover:bg-opacity-[0.15]"}
                    ref={setNodeRef}
                    {...attributes}
                    {...listeners}>
                    <GripVertical className={"icon-md"} />
                </Button>
                <div className="m-2 w-full">
                    {navItemData.label !== SPACE ? (
                        <div className={"flex items-center gap-2"}>
                            <div className="grid w-full max-w-[5rem] items-center gap-1.5">
                                {/*<Label htmlFor="picture">Label</Label>*/}
                                <Input
                                    value={data.label}
                                    placeholder="Label"
                                    onChange={(e) => handleItemChange(e.target.value, "label", navItemData.id)}
                                    onBlur={() => raiseItemChange(data["label"], "label", navItemData.id)}
                                />
                            </div>
                            <div className="grid w-full max-w-sm items-center gap-1.5">
                                {/*<Label htmlFor="picture">Path</Label>*/}
                                <Input
                                    value={data.href}
                                    placeholder="Path"
                                    onChange={(e) => handleItemChange(e.target.value, "href", navItemData.id)}
                                    onBlur={() => raiseItemChange(data["href"], "href", navItemData.id)}
                                />
                            </div>
                            <div className="grid w-full max-w-[10rem] items-center gap-1.5">
                                {/*<Label htmlFor="picture">Tooltip</Label>*/}
                                <Input
                                    value={data.tooltip}
                                    placeholder="Tooltip"
                                    onChange={(e) => handleItemChange(e.target.value, "tooltip", navItemData.id)}
                                    onBlur={() => raiseItemChange(data["tooltip"], "tooltip", navItemData.id)}
                                />
                            </div>
                        </div>
                    ) : (
                        <span
                            className={
                                "mx-0.5 flex h-7 w-full items-center justify-center gap-1 rounded-md bg-slate-500 bg-opacity-10 px-1 py-4 text-sm font-semibold"
                            }>
                            Spacer
                        </span>
                    )}
                </div>
            </div>
        )
    }

    const handleItemChange = (value: string, field: string, id: number) => {
        setNavItemData((prev) => {
            console.log("prev[id][field]", prev[id][field])
            console.log("value", value)

            const newNavItems = { ...prev }
            newNavItems[id][field] = value

            return newNavItems
        })
    }

    return (
        <>
            <a href={Page.DEV_TOOLS}>
                <Button variant="default" className="ml-80 rounded-full" onClick={() => handleNav(Page.DEV_TOOLS)}>
                    <ArrowLeft className="ficon-md" />
                </Button>
            </a>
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
                {Object.keys(navItemData).length > 0 && (
                    <div className="mt-20 space-y-2">
                        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                            <SortableContext items={navItems} strategy={verticalListSortingStrategy}>
                                {navItems.map((navItem, i) => (
                                    <SortableItem
                                        key={"SortableItem" + navItem.id}
                                        navItemData={navItemData[navItem.id]}
                                        raiseItemChange={handleItemChange}
                                    />
                                ))}
                            </SortableContext>
                        </DndContext>
                    </div>
                )}
            </Container>
        </>
    )
}

export default NavbarConfig

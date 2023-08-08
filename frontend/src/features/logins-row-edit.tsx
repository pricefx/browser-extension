import { useEffect, useState } from "react"
import { Check } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import Table from "@/features/table"
import type { LoginData } from "@/types/types"

const defaultColour = "#ffffff"
const LoginsRowEdit = ({ compactRows, raiseRowData, data, setIndividualPath, ...props }) => {
    const [editRowData, setEditRowData] = useState<LoginData>(data)
    const [dataValid, setDataValid] = useState(false)

    useEffect(() => {
        const valid =
            editRowData.url !== "" &&
            editRowData.url !== "https://" &&
            editRowData.partition !== "" &&
            editRowData.username !== "" &&
            editRowData.password !== ""

        setDataValid(valid)
    }, [editRowData])
    const handleNewLoginChange = (e) => {
        setEditRowData({ ...editRowData, [e.target.name]: e.target.value })
    }

    const handleSave = () => {}
    return (
        <tr className={""} {...props}>
            <Table.TD noPadding={compactRows} className={"p-1 text-base"}>
                {/*{!item.hasChanges && <span className="flex h-2 w-2 rounded-full bg-amber-500"/>}*/}
            </Table.TD>
            <Table.TD noPadding={compactRows}>
                <Input
                    className={"border-slate-500 font-semibold"}
                    type={"text"}
                    placeholder={"URL"}
                    name={"url"}
                    value={editRowData.url}
                    onChange={handleNewLoginChange}
                />
            </Table.TD>
            <Table.TD noPadding={compactRows}>
                <Input
                    className={"border-slate-500 font-semibold"}
                    type={"text"}
                    placeholder={"Partition"}
                    name={"partition"}
                    value={editRowData.partition}
                    onChange={handleNewLoginChange}
                />
            </Table.TD>
            <Table.TD noPadding={compactRows}>
                <Input
                    className={"border-slate-500 font-semibold"}
                    type={"text"}
                    placeholder={"Username"}
                    name={"username"}
                    value={editRowData.username}
                    onChange={handleNewLoginChange}
                />
            </Table.TD>
            <Table.TD noPadding={compactRows}>
                <Input
                    className={"w-36 border-slate-500 font-semibold"}
                    type={"password"}
                    placeholder={"Password"}
                    name={"password"}
                    value={editRowData.password}
                    onChange={handleNewLoginChange}
                />
            </Table.TD>
            <Table.TD noPadding={compactRows}>
                <div className="relative -mx-2 flex items-center justify-center">
                    <Input
                        className={"w-20 cursor-pointer border-slate-500 font-semibold"}
                        type={"color"}
                        name={"colour"}
                        value={editRowData.colour}
                        onChange={handleNewLoginChange}
                    />
                    <div className="pointer-events-none absolute text-sm text-white">
                        {editRowData.colour ?? defaultColour}
                    </div>
                </div>
            </Table.TD>
            {setIndividualPath && (
                <Table.TD noPadding={compactRows}>
                    <Input
                        className={"border-slate-500 font-semibold"}
                        type={"text"}
                        placeholder={"Login Path"}
                        name={"unityUri"}
                        value={editRowData.unityUri}
                        onChange={handleNewLoginChange}
                    />
                </Table.TD>
            )}
            <Table.TD noPadding={compactRows}>
                <Button
                    variant={"secondary"}
                    className={"ml-2 p-2.5"}
                    onClick={() => raiseRowData(editRowData, data)}
                    disabled={!dataValid}>
                    <Check className="h-5 w-5" />
                </Button>
            </Table.TD>
        </tr>
    )
}

export default LoginsRowEdit

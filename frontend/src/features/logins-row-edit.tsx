import { useEffect, useState } from "react"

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
            <Table.TD noPadding={compactRows} className={"pbx-p-1 pbx-text-base"}>
                {/*{!item.hasChanges && <span className="pbx-flex pbx-h-2 pbx-w-2 pbx-rounded-full pbx-bg-amber-500"/>}*/}
            </Table.TD>
            <Table.TD noPadding={compactRows}>
                <Input
                    className={"pbx-border-slate-500 pbx-font-semibold"}
                    type={"text"}
                    placeholder={"URL"}
                    name={"url"}
                    value={editRowData.url}
                    onChange={handleNewLoginChange}
                />
            </Table.TD>
            <Table.TD noPadding={compactRows}>
                <Input
                    className={"pbx-border-slate-500 pbx-font-semibold"}
                    type={"text"}
                    placeholder={"Partition"}
                    name={"partition"}
                    value={editRowData.partition}
                    onChange={handleNewLoginChange}
                />
            </Table.TD>
            <Table.TD noPadding={compactRows}>
                <Input
                    className={"pbx-border-slate-500 pbx-font-semibold"}
                    type={"text"}
                    placeholder={"Username"}
                    name={"username"}
                    value={editRowData.username}
                    onChange={handleNewLoginChange}
                />
            </Table.TD>
            <Table.TD noPadding={compactRows}>
                <Input
                    className={"pbx-w-36 pbx-border-slate-500 pbx-font-semibold"}
                    type={"password"}
                    placeholder={"Password"}
                    name={"password"}
                    value={editRowData.password}
                    onChange={handleNewLoginChange}
                />
            </Table.TD>
            <Table.TD noPadding={compactRows}>
                <div className="pbx-relative pbx--mx-2 pbx-flex pbx-items-center pbx-justify-center">
                    <Input
                        className={"pbx-w-20 pbx-cursor-pointer pbx-border-slate-500 pbx-font-semibold"}
                        type={"color"}
                        name={"colour"}
                        value={editRowData.colour}
                        onChange={handleNewLoginChange}
                    />
                    <div className="pbx-pointer-events-none pbx-absolute pbx-text-sm pbx-text-white">
                        {editRowData.colour ?? defaultColour}
                    </div>
                </div>
            </Table.TD>
            {setIndividualPath && (
                <Table.TD noPadding={compactRows}>
                    <Input
                        className={"pbx-border-slate-500 pbx-font-semibold"}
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
                    variant={"default"}
                    className={"pbx-ml-2 pbx-p-2.5 pbx-px-4"}
                    onClick={() => raiseRowData(editRowData, data)}
                    disabled={!dataValid}>
                    Save
                </Button>
            </Table.TD>
        </tr>
    )
}

export default LoginsRowEdit

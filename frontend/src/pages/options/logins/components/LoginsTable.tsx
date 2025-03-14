import React, { useEffect, useState } from "react"
import { clsx } from "clsx"
import { AlertTriangle, Archive, Check, ClipboardPaste, Plus, Star, Trash2, X, XCircle } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { LoginsRowAction } from "@/features/logins-row-action"
import LoginsRowEdit from "@/features/logins-row-edit"
import Spinner from "@/features/spinner"
import Table from "@/features/table"
import { BackgroundMessage } from "@/lib/constants"
import {
    checkDuplicateLogin,
    getRandomHexColor,
    isEmptyObject,
    isLoginEqual,
    loginToClipboard,
    passwordInsecure
} from "@/lib/utils"
import { Container } from "@/pages/options"
import { StorageKey } from "@/storage/keys"
import type { LoginData } from "@/types/types"

const cardClasses =
    "pbx-bg-gradient-to-r dark:pbx-from-gray-800 pbx-from-gray-200 dark:pbx-to-slate-900 pbx-to-slate-100"
const headers: {
    value: string
    label: string
    align?: "left" | "right" | "center"
}[] = [
    { value: "url", label: "url" },
    { value: "partition", label: "partition" },
    { value: "username", label: "username" },
    { value: "password", label: "password", align: "left" },
    { value: "colour", label: "colour", align: "left" }
]

const getEmptyLogin = (): LoginData => {
    return {
        url: "",
        partition: "",
        username: "",
        password: "",
        colour: getRandomHexColor(),
        classicUri: "",
        unityUri: "",
        isFavourite: false,
        isArchived: false
    }
}
const LoginsTable = ({
    data,
    setData,
    activeData,
    storageData,
    toast,
    setConfirmDelete,
    secureStorage,
    sessionStorage,
    isVaultInitialised,
    init,
    globalLoginPath,
    isStorageLoaded,
    navigateToBackup,
    setDeleteCandidate,
    selectedRowCount,
    setConfirmDeleteSingle,
    setPasteLoginOpen,
    setCreateUserDialogOpen,
    setUpdatePasswordDialogOpen,
    setSelectedRowData
}) => {
    const [filteredData, setFilteredData] = useState<LoginData[]>([])
    const [filterText, setFilterText] = useState("")
    const [newLoginData, setNewLoginData] = useState<LoginData>(getEmptyLogin())
    const [newLogin, setNewLogin] = useState(false)
    const [masterPasswordValue, setMasterPasswordValue] = useState("")
    const [masterPasswordConfirmValue, setMasterPasswordConfirmValue] = useState("")

    useEffect(() => {
        let filtered = data.filter((login) => !login.isArchived)
        if (filterText !== "") {
            const f = filterText.toLowerCase()
            filtered = data
                .filter((login) => {
                    return (
                        login.url.toLowerCase().includes(f) ||
                        login.partition.toLowerCase().includes(f) ||
                        login.username.toLowerCase().includes(f)
                    )
                })
                .filter((login) => !login.isArchived)
        }
        setFilteredData(filtered)
    }, [filterText, data, storageData])

    const clearSelected = () => {
        const modifiedData = data.map((login) => {
            return { ...login, isSelected: false }
        })
        setData(modifiedData)
    }
    const saveNewLogin = () => {
        const newData = [...data, newLoginData]
        validateChange(newData, newLoginData, () => {
            setData(newData)
            setNewLogin(false)
            setNewLoginData(getEmptyLogin())
        })
    }

    const validateChange = (changedLogins, changedLogin, onSuccess) => {
        const duplicateLogin = checkDuplicateLogin(changedLogins)
        if (!isEmptyObject(duplicateLogin)) {
            toast({
                variant: "destructive",
                description: (
                    <>
                        <div className={"pbx-flex pbx-gap-2"}>
                            <XCircle className={"icon-md !pbx-text-red-500"} />
                            Duplicate Login Detected!
                        </div>
                        <div className={"pbx-mt-2"}>
                            <p>URL: {duplicateLogin.duplicate.url}</p>
                            <p>Partition: {duplicateLogin.duplicate.partition}</p>
                            <p>Username: {duplicateLogin.duplicate.username}</p>
                        </div>
                    </>
                )
            })
        } else {
            onSuccess()
        }
    }

    const handleSaveRowEditData = (newData: LoginData, initialData: LoginData) => {
        const changedData = data.map((l) => {
            if (isLoginEqual(l, initialData)) {
                return {
                    ...newData,
                    isEditing: false
                }
            } else {
                return l
            }
        })
        validateChange(changedData, newData, () => {
            setData(changedData)
        })
    }

    const archiveSelected = () => {
        const modifiedData = data.map((login) => {
            if (login.isSelected) {
                return { ...login, isArchived: true }
            } else {
                return login
            }
        })
        setData(modifiedData)
    }

    const handleNewLoginChange = (e) => {
        setNewLoginData({ ...newLoginData, [e.target.name]: e.target.value })
    }

    const handleCreateMasterPassword = async (e) => {
        e.preventDefault()
        await sessionStorage.set(StorageKey.MasterPassword, masterPasswordValue)
        await secureStorage.setPassword(masterPasswordValue)
        init()
    }

    const isPasswordValid = () => {
        return masterPasswordValue !== "" && masterPasswordConfirmValue === masterPasswordValue
    }

    const getStickySpacing = (isEdit: boolean) => {
        if (isEdit) {
            return "pbx-top-[6.5rem]"
        } else {
            return "pbx-top-[3.5rem]"
        }
    }
    const rowSelectAction = (login: LoginData) => {
        const newData = data.map((l) => {
            if (isLoginEqual(l, login)) {
                return { ...l, isSelected: !l.isSelected }
            } else {
                return l
            }
        })
        setData(newData)
    }

    const rowArchiveAction = (login: LoginData) => {
        setData((prevData) => {
            return prevData.map((l) => {
                if (isLoginEqual(l, login)) {
                    return {
                        ...l,
                        isArchived: !l.isArchived
                    }
                } else {
                    return l
                }
            })
        })
    }

    const rowEditAction = (login: LoginData) => {
        // find login in data and set property isEditing to true
        const newData = data.map((l) => {
            if (isLoginEqual(l, login)) {
                return { ...l, isEditing: true }
            } else {
                return l
            }
        })
        setData(newData)
    }

    const rowDuplicateAction = (login: LoginData) => {
        // find login in data and set property isEditing to true
        const rowIndex = data.findIndex((l) => isLoginEqual(l, login))

        if (rowIndex !== -1) {
            let newData = [...data]
            let copy = { ...login, isEditing: true, isFavourite: false, password: "" }
            newData.splice(rowIndex + 1, 0, copy)
            setData(newData)
        }
    }

    const rowLoginAction = async (login: LoginData) => {
        await chrome.runtime.sendMessage({ message: BackgroundMessage.LAUNCH_NEW_WINDOW, data: login })
        window.close()
    }

    const rowPasswordToClipboardAction = (login: LoginData) => {
        navigator.clipboard.writeText(login.password)
        toast({
            variant: "success",
            description: (
                <>
                    <div className={"pbx-flex pbx-gap-2"}>
                        <Check className={"icon-md !pbx-text-green-500"} />
                        Password Copied to Clipboard!
                    </div>
                </>
            )
        })
    }

    const rowLoginToClipboardAction = (login: LoginData) => {
        loginToClipboard(login)
    }

    const rowFavouriteAction = (login: LoginData) => {
        setData((prevData) => {
            return prevData.map((l) => {
                if (isLoginEqual(l, login)) {
                    return {
                        ...l,
                        isFavourite: !l.isFavourite
                    }
                } else {
                    return l
                }
            })
        })
    }

    const rowDeleteAction = (login: LoginData) => {
        setDeleteCandidate(login)
        setConfirmDeleteSingle(true)
    }
    const createAdminAction = async (login: LoginData) => {
        setSelectedRowData(login)
        setCreateUserDialogOpen(true)
    }
    const updatePasswordAction = async (login: LoginData) => {
        setSelectedRowData(login)
        setUpdatePasswordDialogOpen(true)
    }

    const compactRows = true

    return (
        <Container>
            <div className={clsx(cardClasses, "pbx-sticky pbx-top-0")}>
                <div className="pbx-flex pbx-py-2">
                    <div className="pbx-flex pbx-items-center pbx-justify-end">
                        <Input
                            autoFocus
                            className={"pbx-w-64 pbx-border-slate-500 pbx-bg-transparent pbx-font-semibold"}
                            type={"text"}
                            placeholder={activeData.length ? `Filter ${activeData.length ?? ""} logins..` : ""}
                            disabled={activeData.length === 0}
                            value={filterText}
                            onChange={(e) => setFilterText(e.target.value)}
                        />
                        {filterText && (
                            <Button
                                variant={"ghost"}
                                className={"pbx-absolute pbx-mr-1 pbx-px-3"}
                                size={"sm"}
                                onClick={() => setFilterText("")}>
                                <X className="icon-md pbx-text-slate-400" />
                            </Button>
                        )}
                    </div>
                    {selectedRowCount > 0 && (
                        <>
                            <Button variant={"ghost"} className={"pbx-ml-auto"} onClick={clearSelected}>
                                Clear Selection
                            </Button>
                            <Button variant={"ghost"} className={"pbx-ml-4"} onClick={archiveSelected}>
                                <Archive className="icon-md pbx-mr-2" />
                                Archive {selectedRowCount}
                            </Button>
                            <Button
                                variant={"destructive"}
                                className={"pbx-ml-4"}
                                onClick={() => setConfirmDelete(true)}>
                                <Trash2 className="icon-md pbx-mr-2" />
                                Delete {selectedRowCount}
                            </Button>
                        </>
                    )}
                    <Button variant={"secondary"} className={"pbx-ml-auto"} onClick={() => setPasteLoginOpen(true)}>
                        <ClipboardPaste className="icon-md pbx-mr-2" />
                        Paste login
                    </Button>
                    {!newLogin && (
                        <Button variant={"gradient"} className={"pbx-ml-2"} onClick={() => setNewLogin(true)}>
                            <Plus className="icon-md pbx-mr-2" />
                            New Login
                        </Button>
                    )}
                </div>

                {newLogin && (
                    <div className={clsx(cardClasses, "pbx-flex pbx-sticky pbx-space-x-2 pbx-py-1")}>
                        <Input
                            autoFocus
                            className={"pbx-border-slate-500 pbx-font-semibold"}
                            type={"text"}
                            placeholder={"URL"}
                            name={"url"}
                            value={newLoginData.url}
                            onChange={handleNewLoginChange}
                        />

                        <Input
                            className={"pbx-w-32 pbx-border-slate-500 pbx-font-semibold"}
                            type={"text"}
                            placeholder={"Partition"}
                            name={"partition"}
                            value={newLoginData.partition}
                            onChange={handleNewLoginChange}
                        />

                        <Input
                            className={"pbx-w-44 pbx-border-slate-500 pbx-font-semibold"}
                            type={"text"}
                            placeholder={"Username"}
                            name={"username"}
                            value={newLoginData.username}
                            onChange={handleNewLoginChange}
                        />

                        <Input
                            className={"pbx-w-32 pbx-border-slate-500 pbx-font-semibold"}
                            type={"password"}
                            placeholder={"Password"}
                            name={"password"}
                            value={newLoginData.password}
                            onChange={handleNewLoginChange}
                        />
                        <div className={"pbx-w-72"}>
                            <div className="pbx-relative pbx-w-32">
                                <Input
                                    className={
                                        "pbx-w-full pbx-cursor-pointer pbx-border-slate-500 pbx-bg-background pbx-p-0 pbx-font-semibold"
                                    }
                                    type={"color"}
                                    name={"colour"}
                                    value={newLoginData.colour}
                                    onChange={handleNewLoginChange}
                                />
                                <span className="pbx-pointer-events-none pbx-absolute pbx-bottom-1/4 pbx-left-1/4 pbx-text-base pbx-text-white">
                                    {newLoginData.colour}
                                </span>
                            </div>
                        </div>
                        <Button variant={"outline"} onClick={() => setNewLogin(false)}>
                            <X className="icon-md" />
                        </Button>
                        <Button variant={"gradient"} onClick={() => saveNewLogin()}>
                            <Check className="icon-md" />
                        </Button>
                    </div>
                )}
                {!isVaultInitialised && (
                    <div className={"pbx-py-1"}>
                        <Alert variant={"warning"}>
                            <AlertTriangle className="icon-md" />
                            <div>
                                <AlertTitle>No Vault password!</AlertTitle>
                                <AlertDescription>
                                    <p>Create a password to encrypt your login credentials.</p>
                                    <p>You will need this password to unlock the vault between browser sessions.</p>
                                </AlertDescription>
                            </div>
                            <div className={"pbx-flex"}>
                                <form onSubmit={handleCreateMasterPassword}>
                                    <div className={"pbx-flex pbx-justify-end"}>
                                        <Input
                                            autoFocus
                                            className={
                                                "pbx-mr-4 pbx-mt-4 pbx-w-44 pbx-border-slate-500 pbx-font-semibold pbx-text-black dark:pbx-text-white"
                                            }
                                            type={"password"}
                                            placeholder={"Password"}
                                            name={"master-password"}
                                            value={masterPasswordValue}
                                            onChange={(e) => setMasterPasswordValue(e.target.value)}
                                        />
                                        <Input
                                            className={
                                                "pbx-mr-4 pbx-mt-4 pbx-w-44 pbx-border-slate-500 pbx-font-semibold pbx-text-black dark:pbx-text-white"
                                            }
                                            type={"password"}
                                            placeholder={"Confirm"}
                                            name={"master-password"}
                                            value={masterPasswordConfirmValue}
                                            onChange={(e) => setMasterPasswordConfirmValue(e.target.value)}
                                        />
                                        <Button
                                            type={"submit"}
                                            variant={isPasswordValid() ? "gradient" : "default2"}
                                            disabled={!isPasswordValid()}
                                            className={"pbx-mt-4 pbx-w-32 pbx-font-semibold"}>
                                            Save
                                        </Button>
                                    </div>
                                </form>
                            </div>
                        </Alert>
                    </div>
                )}
            </div>
            <Table>
                <thead
                    className={clsx("pbx-sticky pbx-bg-slate-300 dark:pbx-bg-slate-500", getStickySpacing(newLogin))}>
                    <tr>
                        <Table.TH></Table.TH>
                        {headers.map((header) => (
                            <Table.TH key={"thead-" + header.label} alignText={header.align} className={"pbx-text-md"}>
                                {header.label}
                            </Table.TH>
                        ))}
                        {globalLoginPath.setIndividual && <Table.TH>Login Path</Table.TH>}
                        <Table.TH></Table.TH>
                    </tr>
                </thead>
                <Table.TBody>
                    {!isStorageLoaded && (
                        <tr>
                            <Table.TD colSpan={7} rowSpan={1} className="pbx-p-8 pbx-text-center pbx-text-foreground ">
                                <div className={"pbx-flex pbx-justify-center"}>
                                    <span className="pbx-flex pbx-items-center pbx-gap-2 pbx-text-base pbx-font-bold">
                                        <Spinner />
                                        Loading...
                                    </span>
                                </div>
                            </Table.TD>
                        </tr>
                    )}
                    {isStorageLoaded && filteredData.length === 0 && (
                        <tr>
                            <Table.TD colSpan={7} rowSpan={1} className="pbx-p-8 pbx-text-center pbx-text-foreground">
                                <p>No Logins Found.</p>
                                {!isVaultInitialised && (
                                    <>
                                        <p> Add Logins to get started 👆</p>
                                        <p>👇 Or restore from a backup</p>
                                        <p className={"pbx-mt-4"}>
                                            <Button variant={"secondary"} onClick={navigateToBackup}>
                                                Restore
                                            </Button>
                                        </p>
                                    </>
                                )}
                            </Table.TD>
                        </tr>
                    )}
                    {filteredData?.map((item, i) => {
                        const weakPassword = passwordInsecure(item.password)
                        return item.isEditing ? (
                            <LoginsRowEdit
                                raiseRowData={handleSaveRowEditData}
                                key={i}
                                compactRows={compactRows}
                                data={item}
                                setIndividualPath={globalLoginPath.setIndividual}
                            />
                        ) : (
                            <tr
                                key={i}
                                className={clsx(
                                    "pbx-cursor-pointer hover:pbx-bg-slate-50 hover:dark:pbx-bg-slate-950 pbx-items-center",
                                    {
                                        "pbx-bg-slate-400 dark:pbx-bg-slate-600": item.isSelected,
                                        "!pbx-bg-red-700 !pbx-bg-opacity-50": weakPassword
                                    }
                                )}
                                onClick={() => rowSelectAction(item)}>
                                <Table.TD
                                    noPadding={compactRows}
                                    alignText={"center"}
                                    className={"pbx-flex pbx-justify-center pbx-p-1 pbx-text-base"}>
                                    {item.isSelected ? (
                                        <Check className={"icon-md pbx-text-foreground"} />
                                    ) : weakPassword ? (
                                        <TooltipProvider delayDuration={0}>
                                            <Tooltip>
                                                <TooltipTrigger asChild>
                                                    <AlertTriangle
                                                        className={"icon-md pbx-text-red-500"}
                                                        onClick={(e) => {
                                                            e.stopPropagation()
                                                            updatePasswordAction(item)
                                                        }}
                                                    />
                                                </TooltipTrigger>
                                                <TooltipContent>
                                                    <p>Weak Password! Click to Fix</p>
                                                </TooltipContent>
                                            </Tooltip>
                                        </TooltipProvider>
                                    ) : (
                                        item.isFavourite && <Star className={"icon-md pbx-text-amber-500"} />
                                    )}
                                </Table.TD>
                                <Table.TD noPadding={compactRows} className={"pbx-text-base"}>
                                    {item.url}
                                </Table.TD>
                                <Table.TD noPadding={compactRows} className={"pbx-text-base"}>
                                    {item.partition}
                                </Table.TD>
                                <Table.TD noPadding={compactRows} className={"pbx-text-base"}>
                                    {item.username}
                                </Table.TD>
                                <Table.TD noPadding={compactRows} className={"pbx-py-1.5 pbx-pr-6 pbx-text-base"}>
                                    <div
                                        className={
                                            "pbx-inline-block pbx-h-4 pbx-w-full pbx-bg-slate-300 dark:pbx-bg-slate-700"
                                        }></div>
                                </Table.TD>
                                <Table.TD noPadding={compactRows} alignText={"center"}>
                                    <div
                                        className={"pbx-rounded-md pbx-text-white"}
                                        style={{
                                            backgroundColor: item.colour
                                        }}>
                                        {item.colour}
                                    </div>
                                </Table.TD>
                                {globalLoginPath.setIndividual && (
                                    <Table.TD noPadding={compactRows} className={"pbx-px-2 pbx-text-base"}>
                                        {item.unityUri}
                                    </Table.TD>
                                )}
                                <Table.TD noPadding={compactRows} className={"pbx-flex pbx-justify-end"}>
                                    <LoginsRowAction
                                        item={item}
                                        doLoginAction={rowLoginAction}
                                        passwordToClipboardAction={rowPasswordToClipboardAction}
                                        loginToClipboardAction={rowLoginToClipboardAction}
                                        editAction={rowEditAction}
                                        duplicateAction={rowDuplicateAction}
                                        archiveAction={rowArchiveAction}
                                        deleteAction={rowDeleteAction}
                                        favouriteAction={rowFavouriteAction}
                                        updatePasswordAction={updatePasswordAction}
                                        createAdminAction={createAdminAction}
                                    />
                                </Table.TD>
                            </tr>
                        )
                    })}
                </Table.TBody>
            </Table>
        </Container>
    )
}

export default LoginsTable

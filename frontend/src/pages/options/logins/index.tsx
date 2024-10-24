import { Storage } from "@plasmohq/storage"
import { useStorage } from "@plasmohq/storage/dist/hook"
import { SecureStorage } from "@plasmohq/storage/secure"
import { useEffect, useState } from "react"
import * as yaml from "js-yaml"
import { CheckCircle, ClipboardCopy } from "lucide-react"

import { useToast } from "@/components/ui/use-toast"
import ConfirmDialogControlled from "@/features/ConfirmDialog"
import PasswordUpdateDialog from "@/features/PasswordUpdateDialog"
import PasteUserDialog from "@/features/PasteUserDialog"
import UserCreationDialog from "@/features/UserCreationDialog"
import { type CreateAdminResult, type UpdatePasswordResult, usePricefxAutomation } from "@/hooks/usePricefxAutomation"
import { UNITY_LOGIN_PATH } from "@/lib/defaults"
import { decryptLogins, encryptAndSave, getEncryptedLogins } from "@/lib/storage"
import { isLoginEqual } from "@/lib/utils"
import ArchiveTable from "@/pages/options/logins/components/ArchiveTable"
import LoginPath from "@/pages/options/logins/components/LoginPath"
import LoginsTable from "@/pages/options/logins/components/LoginsTable"
import Onboarding from "@/pages/options/logins/components/Onboarding"
import { StorageKey } from "@/storage/keys"
import type { Login, LoginData } from "@/types/types"

type Props = {
    sessionStorage: Storage
    navigateToBackup: () => void
    syncStorage: Storage
}

const secureStorage = new SecureStorage()

const Logins = ({ sessionStorage, navigateToBackup, syncStorage }: Props) => {
    const [storageData, setStorageData] = useState<LoginData[]>([])
    const [isStorageLoaded, setIsStorageLoaded] = useState(false)
    const [data, setData] = useState<LoginData[]>([])
    const [archivedData, setArchivedData] = useState<LoginData[]>([])
    const [confirmDelete, setConfirmDelete] = useState(false)
    const [confirmDeleteSingle, setConfirmDeleteSingle] = useState(false)
    const [deleteCandidate, setDeleteCandidate] = useState<LoginData | null>(null)
    const [isVaultInitialised, setIsVaultInitialised] = useState(false)
    const [activeData, setActiveData] = useState<LoginData[]>([])
    const [pasteLoginOpen, setPasteLoginOpen] = useState(false)
    const [createUserDialogOpen, setCreateUserDialogOpen] = useState(false)
    const [passwordUpdateDialogOpen, setPasswordUpdateDialogOpen] = useState(false)
    const [selectedRowData, setSelectedRowData] = useState<LoginData>({} as LoginData)
    const { toast } = useToast()

    const [globalLoginPath, setGlobalLoginPath] = useStorage(
        {
            key: StorageKey.LoginPathSettings,
            instance: syncStorage
        },
        {
            setIndividual: false,
            unity: UNITY_LOGIN_PATH
        }
    )

    useEffect(() => {
        void init()
    }, [])

    const encryptSave = async () => {
        const password = await sessionStorage.get(StorageKey.MasterPassword)

        if (password) {
            await encryptAndSave(password, secureStorage, data, () => {
                toast({
                    variant: "success",
                    description: (
                        <div className={"pbx-flex pbx-gap-2"}>
                            <CheckCircle className={"icon-md !pbx-text-green-500"} />
                            Vault Updated
                        </div>
                    )
                })
                init()
            })
        }
    }

    useEffect(() => {
        let unsavedChanges = storageData.length !== data.length
        for (let storedLogin of storageData) {
            let found = data.find((login) => isLoginEqual(storedLogin, login))
            if (!found) {
                unsavedChanges = true
            }
        }
        if (data.some((login) => login.isEditing)) {
            unsavedChanges = false
        }

        if (isStorageLoaded && data.length > 0 && unsavedChanges) {
            void encryptSave()
        }

        setActiveData(data.filter((login) => !login.isArchived))
    }, [data])

    const init = async () => {
        const password = await sessionStorage.get<string>(StorageKey.MasterPassword)

        if (password) {
            setIsVaultInitialised(true)
            await secureStorage.setPassword(password)
            try {
                let storedData = await decryptLogins(password, secureStorage)
                setStorageData(storedData)
                setData(storedData)
                setArchivedData(storedData.filter((login) => login.isArchived))
            } catch (e) {}
        } else {
            // no password, redirect to login
            try {
                const _hasLogins = await getEncryptedLogins()
                window.location.href = window.location.origin + "/popup.html?redirect=options.html"
            } catch (e) {
                // do no redirect if no logins
            }
        }
        setIsStorageLoaded(true)
    }

    const restoreLogin = (login: LoginData) => {
        const modifiedData = data.map((l) => {
            if (isLoginEqual(l, login)) {
                return { ...l, isArchived: false }
            } else {
                return l
            }
        })
        setData(modifiedData)
    }
    const deleteSingle = () => {
        setData(data.filter((l) => !isLoginEqual(l, deleteCandidate)))
        setDeleteCandidate(null)
    }

    const deleteSelected = () => {
        setData(data.filter((login) => !login.isSelected))
    }

    const { updateSelfPassword, createAdmin } = usePricefxAutomation()
    const handlePasswordUpdate = async ({ newPassword }) => {
        let updatePasswordResult: UpdatePasswordResult
        try {
            updatePasswordResult = await updateSelfPassword(selectedRowData, newPassword)
        } catch (e) {
            // ensuring an error in updatePasswordResult doesn't prevent closure of dialog
        }

        setPasswordUpdateDialogOpen(false)
        if (!updatePasswordResult?.success === true) {
            toast({
                variant: "destructive",
                duration: 10 * 1000, // 10 seconds
                description: updatePasswordResult?.message
            })
            return
        }

        const modifiedData = data.map((l) => {
            if (isLoginEqual(l, selectedRowData)) {
                return { ...l, password: newPassword }
            } else {
                return l
            }
        })
        setData(modifiedData)

        toast({
            variant: "success",
            duration: 10 * 1000, // 10 seconds
            description: (
                <div className={"pbx-flex pbx-flex-row pbx-justify-between pbx-gap-2"}>
                    <div className="pbx-flex pbx-items-center pbx-gap-2">
                        <CheckCircle className={"icon-md !pbx-text-green-500"} />
                        Password Updated in Partition & Saved to Vault
                    </div>
                </div>
            )
        })
    }
    const handleCreateUser = async ({ newUserEmail, newUserName, password, force }) => {
        let createAdminResult: CreateAdminResult
        try {
            createAdminResult = await createAdmin(newUserEmail, newUserName, selectedRowData, password, force)
        } catch (e) {
            // ensuring an error in createAdminResult doesn't prevent closure of dialog
        }

        setCreateUserDialogOpen(false)
        if (!createAdminResult?.success === true) {
            toast({
                variant: "destructive",
                duration: 10 * 1000, // 10 seconds
                description: createAdminResult?.message
            })
            return
        }

        const newLoginString = yaml.dump(createAdminResult.login).trim()
        navigator.clipboard.writeText(newLoginString)

        toast({
            variant: "success",
            duration: 30 * 1000, // 30 seconds
            description: (
                <>
                    <div className={"pbx-flex pbx-flex-row pbx-justify-between pbx-gap-2"}>
                        <div className="pbx-flex pbx-items-center pbx-gap-2">
                            <CheckCircle className={"icon-md !pbx-text-green-500"} />
                            Created & Copied to Clipboard
                        </div>
                        <ClipboardCopy
                            className={
                                "pbx-h-8 pbx-w-8 pbx-cursor-pointer pbx-rounded-md pbx-bg-gray-800 pbx-p-1 !pbx-text-gray-500 pbx-opacity-50 hover:!pbx-text-gray-700"
                            }
                            onClick={() => {
                                navigator.clipboard.writeText(newLoginString)
                            }}
                        />
                    </div>
                    <br />
                    <div className={"pbx-flex pbx-flex-row pbx-gap-2"}>
                        <pre>{newLoginString}</pre>
                    </div>
                </>
            )
        })
    }

    const handleCreateUserFromPaste = async (logins: Login[]) => {
        setData(logins)
    }

    const selectedRowCount = data.filter((login) => login.isSelected).length

    if (!isVaultInitialised) {
        return <Onboarding init={init} sessionStorage={sessionStorage} navigateToBackup={navigateToBackup} />
    }

    return (
        <>
            <PasteUserDialog
                open={pasteLoginOpen}
                setOpen={setPasteLoginOpen}
                confirmAction={handleCreateUserFromPaste}
                logins={data}
            />
            <PasswordUpdateDialog
                open={passwordUpdateDialogOpen}
                setOpen={setPasswordUpdateDialogOpen}
                confirmAction={handlePasswordUpdate}
            />
            <UserCreationDialog
                open={createUserDialogOpen}
                setOpen={setCreateUserDialogOpen}
                confirmAction={handleCreateUser}
            />
            <ConfirmDialogControlled
                title={"Are you sure?"}
                description={"Are you sure you would like to permanently this login?"}
                onConfirmation={deleteSingle}
                open={confirmDeleteSingle}
                onOpenChange={setConfirmDeleteSingle}
            />
            <ConfirmDialogControlled
                title={"Are you sure?"}
                description={`Are you sure you would like to permanently delete ${selectedRowCount} logins?`}
                onConfirmation={deleteSelected}
                open={confirmDelete}
                onOpenChange={setConfirmDelete}
            />

            <LoginPath globalLoginPath={globalLoginPath} setGlobalLoginPath={setGlobalLoginPath} />
            <LoginsTable
                data={data}
                setData={setData}
                activeData={activeData}
                storageData={storageData}
                toast={toast}
                setConfirmDelete={setConfirmDelete}
                secureStorage={secureStorage}
                sessionStorage={sessionStorage}
                init={init}
                isVaultInitialised={isVaultInitialised}
                globalLoginPath={globalLoginPath}
                isStorageLoaded={isStorageLoaded}
                navigateToBackup={navigateToBackup}
                setDeleteCandidate={setDeleteCandidate}
                selectedRowCount={selectedRowCount}
                setConfirmDeleteSingle={setConfirmDeleteSingle}
                setPasteLoginOpen={setPasteLoginOpen}
                setCreateUserDialogOpen={setCreateUserDialogOpen}
                setUpdatePasswordDialogOpen={setPasswordUpdateDialogOpen}
                setSelectedRowData={setSelectedRowData}
            />
            <ArchiveTable archivedData={archivedData} restoreLogin={restoreLogin} />
            <div className={"pbx-h-16"}></div>
        </>
    )
}

export default Logins

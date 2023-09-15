import { Storage } from "@plasmohq/storage"
import { useStorage } from "@plasmohq/storage/dist/hook"
import { SecureStorage } from "@plasmohq/storage/secure"
import { useEffect, useState } from "react"
import { CheckCircle } from "lucide-react"

import ConfirmDialogControlled from "@/features/ConfirmDialog"
import UserCreationDialog from "@/features/UserCreationDialog"
import { usePricefxAutomation } from "@/hooks/usePricefxAutomation"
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
    toast: any
    navigateToBackup: () => void
    syncStorage: Storage
}

const secureStorage = new SecureStorage()

const Logins = ({ sessionStorage, toast, navigateToBackup, syncStorage }: Props) => {
    const [storageData, setStorageData] = useState<LoginData[]>([])
    const [isStorageLoaded, setIsStorageLoaded] = useState(false)
    const [data, setData] = useState<LoginData[]>([])
    const [archivedData, setArchivedData] = useState<LoginData[]>([])
    const [confirmDelete, setConfirmDelete] = useState(false)
    const [confirmDeleteSingle, setConfirmDeleteSingle] = useState(false)
    const [deleteCandidate, setDeleteCandidate] = useState<LoginData | null>(null)
    const [isVaultInitialised, setIsVaultInitialised] = useState(false)
    const [activeData, setActiveData] = useState<LoginData[]>([])
    const [createUserDialogOpen, setCreateUserDialogOpen] = useState(false)
    const [selectedRowData, setSelectedRowData] = useState<LoginData>({} as LoginData)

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
                    description: (
                        <div className={"flex gap-2"}>
                            <CheckCircle className={"h-5 w-5 !text-green-500"} />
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

    const { createAdmin } = usePricefxAutomation()
    const handleCreateUser = async ({ newUserEmail, newUserName, password }) => {
        await createAdmin(newUserEmail, newUserName, selectedRowData, password)
    }

    const selectedRowCount = data.filter((login) => login.isSelected).length

    if (!isVaultInitialised) {
        return <Onboarding init={init} sessionStorage={sessionStorage} navigateToBackup={navigateToBackup} />
    }

    return (
        <>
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
                setCreateUserDialogOpen={setCreateUserDialogOpen}
                setSelectedRowData={setSelectedRowData}
            />
            <ArchiveTable archivedData={archivedData} restoreLogin={restoreLogin} />
            <div className={"h-16"}></div>
        </>
    )
}

export default Logins

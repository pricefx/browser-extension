import { Storage } from "@plasmohq/storage"
import { SecureStorage } from "@plasmohq/storage/dist/secure"
import { useEffect, useRef, useState } from "react"
import { Check, FileDown, FileInput, Unlock, XCircle } from "lucide-react"

import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import PasswordDialog from "@/features/PasswordDialog"
import { decryptLogins, encryptAndSave, getEncryptedLogins } from "@/lib/storage"
import { formatTodayDate } from "@/lib/utils"
import { Container } from "@/pages/options"
import { StorageKey } from "@/storage/keys"
import type { LoginData } from "@/types/types"

enum BackupType {
    Encrypted = "Encrypted",
    JSON = "JSON"
}

const passwordPromptTextJSON = "Create A Vault password that will be used to secure your logins."
const passwordPromptTextEncrypted = "Enter the password that was used to encrypt this backup."

const secureStorage = new SecureStorage()
const Backup = ({ toast, sessionStorage, navigateToLogins }) => {
    const [selected, setSelected] = useState(BackupType.Encrypted)
    const [encryptedString, setEncryptedString] = useState("")
    const [json, setJson] = useState("")
    const [pw, setPw] = useState("")
    const [acceptFileType, setAcceptFileType] = useState(".txt")
    const [passwordModalOpen, setPasswordModalOpen] = useState(false)

    const fileUpload = useRef<HTMLInputElement>(null)

    useEffect(() => {
        void init()
    }, [])

    useEffect(() => {
        if (selected === BackupType.Encrypted) {
            setAcceptFileType(".txt")
        } else if (selected === BackupType.JSON) {
            setAcceptFileType(".json")
        }
    }, [selected])

    const init = async () => {
        try {
            const logins = (await getEncryptedLogins()) as string
            setEncryptedString(logins)
        } catch (e) {}
    }

    const isSelected = (input) => {
        return selected === input
    }

    const handleUnlock = async (e) => {
        e.preventDefault()
        if (pw) {
            try {
                const decrypted = await decryptLogins(pw, secureStorage)
                setJson(JSON.stringify(decrypted, null, 4))
            } catch (error) {
                toast({
                    variant: "destructive",
                    description: (
                        <div className={"flex gap-2"}>
                            <XCircle className={"h-5 w-5 !text-red-500"} />
                            Incorrect Password
                        </div>
                    )
                })
            }
        }
    }

    function downloadTxtFile(text, filename) {
        // Create a Blob object with the text and specify the MIME type as plain text
        const blob = new Blob([text], { type: "text/plain" })

        // Create a download link element
        const link = document.createElement("a")
        link.download = filename // Set the filename for the downloaded file
        link.href = window.URL.createObjectURL(blob) // Set the Blob object as the link's href

        // Append the link to the document body
        document.body.appendChild(link)

        // Simulate a click on the link to trigger the download
        link.click()

        // Clean up
        document.body.removeChild(link)
        window.URL.revokeObjectURL(link.href)
    }

    function handleFileUpload() {
        if (fileUpload.current?.files && fileUpload.current.files[0]) {
            const reader = new FileReader()
            reader.onload = (event) => {
                let stringData = event.target.result?.toString()
                if (isSelected(BackupType.Encrypted)) {
                    handleRestoreEncrypted(stringData)
                } else if (selected === BackupType.JSON) {
                    try {
                        let data: LoginData[] = JSON.parse(stringData)
                        setJson(JSON.stringify(data, null, 4))
                        handleRestoreFromJson(data, pw)
                    } catch (e) {
                        console.error("JSON.parse()", e)
                        toast({
                            variant: "destructive",
                            description: (
                                <div className={"flex gap-2"}>
                                    <XCircle className={"h-5 w-5 !text-red-500"} />
                                    Error parsing JSON file
                                </div>
                            )
                        })
                    }
                }
            }
            reader.onerror = (error) => console.error(error)
            reader.readAsText(fileUpload.current.files[0])
        }
    }

    const handleRestoreFromJson = async (data?: LoginData[], pw?: string) => {
        if (pw) {
            await encryptAndSave(pw, secureStorage, data)
            toast({
                description: (
                    <div className={"flex gap-2"}>
                        <Check className={"h-5 w-5 !text-green-500"} />
                        Successfully restored logins
                    </div>
                )
            })
            navigateToLogins()
        } else {
            setPasswordModalOpen(true)
        }
    }

    const handleRestoreEncrypted = (stringData: string) => {
        setEncryptedString(stringData)
        setPasswordModalOpen(true)
    }

    const restore = async () => {
        const password = await sessionStorage.get(StorageKey.MasterPassword)
        if (selected === BackupType.JSON) {
            await handleRestoreFromJson(JSON.parse(json), password)
            setPw(password)
        } else {
            try {
                let decrypted = await decryptLogins(password, secureStorage, encryptedString)
                if (decrypted) {
                    await handleRestoreFromJson(decrypted, password)
                    await sessionStorage.set(StorageKey.MasterPassword, password)
                }
                setPasswordModalOpen(false)
            } catch (e) {
                toast({
                    variant: "destructive",
                    description: (
                        <div className={"flex gap-2"}>
                            <XCircle className={"h-5 w-5 !text-red-500"} />
                            Incorrect Password
                        </div>
                    )
                })
            }
        }
    }

    const validJson = () => {
        if (json === "") {
            return false
        }
        try {
            JSON.parse(json)
            return true
        } catch (e) {
            return false
        }
    }

    return (
        <Container>
            <PasswordDialog
                open={passwordModalOpen}
                setOpen={setPasswordModalOpen}
                hasConfirmPassword={selected === BackupType.JSON}
                description={selected === BackupType.JSON ? passwordPromptTextJSON : passwordPromptTextEncrypted}
                confirmAction={restore}
                sessionStorage={sessionStorage}
            />
            <input
                type={"file"}
                className={"hidden"}
                accept={acceptFileType}
                ref={fileUpload}
                onChange={handleFileUpload}
            />
            <div className="flex h-8 justify-center gap-2">
                <Badge
                    className={"cursor-pointer hover:bg-slate-300 hover:dark:bg-slate-700"}
                    onClick={() => setSelected(BackupType.Encrypted)}
                    variant={isSelected(BackupType.Encrypted) ? "outline" : "ghost"}>
                    Encrypted
                </Badge>
                <Badge
                    className={"cursor-pointer hover:bg-slate-300 hover:dark:bg-slate-700"}
                    onClick={() => setSelected(BackupType.JSON)}
                    variant={isSelected(BackupType.JSON) ? "outline" : "ghost"}>
                    Json
                </Badge>
            </div>

            {/*Encrypted String TAB*/}
            {isSelected(BackupType.Encrypted) && (
                <>
                    <div className="mx-auto flex max-w-lg justify-center">
                        <Textarea
                            className={"my-4 max-w-lg break-words border-slate-500"}
                            rows={20}
                            value={encryptedString}
                            readOnly
                        />
                    </div>
                    <div className={"mx-auto mt-4 flex max-w-lg justify-end gap-4"}>
                        <Button variant={"outline"} onClick={() => fileUpload.current?.click()}>
                            <FileInput className={"mr-2 h-5 w-5"} />
                            Upload
                        </Button>
                        <Button
                            variant={"secondary"}
                            onClick={() =>
                                downloadTxtFile(encryptedString, `pricefx_vault_excrypted_${formatTodayDate()}.txt`)
                            }>
                            <FileDown className={"mr-2 h-5 w-5"} />
                            Download Backup
                        </Button>
                    </div>
                </>
            )}

            {/*JSON TAB*/}
            {isSelected(BackupType.JSON) && (
                <div className={"mx-auto mt-4 gap-4"}>
                    {json || !encryptedString ? (
                        <>
                            <div className="mx-auto flex max-w-lg justify-center">
                                <Textarea
                                    className={"my-4 max-w-lg break-words border-slate-500"}
                                    rows={30}
                                    value={json}
                                    onChange={(e) => setJson(e.target.value)}
                                />
                            </div>

                            <div className={"mx-auto mt-4 flex max-w-lg justify-end gap-4"}>
                                <Button
                                    variant={"outline"}
                                    onClick={() => handleRestoreFromJson()}
                                    disabled={!validJson()}>
                                    Restore
                                </Button>
                                <Button variant={"outline"} onClick={() => fileUpload.current?.click()}>
                                    <FileInput className={"mr-2 h-5 w-5"} />
                                    Upload
                                </Button>
                                <Button
                                    variant={"secondary"}
                                    onClick={() =>
                                        downloadTxtFile(json, `pricefx_vault_json_${formatTodayDate()}.json`)
                                    }
                                    disabled={!validJson()}>
                                    <FileDown className={"mr-2 h-5 w-5"} />
                                    Download
                                </Button>
                            </div>
                        </>
                    ) : (
                        <div className={"my-4 space-y-4"}>
                            <p className="mt-8 text-center text-base font-semibold leading-none">
                                {"Enter your password to retrieve or restore your raw json backup"}
                            </p>
                            <p className="text-center text-base leading-none text-red-500">
                                {"Warning: Your partition passwords will be available in plaintext!"}
                            </p>
                            <form onSubmit={handleUnlock} className={"flex justify-center gap-4"}>
                                <Input
                                    autoFocus
                                    placeholder={"Password"}
                                    type={"password"}
                                    className={"w-56 max-w-sm border-slate-500 bg-transparent font-semibold"}
                                    value={pw}
                                    onChange={(e) => setPw(e.target.value)}
                                />
                                <Button variant={"gradient"} type={"submit"}>
                                    <Unlock className={"mr-2 h-4 w-4"} />
                                    Unlock
                                </Button>
                            </form>
                        </div>
                    )}
                </div>
            )}
        </Container>
    )
}

export default Backup

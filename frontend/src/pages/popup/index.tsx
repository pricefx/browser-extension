import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import ThemeToggle from "@/features/theme-toggle"
import { GITGREP_SUFFIX, RELEASE_NOTES_URL } from "@/lib/defaults"
import { decryptLogins, getEncryptedLogins } from "@/lib/storage"
import Home from "@/pages/popup/home"
import Unlock from "@/pages/popup/unlock"
import { StorageKey } from "@/storage/keys"

import "@/style.css"
import { Storage } from "@plasmohq/storage"
import { useStorage } from "@plasmohq/storage/dist/hook"
import { SecureStorage } from "@plasmohq/storage/dist/secure"
import { useEffect, useState } from "react"
import { ChevronLeft, Gitlab, Lock, Settings, Ship, Stars } from "lucide-react"

import Forgot from "@/pages/popup/forgot"

export enum Page {
    Login = "login",
    Partitions = "partitions",
    ForgotPassword = "forgot-password"
}

const syncStorage = new Storage({
    area: "sync"
})

const sessionStorage = new Storage({
    area: "session"
})

const secureStorage = new SecureStorage()

const IndexPopup = () => {
    const [page, setPage] = useState(Page.Login)
    const [loginsFilter, setLoginsFilter] = useState("")
    const [isUnlockError, setIsUnlockError] = useState(false)


    useEffect(() => {
        void init()
    }, [])

    const [gitgrepEnabled] = useStorage({
        key: StorageKey.PrefGitgrepEnabled,
        instance: syncStorage
    })
    const [gitgrepSuffix] = useStorage(
        {
            key: StorageKey.PrefGitgrepSuffix,
            instance: syncStorage
        },
        (v) => v ?? GITGREP_SUFFIX
    )

    const init = async () => {
        const devPassword = process.env.PLASMO_PUBLIC_DEV_PASSWORD
        if (devPassword) {
            await sessionStorage.set(StorageKey.MasterPassword, devPassword)
        }
        const password = devPassword ?? await sessionStorage.get(StorageKey.MasterPassword)
        if (password) {
            setPage(Page.Partitions)
        } else {
            let encryptedData
            try {
                encryptedData = await getEncryptedLogins()
            } catch (e) {
                openOptionsTab()
            }
        }
    }

    const openOptionsTab = () => {
        chrome.tabs.create({ url: "/options.html" }, (tab) => {
            console.log("Pricefx Auto-login Vault installed, opening settings...")
        })
        window.close()
    }

    const router = (page, { loginsFilter, handleUnlock }) => {
        switch (page) {
            case Page.Login:
                return (
                    <Unlock
                        isUnlockError={isUnlockError}
                        handleUnlock={handleUnlock}
                        forgotPassword={() => setPage(Page.ForgotPassword)}
                    />
                )
            case Page.Partitions:
                return <Home loginsFilter={loginsFilter} syncStorage={syncStorage} />
            case Page.ForgotPassword:
                return <Forgot />
            default:
                return <></>
        }
    }
    const isLoginPage = page === Page.Login
    const isHomePage = page === Page.Partitions
    const isForgotPasswordPage = page === Page.ForgotPassword

    const handleGitgrepSearch = () => {
        if (loginsFilter !== "") {
            const encodedSearchValue = gitgrepReplacer(loginsFilter) + "+" + encodeURIComponent(gitgrepSuffix)
            window.open("https://gitgrep.pricefx.eu/search?q=" + encodedSearchValue, "_blank")
        }
    }

    const gitgrepReplacer = (value: string) => {
        return value.replace(/[.*+?^${}()\-"'|[\]\\]/g, "\\$&")
    }

    const handleLock = () => {
        sessionStorage.remove(StorageKey.MasterPassword).then(() => {
            setPage(Page.Login)
        })
    }

    const handleUnlock = async (e, password: string) => {
        e.preventDefault()
        //TODO validate master password

        let decrypted

        try {
            // throws if password is wrong
            await decryptLogins(password, secureStorage)

            // success
            await sessionStorage.set(StorageKey.MasterPassword, password)
            // handle redirect if option page was opened when vault is "locked"
            if (window.location.search.includes("redirect")) {
                const searchParams = new URLSearchParams(window.location.search)
                const redirect = searchParams.get("redirect")
                if (redirect) {
                    window.location.pathname = "/" + redirect
                }
            } else {
                setPage(Page.Partitions)
            }
        } catch (e) {
            // await secureStorage.setPassword(undefined)
            console.error("Error handleUnlock", e)
            handleUnlockError()
        }
    }
    const handleUnlockError = () => {
        setIsUnlockError(true)
        setTimeout(() => {
            setIsUnlockError(false)
        }, 2500)
    }

    return (
        <div className={"mx-auto min-h-[32rem] w-[500px]"}>
            <div
                className={
                    "fixed top-0 mx-auto flex h-12 w-[500px] items-center justify-center border-b bg-background"
                }>
                {isLoginPage && (
                    <>
                        <ThemeToggle className={"fixed right-0 top-0 mr-1 mt-1 p-1"} />
                        <Ship className="icon-sm mr-2 " />
                        <a className={"font-bold"} target={"_blank"} href={RELEASE_NOTES_URL}>
                            What's new in this release?
                        </a>
                    </>
                )}
                {isHomePage && (
                    <>
                        <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button
                                        className={"fixed left-0 top-0 ml-1 mt-1 px-3"}
                                        variant={"ghost"}
                                        onClick={handleLock}>
                                        <Lock className="icon-md" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p>Lock Vault</p>
                                </TooltipContent>
                            </Tooltip>
                        </TooltipProvider>
                        <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button
                                        className={"fixed right-0 top-0 mr-1 mt-1 h-10 px-3"}
                                        variant={"ghost"}
                                        onClick={openOptionsTab}>
                                        <Settings className="icon-md" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p>Settings</p>
                                </TooltipContent>
                            </Tooltip>
                        </TooltipProvider>
                        <Input
                            autoFocus
                            className={"w-96"}
                            placeholder={gitgrepEnabled ? "Filter or Search.." : "Filter.."}
                            value={loginsFilter}
                            onChange={(e) => setLoginsFilter(e.target.value)}
                        />
                        {gitgrepEnabled && (
                            <Button variant={"ghost"} className={"-ml-11 px-3"} onClick={handleGitgrepSearch}>
                                <Gitlab className={"icon-md text-orange-600"} />
                            </Button>
                        )}
                    </>
                )}
                {isForgotPasswordPage && (
                    <>
                        <Button className={"fixed left-0 top-0 ml-1 mt-1 px-3"} variant={"ghost"} onClick={handleLock}>
                            <ChevronLeft className="icon-md" />
                        </Button>
                    </>
                )}
            </div>
            <div className={"mt-12"}>{router(page, { loginsFilter, handleUnlock })}</div>
        </div>
    )
}

export default IndexPopup

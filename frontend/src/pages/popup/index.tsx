import {Button} from "@/components/ui/button"
import {Input} from "@/components/ui/input"
import {Tooltip, TooltipContent, TooltipProvider, TooltipTrigger} from "@/components/ui/tooltip"
import ThemeToggle from "@/features/theme-toggle"
import {GITGREP_SUFFIX, RELEASE_NOTES_URL} from "@/lib/defaults"
import {decryptLogins, getEncryptedLogins} from "@/lib/storage"
import Home from "@/pages/popup/home"
import Unlock from "@/pages/popup/unlock"
import {StorageKey} from "@/storage/keys"

import "@/style.css"
import {Storage} from "@plasmohq/storage"
import {useStorage} from "@plasmohq/storage/dist/hook"
import {SecureStorage} from "@plasmohq/storage/dist/secure"
import {useEffect, useState} from "react"
import {BotMessageSquare, ChevronLeft, Gitlab, Lock, Settings, Ship} from "lucide-react"

import {searchGitGrep} from "@/lib/utils"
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

    const [chatBotEnabled] = useStorage({
        key: StorageKey.PrefChatBotEnabled,
        instance: syncStorage
    }, (v) => {
        return v == null ? true : v
    })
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
        const password = devPassword ?? (await sessionStorage.get(StorageKey.MasterPassword))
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
        chrome.tabs.create({url: "/options.html"}, (tab) => {
            console.log("Pricefx Auto-login Vault installed, opening settings...")
        })
        window.close()
    }

    const router = (page, {loginsFilter, handleUnlock}) => {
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
                return <Home loginsFilter={loginsFilter} syncStorage={syncStorage}/>
            case Page.ForgotPassword:
                return <Forgot/>
            default:
                return <></>
        }
    }
    const isLoginPage = page === Page.Login
    const isHomePage = page === Page.Partitions
    const isForgotPasswordPage = page === Page.ForgotPassword

    const handleGitgrepSearch = () => {
        if (loginsFilter !== "") {
            searchGitGrep(loginsFilter, gitgrepSuffix)
        }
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
        <div className={"pbx-mx-auto pbx-min-h-[32rem] pbx-w-[500px]"}>
            <div
                className={
                    "pbx-fixed pbx-top-0 pbx-mx-auto pbx-flex pbx-h-12 pbx-w-[500px] pbx-items-center pbx-justify-center pbx-border-b pbx-bg-background"
                }>
                {isLoginPage && (
                    <>
                        <ThemeToggle className={"pbx-fixed pbx-right-0 pbx-top-0 pbx-mr-1 pbx-mt-1 pbx-p-1"}/>
                        <Ship className="icon-sm pbx-mr-2 "/>
                        <a className={"pbx-font-bold"} target={"_blank"} href={RELEASE_NOTES_URL}>
                            What's new in this release?
                        </a>
                    </>
                )}
                {isHomePage && (
                    <>
                        <div className={"pbx-flex pbx-w-full"}>

                            {/* LOCK BUTTON */}
                            <TooltipProvider>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button
                                            className={""}
                                            variant={"ghost"}
                                            onClick={handleLock}>
                                            <Lock className="icon-md"/>
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <p>Lock Vault</p>
                                    </TooltipContent>
                                </Tooltip>
                            </TooltipProvider>

                            {/* SEARCH BAR */}
                            <Input
                                autoFocus
                                className={"pbx-mx-2"}
                                placeholder={gitgrepEnabled ? "Filter or Search.." : "Filter.."}
                                value={loginsFilter}
                                onChange={(e) => setLoginsFilter(e.target.value)}
                            />

                            {/* GITLAB BUTTON */}
                            {gitgrepEnabled && (
                                <Button variant={"ghost"} className={""}
                                        onClick={handleGitgrepSearch}>
                                    <Gitlab className={"icon-md pbx-text-orange-600"}/>
                                </Button>
                            )}

                            {/* CHATBOT BUTTON */}
                            {chatBotEnabled && (
                                <TooltipProvider>
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <Button
                                                className={"pbx-mr-2 pbx-bg-gradient-to-r pbx-from-blue-400 pbx-to-green-400"}
                                                variant={"ghost"}
                                                onClick={openOptionsTab}>
                                                <BotMessageSquare className="icon-md pbx-opacity-100"/>
                                            </Button>
                                        </TooltipTrigger>
                                        <TooltipContent>
                                            <p>Pricefx Chatbot</p>
                                        </TooltipContent>
                                    </Tooltip>
                                </TooltipProvider>
                            )}

                            {/* SETTINGS BUTTON */}
                            <TooltipProvider>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button
                                            className={""}
                                            variant={"ghost"}
                                            onClick={openOptionsTab}>
                                            <Settings className="icon-md"/>
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <p>Settings</p>
                                    </TooltipContent>
                                </Tooltip>
                            </TooltipProvider>
                        </div>
                    </>
                )}
                {isForgotPasswordPage && (
                    <>
                        <Button className={"pbx-fixed pbx-left-0 pbx-top-0 pbx-ml-1 pbx-mt-1 pbx-px-3"}
                                variant={"ghost"} onClick={handleLock}>
                            <ChevronLeft className="icon-md"/>
                        </Button>
                    </>
                )}
            </div>
            <div className={"pbx-mt-12"}>{router(page, {loginsFilter, handleUnlock})}</div>
        </div>
    )
}

export default IndexPopup

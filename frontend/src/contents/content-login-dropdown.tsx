import { useEffect, useState } from "react"
import { clsx } from "clsx"
import cssText from "data-text:@/style.css"
import { ChevronDown, Lock, Star } from "lucide-react"
import type { PlasmoCSConfig, PlasmoGetInlineAnchor } from "plasmo"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { PricefxAppOnly } from "@/components/utilities/PriceFxAppOnly"
import { BackgroundMessage } from "@/lib/constants"
import { cn, doLogin, getKey, isWhiteOrEmpty } from "@/lib/utils"
import type { Login } from "@/types/types"

const WILDCARD = "*"

export const getInlineAnchor: PlasmoGetInlineAnchor = async () => {
    return (
        document.getElementById("pfxui-login__submit-button") ??
        document.querySelector('button[data-test="login-loginbutton-button"]')
    )
}

// TODO: replaces element
// export const getRootContainer = () => document.getElementById("pfxui-login__submit-button").parentElement

// TODO: pbx-fixed position
// export const getOverlayAnchor: PlasmoGetOverlayAnchor = async () =>
//     document.getElementById("pfxui-login__submit-button")

export const config: PlasmoCSConfig = {
    matches: ["https://*.pricefx.com/*", "https://*.pricefx.eu/*", "*://*/sfdc/", "http://localhost/*"]
}

export const getStyle = () => {
    const style = document.createElement("style")
    style.textContent = cssText
    return style
}

const LoginDropdown = () => {
    const [isReact, setIsReact] = useState(true)
    const [filteredLogins, setFilteredLogins] = useState([])
    const [isVaultLocked, setIsVaultLocked] = useState(undefined)
    const [vaultHasData, setVaultHasData] = useState(false)
    const [passwordInput, setPasswordInput] = useState("")
    const [isUnlockError, setIsUnlockError] = useState(false)

    useEffect(() => {
        void init()
    }, [])

    const init = async () => {
        void getLoginsFromBackground()

        // check if ember login page
        let element = document.getElementById("pfxui-login__submit-button")
        if (element) {
            setIsReact(false)
        } else {
            element = document.querySelector('button[data-test="login-loginbutton-button"]')
        }
        if (element?.parentElement) {
            element.parentElement.style.display = "flex"
            element.parentElement.style.flexDirection = "row-reverse"
        }
    }

    const getLoginsFromBackground = async () => {
        chrome.runtime.sendMessage(
            { message: BackgroundMessage.GET_DECRYPTED_LOGINS, password: passwordInput },
            (response) => {
                setVaultHasData(response?.vaultHasData)
                if (response && response.data) {
                    let logins: Login[] = response.data
                        .filter((login) => login.url.includes(window.location.hostname) || login.url === WILDCARD)
                        .sort((a: Login, b: Login) => (a.isFavourite === b.isFavourite ? 0 : a.isFavourite ? -1 : 1))
                    setFilteredLogins(logins)
                    setIsVaultLocked(false)
                } else if (response && response.error) {
                    setIsVaultLocked(true)
                    if (passwordInput) {
                        handleUnlockError()
                    }
                }
            }
        )
    }
    const doUnlock = async (e) => {
        e.preventDefault()
        await getLoginsFromBackground()
    }

    const handleUnlockError = () => {
        setIsUnlockError(true)
        setTimeout(() => {
            setIsUnlockError(false)
        }, 2500)
    }

    if (isVaultLocked === undefined || !vaultHasData || (!isVaultLocked && filteredLogins.length === 0)) {
        return <></>
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                {isVaultLocked ? (
                    <Button
                        variant={"gradient"}
                        className={clsx(
                            "pbx-leading-tight grayscale pbx-gap-1",
                            isReact ? "pbx-h-8 pbx-text-sm pbx-mx-1 " : "pbx-h-10 pbx-text-base pbx-mx-2"
                        )}>
                        <Lock className={"icon-md"} />
                        Unlock Vault
                    </Button>
                ) : (
                    <Button
                        variant={"gradient"}
                        className={clsx(
                            "pbx-leading-tight pbx-pl-4 pbx-pr-2",
                            isReact ? "pbx-h-8 pbx-text-sm pbx-mx-1 " : "pbx-h-10 pbx-text-base pbx-mx-2"
                        )}>
                        Vault Logins
                        <ChevronDown className="icon-md pbx-ml-1 pbx-font-bold" />
                    </Button>
                )}
            </DropdownMenuTrigger>
            <DropdownMenuContent>
                {isVaultLocked ? (
                    <form onSubmit={doUnlock} className={"pbx-flex pbx-gap-2"}>
                        <Input
                            autoFocus
                            value={passwordInput}
                            placeholder={"Enter Vault Password"}
                            className={clsx("pbx-border-solid", { "pbx-border-2 pbx-border-red-500 pbx-border-solid": isUnlockError })}
                            type={"password"}
                            onChange={(e) => setPasswordInput(e.target.value)}
                        />
                        <Button variant={"gradient"} className={"pbx-border-solid pbx-border-transparent"}>
                            Unlock
                        </Button>
                    </form>
                ) : (
                    <div className={"mini-scroll pbx-max-h-44 pbx-overflow-y-scroll"}>
                        {filteredLogins.map((l) => (
                            <DropdownMenuItem
                                key={getKey(l)}
                                className={isReact ? "pbx-text-sm " : "pbx-text-base"}
                                onClick={() => doLogin(l)}>
                                <Star
                                    className={cn("icon-sm pbx-invisible pbx-mr-2 pbx-text-amber-500", { visible: l.isFavourite })}
                                />
                                <Badge
                                    variant={"outline"}
                                    className={clsx("pbx-mr-2 pbx-border-0 pbx-text-white", isReact ? "pbx-text-sm " : "pbx-text-base", {
                                        "pbx-text-foreground": isWhiteOrEmpty(l.colour)
                                    })}
                                    style={{
                                        backgroundColor: isWhiteOrEmpty(l.colour) ? undefined : l.colour
                                    }}>
                                    {l.partition}
                                </Badge>
                                <div className={"pbx-ml-auto pbx-mr-1"}>{l.username}</div>
                            </DropdownMenuItem>
                        ))}
                    </div>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
export default PricefxAppOnly(LoginDropdown)

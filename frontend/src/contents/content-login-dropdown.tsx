import { useEffect, useState } from "react"
import { clsx } from "clsx"
import cssText from "data-text:@/style.css"
import { ChevronDown, Lock, Star } from "lucide-react"
import type { PlasmoCSConfig, PlasmoGetInlineAnchor } from "plasmo"

import { BackgroundMessage } from "@/background"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { PricefxAppOnly } from "@/components/utilities/PriceFxAppOnly"
import { cn, doLogin, getKey, isWhiteOrEmpty } from "@/lib/utils"
import type { Login } from "@/types/types"

export const getInlineAnchor: PlasmoGetInlineAnchor = async () => {
    return (
        document.getElementById("pfxui-login__submit-button") ??
        document.querySelector('button[data-test="login-loginbutton-button"]')
    )
}

// TODO: replaces element
// export const getRootContainer = () => document.getElementById("pfxui-login__submit-button").parentElement

// TODO: fixed position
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
                        .filter((login) => login.url.includes(window.location.hostname))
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
                            "leading-tight grayscale gap-1",
                            isReact ? "h-8 text-sm mx-1 " : "h-10 text-base mx-2"
                        )}>
                        <Lock className={"icon-md"} />
                        Unlock Vault
                    </Button>
                ) : (
                    <Button
                        variant={"gradient"}
                        className={clsx(
                            "leading-tight pl-4 pr-2",
                            isReact ? "h-8 text-sm mx-1 " : "h-10 text-base mx-2"
                        )}>
                        Vault Logins
                        <ChevronDown className="icon-md ml-1 font-bold" />
                    </Button>
                )}
            </DropdownMenuTrigger>
            <DropdownMenuContent>
                {isVaultLocked ? (
                    <form onSubmit={doUnlock} className={"flex gap-2"}>
                        <Input
                            autoFocus
                            value={passwordInput}
                            placeholder={"Enter Vault Password"}
                            className={clsx("border-solid", { "border-2 border-red-500 border-solid": isUnlockError })}
                            type={"password"}
                            onChange={(e) => setPasswordInput(e.target.value)}
                        />
                        <Button variant={"gradient"} className={"border-solid border-transparent"}>
                            Unlock
                        </Button>
                    </form>
                ) : (
                    <div className={"mini-scroll max-h-44 overflow-y-scroll"}>
                        {[...filteredLogins, ...filteredLogins, ...filteredLogins].map((l) => (
                            <DropdownMenuItem
                                key={getKey(l)}
                                className={isReact ? "text-sm " : "text-base"}
                                onClick={() => doLogin(l)}>
                                <Star
                                    className={cn("icon-sm invisible mr-2 text-amber-500", { visible: l.isFavourite })}
                                />
                                <Badge
                                    variant={"outline"}
                                    className={clsx("mr-2 border-0 text-white", isReact ? "text-sm " : "text-base", {
                                        "text-foreground": isWhiteOrEmpty(l.colour)
                                    })}
                                    style={{
                                        backgroundColor: isWhiteOrEmpty(l.colour) ? undefined : l.colour
                                    }}>
                                    {l.partition}
                                </Badge>
                                <div className={"ml-auto mr-1"}>{l.username}</div>
                            </DropdownMenuItem>
                        ))}
                    </div>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
export default PricefxAppOnly(LoginDropdown)

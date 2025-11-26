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
import { cn, doLogin, getKey, getLoginFormSubmitButton, isWhiteOrEmpty } from "@/lib/utils"
import type { Login } from "@/types/types"

const WILDCARD = "*"

export const getInlineAnchor: PlasmoGetInlineAnchor = async () => {
    return getLoginFormSubmitButton()
}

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

    const [buttonHeight, setButtonHeight] = useState("")
    const [buttonPadding, setButtonPadding] = useState("")
    const [buttonMargin, setButtonMargin] = useState("")

    useEffect(() => {
        void init()

        // Get button styles after DOM is fully rendered and styled
        // Use setTimeout to ensure styles are fully computed after render
        setTimeout(() => {
            const submitButton = getLoginFormSubmitButton()
            if (submitButton) {
                const computedStyle = window.getComputedStyle(submitButton)
                setButtonHeight(computedStyle.height)
                setButtonPadding(computedStyle.padding)
                setButtonMargin(computedStyle.margin)
            }
        }, 50)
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
                <Button
                    variant="gradient"
                    className="pfx-text-sm pbx-gap-1"
                    style={{
                        height: buttonHeight,
                        padding: buttonPadding,
                        margin: buttonMargin
                    }}>
                    {isVaultLocked ? (
                        <>
                            <Lock className="icon-md" />
                            Unlock Vault
                        </>
                    ) : (
                        <>
                            <ChevronDown className="icon-md pbx-ml-1 pbx-font-bold" />
                            Vault Logins
                        </>
                    )}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
                {isVaultLocked ? (
                    <form onSubmit={doUnlock} className={"pbx-flex pbx-gap-2"}>
                        <Input
                            autoFocus
                            value={passwordInput}
                            placeholder={"Enter Vault Password"}
                            className={clsx("pbx-border-solid", {
                                "pbx-border-2 pbx-border-red-500 pbx-border-solid": isUnlockError
                            })}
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
                                    className={cn("icon-sm pbx-invisible pbx-mr-2 pbx-text-amber-500", {
                                        visible: l.isFavourite
                                    })}
                                />
                                <Badge
                                    variant={"outline"}
                                    className={clsx(
                                        "pbx-mr-2 pbx-border-0 pbx-text-white",
                                        isReact ? "pbx-text-sm " : "pbx-text-base",
                                        {
                                            "pbx-text-foreground": isWhiteOrEmpty(l.colour)
                                        }
                                    )}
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

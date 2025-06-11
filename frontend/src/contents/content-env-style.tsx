import { Storage } from "@plasmohq/storage"
import { useStorage } from "@plasmohq/storage/dist/hook"
import { useEffect, useState } from "react"
import { clsx } from "clsx"
import cssText from "data-text:@/style.css"
import type { PlasmoCSConfig, PlasmoGetInlineAnchor } from "plasmo"

import { BackgroundMessage } from "@/background"
import { PricefxAppOnly } from "@/components/utilities/PriceFxAppOnly"
import { PartitionLabelPosition } from "@/lib/defaults"
import { addProtocol, insertBefore, isWhiteOrEmpty } from "@/lib/utils"
import { StorageKey } from "@/storage/keys"

export const getInlineAnchor: PlasmoGetInlineAnchor = async () => {
    return document.body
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

const syncStorage = new Storage({
    area: "sync"
})

const EnvStyle = () => {
    const [colour, setColour] = useState("")
    const [username, setUsername] = useState("")
    const [partition, setPartition] = useState(undefined)
    const [labelPosition] = useStorage({
        key: StorageKey.PrefPartitionLabelPosition,
        instance: syncStorage
    })
    const isLoginPage = window.location.hash.startsWith("#/login")

    useEffect(() => {
        const interval = setInterval(() => {
            const partitionFromSessionStorage = sessionStorage.getItem(StorageKey.SystemPartition)
            if (partitionFromSessionStorage) {
                setPartition(partitionFromSessionStorage)
                clearInterval(interval)
            }
        }, 1000) // Run every 1 second

        // Clear interval after 30 seconds
        setTimeout(() => {
            clearInterval(interval)
        }, 30000)

        return () => clearInterval(interval) // Clean up interval on component unmount
    }, [])

    useEffect(() => {
        if (colour && !isWhiteOrEmpty(colour)) {
            retryCheckElementExists("#root > div.ucAppHeader", (header) => {
                if (header) {
                    header.style.backgroundColor = colour
                    header.style.setProperty("--appheader-bg-color", colour)
                }
            })
        }
    }, [colour])

    useEffect(() => {
        if (partition) {
            fetchPartitionInfo(partition)
                .then(({ response }) => {
                    if (response?.data?.[0]?.loginName) {
                        setUsername(response.data[0].loginName)
                    }
                })
                .catch((error) => {
                    console.error("[Pricefx Vault] - Error fetching parition info", error)
                })
        }
    }, [partition])

    const fetchPartitionInfo = async (partition: string) => {
        let host = addProtocol(window.location.host)
        const response = await fetch(host + `/pricefx/${partition}/login/extended`, {
            headers: {
                accept: "*/*",
                "accept-language": "en-AU,en-US;q=0.9,en;q=0.8",
                "sec-ch-ua": '"Not.A/Brand";v="8", "Chromium";v="114", "Google Chrome";v="114"',
                "sec-ch-ua-mobile": "?0",
                "sec-ch-ua-platform": '"Windows"',
                "sec-fetch-dest": "empty",
                "sec-fetch-mode": "cors",
                "sec-fetch-site": "same-origin",
                "sec-gpc": "1"
            },
            referrerPolicy: "same-origin",
            body: null,
            method: "GET",
            mode: "cors",
            credentials: "include"
        })
        return response.json()
    }

    useEffect(() => {
        if (partition && username) {
            chrome.runtime.sendMessage(
                { message: BackgroundMessage.GET_ENV_COLOUR, url: window.location.host, partition, username },
                (response) => {
                    if (response?.colour) {
                        setColour(response.colour)
                    }
                }
            )
            const pricefxNavBarSelector = "ul.ucMenu.ucMenu--position-right"

            if (labelPosition) {
                if (labelPosition === PartitionLabelPosition.TOP || labelPosition === PartitionLabelPosition.COMPACT) {
                    retryCheckElementExists(pricefxNavBarSelector, (menu) => {
                        const labelElement = getTopLabelElement()
                        let newNode = document.createElement("div")
                        newNode.id = "PartitionLabel"

                        newNode.style.backgroundColor = "rgba(0, 0, 0, 0.2)"
                        newNode.style.height = "40px"
                        newNode.style.cursor = "default"
                        newNode.style.minWidth = "80px"
                        newNode.style.textAlign = "center"
                        newNode.style.margin = "0 -8px 0 auto"
                        newNode.style.zIndex = "999"
                        newNode.style.whiteSpace = "nowrap"
                        newNode.style.color = "white"
                        newNode.innerHTML = `<p style="padding: 10px">${partition} • ${username}</p>`
                        menu.style.marginLeft = "0px"

                        if (labelElement) {
                            labelElement.innerHTML = `<p style="padding: 10px">${partition} • ${username}</p>`
                        } else {
                            insertBefore(newNode, menu)
                        }
                    })
                } else if (
                    labelPosition === PartitionLabelPosition.HIDDEN ||
                    labelPosition === PartitionLabelPosition.FOOTER
                ) {
                    const labelElement = getTopLabelElement()
                    if (labelElement) {
                        labelElement.remove()
                        document.querySelector<HTMLUListElement>(pricefxNavBarSelector).style.marginLeft = "auto"
                    }
                }
            }
        }
    }, [partition, labelPosition, username])

    const getTopLabelElement = () => {
        return document.getElementById("PartitionLabel")
    }

    function retryCheckElementExists(querySelector, callback) {
        const maxAttempts = 240 // Total attempts (240 * 500ms = 2 minutes)
        let attempts = 1

        const checkElement = () => {
            const element = document.querySelector(querySelector)

            if (element) {
                // Element found, invoke the callback
                callback(element)
            } else if (attempts < maxAttempts) {
                attempts++
                // Retry after 500ms if attempts are not exhausted
                setTimeout(checkElement, 500)
            }
        }

        // Start the initial check
        checkElement()
    }

    if (
        isLoginPage ||
        colour === undefined ||
        labelPosition === PartitionLabelPosition.HIDDEN ||
        labelPosition === undefined ||
        !partition ||
        !username
    ) {
        return <></>
    } else if (labelPosition === PartitionLabelPosition.FOOTER) {
        document.body.style.paddingBottom = "14px"
        return (
            <div
                id={"PartitionLabelFooter"}
                className={clsx(
                    "pbx-absolute pbx-left-0 pbx-top-0 pbx--mt-5 pbx-h-5 pbx-w-full pbx-text-center pbx-text-sm pbx-font-semibold",
                    isWhiteOrEmpty(colour) ? "pbx-text-slate-800" : "pbx-text-white"
                )}
                style={{ backgroundColor: isWhiteOrEmpty(colour) ? undefined : colour }}>
                <p>
                    {partition} • {username}
                </p>
            </div>
        )
    }
}
export default PricefxAppOnly(EnvStyle)

import { Storage } from "@plasmohq/storage"
import { useStorage } from "@plasmohq/storage/dist/hook"
import { useEffect, useState } from "react"
import cssText from "data-text:@/style.css"
import type { PlasmoCSConfig } from "plasmo"

import { PricefxAppOnly } from "@/components/utilities/PriceFxAppOnly"
import NavBar from "@/features/NavBar"
import { navItemsDefault } from "@/lib/data"
import { decompressNavbarFromArray } from "@/lib/storage"
import { StorageKey } from "@/storage/keys"

// export const getInlineAnchor: PlasmoGetInlineAnchor = async () => {
//     return document.getElementById("pfxui-login__submit-button")
//         ?? document.querySelector('button[data-test="login-loginbutton-button"]')
// }

// TODO: replaces element
// export const getRootContainer = () => document.getElementById("pfxui-login__submit-button").parentElement

// TODO: pbx-fixed position
// export const getOverlayAnchor: PlasmoGetOverlayAnchor = async () =>
//     document.getElementById("pfxui-login__submit-button")

export const config: PlasmoCSConfig = {
    matches: ["https://*.pricefx.com/*", "https://*.pricefx.eu/*", "*://*/sfdc/", "http://localhost/*"]
}

interface CommandData {
    label: string
    href: string
    target?: string
}

// use this to expand and scrape the main menu (run in dev console)

// let data = []
// document.querySelector("span.ucAppHeader__toggleButton").click()
// setTimeout(() => {
//     Array.from(document.querySelector("ul[data-test=main-menu]").querySelectorAll("li.ant-menu-submenu")).forEach(x => x.firstChild.click())
//     setTimeout(() => {
//         Array.from(document.querySelector("ul[data-test=main-menu]").querySelectorAll("li.ant-menu-submenu")).forEach(x => {
//                 if (!x.classList.contains("ant-menu-submenu-open")) {
//                     x.firstChild.click()
//                 }
//             }
//         )
//         setTimeout(() => {
//
//             for (let x of Array.from(document.querySelector("ul[data-test=main-menu]").querySelectorAll("a"))) {
//                 if (!x.hasAttribute("target")) {
//                     data.push({label: x.firstChild.innerHTML.replace("amp;", ""), href: x.href.replace(window.location.origin, "")})
//                 }
//             }
//         }, 500)
//     }, 500)
// }, 500)

export const getStyle = () => {
    const style = document.createElement("style")
    style.textContent = cssText
    style.textContent += `
#plasmo-shadow-container {
    pbx-z-index: 999 !important;    
}`
    return style
}

const syncStorage = new Storage({
    area: "sync"
})

const NavBarContent = () => {
    const [partition, setPartition] = useState(undefined)
    const [navItems, setNavItems] = useState([])
    const [navBarEnabled] = useStorage({
        key: StorageKey.PrefNavBarEnabled,
        instance: syncStorage
    })
    const [storedCompressedNavItems] = useStorage({
        key: StorageKey.NavBarConfig,
        instance: syncStorage
    })

    useEffect(() => {
        let interval: NodeJS.Timer
        if (navBarEnabled) {
            interval = setInterval(() => {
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
        }

        return () => clearInterval(interval) // Clean up interval on component unmount
    }, [navBarEnabled])

    useEffect(() => {
        if (partition) {
            void init()
        }
    }, [partition, storedCompressedNavItems])

    useEffect(() => {
        let intervalId: NodeJS.Timer
        if (navBarEnabled) {
            intervalId = setInterval(() => {
                let breadcrumbs = document.getElementsByClassName("ucAppHeader__title")
                if (breadcrumbs && breadcrumbs.length > 0) {
                    breadcrumbs[0].remove()
                    clearInterval(intervalId)
                }
            }, 1000)
        }

        return () => clearInterval(intervalId)
    }, [navBarEnabled])

    const init = async () => {
        let newNavItems =
            storedCompressedNavItems?.length > 0 ? decompressNavbarFromArray(storedCompressedNavItems) : navItemsDefault

        setNavItems(
            newNavItems
                .filter((navItem) => navItem.enabled)
                .map((navItem) => {
                    if (navItem.href.includes("{{partition}}")) {
                        navItem.href = navItem.href.replace("{{partition}}", partition)
                    }
                    return navItem
                })
        )
    }

    if (!navBarEnabled || !partition) {
        return <></>
    }

    return (
        <div className={"pbx-fixed pbx-inset-x-0 pbx-top-0 pbx-mx-auto pbx-flex pbx-w-fit pbx-justify-center"}>
            <NavBar navItems={navItems} />
        </div>
    )
}
export default PricefxAppOnly(NavBarContent)

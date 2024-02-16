import { Storage } from "@plasmohq/storage"
import { useStorage } from "@plasmohq/storage/dist/hook"
import { useEffect, useState } from "react"
import css_gradientHeader from "data-text:./css-tweaks/gradient-header.css"
import css_minifyScrollBars from "data-text:./css-tweaks/minify-scrollbars.css"
import css_pfxDarkMode from "data-text:./css-tweaks/pfx-dark-mode.css"
import type { PlasmoCSConfig } from "plasmo"

import { isPricefxApp } from "@/components/utilities/PriceFxAppOnly"
import { addStyle, removeStyle } from "@/lib/utils"
import { StorageKey } from "@/storage/keys"

export const config: PlasmoCSConfig = {
    matches: ["https://*.pricefx.com/*", "https://*.pricefx.eu/*", "*://*/sfdc/", "http://localhost/*"]
}

const syncStorage = new Storage({
    area: "sync"
})

const tweakSheets = {
    [StorageKey.PrefScrollBarsMinified]: css_minifyScrollBars,
    [StorageKey.PrefGradientHeaderEverywhere]: css_gradientHeader,
    [StorageKey.PrefPfxDarkMode]: css_pfxDarkMode
}

const CssTweaks = () => {
    const [partition, setPartition] = useState(undefined)
    const [scrollBarsMinified] = useStorage({
        key: StorageKey.PrefScrollBarsMinified,
        instance: syncStorage
    })
    const [gradientHeaderEverywhere] = useStorage({
        key: StorageKey.PrefGradientHeaderEverywhere,
        instance: syncStorage
    })
    const [pfxDarkMode] = useStorage({
        key: StorageKey.PrefPfxDarkMode,
        instance: syncStorage
    })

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
        toggleStyle(scrollBarsMinified, StorageKey.PrefScrollBarsMinified)
    }, [scrollBarsMinified])

    useEffect(() => {
        toggleStyle(gradientHeaderEverywhere, StorageKey.PrefGradientHeaderEverywhere)
    }, [gradientHeaderEverywhere])

    useEffect(() => {
        const url = window.location.href
        if (
            !isPricefxApp() ||
            url.includes("servelog") ||
            url.includes("servelokilog") ||
            url.includes("gitlab") ||
            url.includes("localhost")
        ) {
            return
        }

        toggleStyle(pfxDarkMode, StorageKey.PrefPfxDarkMode)
    }, [pfxDarkMode])

    const toggleStyle = (enabled: boolean, prefKey: string) => {
        if (enabled) {
            addStyle(tweakSheets[prefKey], prefKey)
        } else {
            removeStyle(prefKey)
        }
    }

    return <></>
}

export default CssTweaks

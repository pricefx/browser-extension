import { Storage } from "@plasmohq/storage"
import { useStorage } from "@plasmohq/storage/dist/hook"
import css_gradientHeader from "data-text:./css-tweaks/gradient-header.css"
import css_minifyScrollBars from "data-text:./css-tweaks/minify-scrollbars.css"
import css_pfxDarkMode from "data-text:./css-tweaks/pfx-dark-mode.css"
import type { PlasmoCSConfig } from "plasmo"

import { useSessionStorage } from "@/hooks/useSessionStorage"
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
    const [partition] = useSessionStorage(StorageKey.SystemPartition, undefined)
    if (partition) {
        for (const prefKey in tweakSheets) {
            const [prefValue] = useStorage({
                key: prefKey,
                instance: syncStorage
            })

            if (prefValue) {
                addStyle(tweakSheets[prefKey], prefKey)
            } else {
                removeStyle(prefKey)
            }
        }
    }
    return <></>
}

export default CssTweaks

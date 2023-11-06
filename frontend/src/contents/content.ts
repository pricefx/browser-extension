import type { PlasmoCSConfig } from "plasmo"

import { BackgroundMessage } from "@/lib/constants"
import { doLogin } from "@/lib/utils"

export const config: PlasmoCSConfig = {
    matches: ["https://*.pricefx.com/*", "https://*.pricefx.eu/*", "*://*/sfdc/", "http://localhost/*"]
}

chrome.runtime.sendMessage({ message: BackgroundMessage.PAGE_READY_FOR_LOGIN }, (response) => {
    if (Object.keys(response?.data ?? {}).length > 0) {
        void doLogin(response.data)
    }
})

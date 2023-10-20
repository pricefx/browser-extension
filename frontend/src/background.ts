import { Storage } from "@plasmohq/storage"
import { SecureStorage } from "@plasmohq/storage/dist/secure"
import icon from "url:assets/icon-16.png"
import lockedIcon from "url:assets/icon-locked-16.png"

import { UNITY_LOGIN_PATH } from "@/lib/defaults"
import { decryptLogins, getEncryptedLogins } from "@/lib/storage"
import { addProtocol } from "@/lib/utils"
import { StorageKey } from "@/storage/keys"
import type { Login, LoginPathSettings } from "@/types/types"

const syncStorage = new Storage({
    area: "sync"
})
const sessionStorage = new Storage({
    area: "session"
})
export const BackgroundMessage = {
    GET_DECRYPTED_LOGINS: "GET_DECRYPTED_LOGINS",
    LAUNCH_NEW_WINDOW: "LAUNCH_NEW_WINDOW",
    PAGE_READY_FOR_LOGIN: "PAGE_READY_FOR_LOGIN",
    GET_ENV_COLOUR: "GET_ENV_COLOUR"
}

const secureStorage = new SecureStorage()

let data = {}

const devPassword = process.env.PLASMO_PUBLIC_DEV_PASSWORD
if (devPassword) {
    void sessionStorage.set(StorageKey.MasterPassword, devPassword)
}
chrome.management?.getSelf(async ({ installType }) => {
    const isDev = installType == "developments"
    if (!isDev) {
        let pw = await sessionStorage.get(StorageKey.MasterPassword)
        if (!pw) {
            await chrome.action.setIcon({ path: lockedIcon })
        }
        chrome.storage.onChanged.addListener((changes, namespace) => {
            if (namespace === "session" && StorageKey.MasterPassword in changes) {
                const { newValue } = changes[StorageKey.MasterPassword]
                if (newValue) {
                    void chrome.action.setIcon({ path: icon })
                } else {
                    void chrome.action.setIcon({ path: lockedIcon })
                }
            }
        })
    }
})

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    const handleMessage = async () => {
        let tabId = sender?.tab?.id
        let tempData: Login

        if (request.message === BackgroundMessage.GET_DECRYPTED_LOGINS) {
            let password = request.password
            let vaultHasData = false
            try {
                if (!password) {
                    password = await sessionStorage.get(StorageKey.MasterPassword)
                }
                await getEncryptedLogins()
                vaultHasData = true
            } catch (e) {}

            let response = { error: true, vaultHasData, data: undefined }
            if (password) {
                try {
                    const data = await decryptLogins(password, secureStorage)
                    if (request.password) {
                        void sessionStorage.set(StorageKey.MasterPassword, password)
                    }
                    response = { data, error: false, vaultHasData }
                } catch (e) {}
            }
            console.log("response", response)
            sendResponse(response)
            return response
        } else if (request.message === BackgroundMessage.LAUNCH_NEW_WINDOW) {
            tempData = request.data

            if (tempData.url === "*") {
                tempData.url = prompt("Enter Url:")
            }

            const loginPathSettings = await syncStorage.get<LoginPathSettings>(StorageKey.LoginPathSettings)
            const path =
                (loginPathSettings?.setIndividual ? tempData.unityUri : loginPathSettings?.unity) || UNITY_LOGIN_PATH
            const fullUrl = addProtocol(tempData.url) + path

            chrome.tabs.create({ url: fullUrl, active: true }, (tab) => {
                if (tab) {
                    data[tab.id] = tempData
                }

                sendResponse({})
            })
        } else if (request.message === BackgroundMessage.PAGE_READY_FOR_LOGIN) {
            let loginData = {}
            if (data[tabId]) {
                loginData = { ...data[tabId] }
                delete data[tabId]
            }
            // chrome
            sendResponse({ data: loginData })
            // firefox
            return { data: loginData }
        } else if (request.message === BackgroundMessage.GET_ENV_COLOUR) {
            let response = { colour: undefined }
            const password = await sessionStorage.get(StorageKey.MasterPassword)
            if (password) {
                const data = await decryptLogins(password, secureStorage)
                const { colour } = data.find(
                    (login) =>
                        login.url === request.url &&
                        login.partition === request.partition &&
                        request.username === login.username
                )
                response = { colour }
            }

            sendResponse(response)
            return response
        }
    }
    void handleMessage()

    return true
})

chrome.runtime.onInstalled?.addListener(function (object) {
    let navigateTo = process.env.PLASMO_PUBLIC_ON_HOT_RELOAD
    if (navigateTo) {
        let internalUrl = chrome.runtime.getURL(navigateTo)

        if (object.reason === chrome.runtime.OnInstalledReason.UPDATE) {
            chrome.tabs.create({ url: internalUrl }, (tab) => {})
        }
    }
})

export {}

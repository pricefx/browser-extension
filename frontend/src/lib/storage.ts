import type { SecureStorage } from "@plasmohq/storage/secure"

import { StorageKey } from "@/storage/keys"
import type { Login, NavItem } from "@/types/types"

const storageMax = chrome.storage.sync.QUOTA_BYTES || 102400
const chunkSize = (chrome.storage.sync.QUOTA_BYTES_PER_ITEM || 8192) - 100

// NEVER modify this array, only append to it. Order is CRITICAL to the compression/decompression of the data
const loginKeySet = [
    "url",
    "partition",
    "username",
    "password",
    "colour",
    "classicUri",
    "unityUri",
    "isFavourite",
    "isArchived"
]

// NEVER modify this array, only append to it. Order is CRITICAL to the compression/decompression of the data
const navbarKeySet = ["id", "label", "href", "enabled", "tooltip", "icon"]

const HTTPS = "https://"

// "compresses" the data by removing the HTTPS prefix from the url
// as well as transforming the object into an array, so we do not store the keys
export function compressLoginsToArray(sessions: Login[]) {
    const data = sessions.map((session) => {
        const url = session.url.trim()
        if (url.startsWith(HTTPS)) {
            session.url = url.replace(HTTPS, "")
        }
        if (url.charAt(session.url.length - 1) === "/") {
            session.url = url.slice(0, session.url.length - 1)
        }
        return session
    })
    return compressToArray(data, loginKeySet)
}
export function compressNavbarToArray(navItems: NavItem[]) {
    return compressToArray(navItems, navbarKeySet)
}
export function compressToArray(data: any[], orderedKeySet: string[]) {
    return data.map((x) => {
        const ordered = []
        for (const [i, key] of orderedKeySet.entries()) {
            ordered[i] = x[key] ?? ""
        }
        return ordered
    })
}

// reverses the compression done by compressLoginsToArray
export function decompressLoginsFromArray(data: string[][]): Login[] {
    return decompressFromArray(data, loginKeySet)
}

export function decompressNavbarFromArray(data: string[][]): NavItem[] {
    return decompressFromArray(data, navbarKeySet)
}

export function decompressFromArray(data: string[][], orderedKeySet: string[]): any[] {
    return data.map((login) => {
        let obj = {} as Login
        for (const [i, key] of orderedKeySet.entries()) {
            obj[key] = login[i] ?? ""
        }
        return obj
    })
}

export async function getEncryptedLogins() {
    return new Promise((resolve, reject) => {
        chrome.storage.sync.get(
            [StorageKey.ChunkKeys, StorageKey.EncryptedLogins],
            ({ chunkKeys, encryptedSessions }) => {
                if (chunkKeys && chunkKeys.length > 0) {
                    chrome.storage.sync.get(chunkKeys, (data) => {
                        let joinedChunks = Object.values(data).join("")
                        try {
                            encryptedSessions.encrypted = JSON.parse(joinedChunks)
                        } catch (e) {
                            encryptedSessions = joinedChunks
                        }
                        resolve(encryptedSessions)
                    })
                } else {
                    reject(new Error("No chunkKeys or encryptedSessions found."))
                }
            }
        )
    })
}

export async function decryptLogins(password: string, secureStorage: SecureStorage, encryptedData?: string) {
    let encrypted = encryptedData ? encryptedData : await getEncryptedLogins()
    let decrypted
    if (typeof encrypted === "string") {
        await secureStorage.setPassword(password)
        decrypted = await secureStorage.decrypt(encrypted)
    } else {
        decrypted = await legacy_decrypt(encrypted, password)

        // migrate to new encryption
        let data = decompressLoginsFromArray(JSON.parse(decrypted))
        await encryptAndSave(password, secureStorage, data, () => {})
    }
    return decompressLoginsFromArray(JSON.parse(decrypted))
}

export function chunkString(encrypted: string) {
    let i = 1
    let storageObj = {}

    // split jsonstr into chunks and store them in an object indexed by `keyName_X`
    while (encrypted.length > 0) {
        const key = `${StorageKey.ChunkPrefix}${i++}`
        storageObj[key] = encrypted.substring(0, chunkSize + 1)
        encrypted = encrypted.substring(chunkSize + 1)
    }
    storageObj["chunkKeys"] = Object.keys(storageObj)
    return storageObj
}

export function clearChunkedData(extraKeysArr: string[] = [], keysToIgnore = []) {
    chrome.storage.sync.get(null, (data) => {
        let keysToClear = Object.keys(data).filter((x) => x.includes("encryptChunk_") && !keysToIgnore.includes(x))
        chrome.storage.sync.remove(keysToClear.concat(extraKeysArr))
    })
}

export const encryptAndSave = async (
    password: string,
    secureStorage: SecureStorage,
    data: Login[],
    callback = () => {}
) => {
    await secureStorage.setPassword(password)
    let encryptedData = await secureStorage.encrypt(JSON.stringify(compressLoginsToArray(data)))
    let encryptedDataChunks = chunkString(encryptedData)
    chrome.storage.sync.set(encryptedDataChunks, () => {
        clearChunkedData([], encryptedDataChunks["chunkKeys"])
        callback()
    })
}

// deprecated
// legacy decrypting function required to migrate previous extension data
export async function legacy_decrypt(data, password) {
    const dec = new TextDecoder()
    const key = await legacy_createKey(password, new Uint8Array(data.salt))

    const iv = new Uint8Array(data.iv)
    const encrypted = new Uint8Array(data.encrypted)

    try {
        const decrypted = await window.crypto.subtle.decrypt(
            {
                name: "AES-GCM",
                iv,
                tagLength: 128
            },
            key,
            encrypted
        )
        return dec.decode(decrypted)
    } catch (e) {
        return null
    }
}

// deprecated - legacy
async function legacy_createKey(password, salt) {
    const enc = new TextEncoder()
    const passwordArrayBuffer = enc.encode(password)

    try {
        let key = await window.crypto.subtle.importKey(
            "raw",
            passwordArrayBuffer,
            {
                name: "PBKDF2"
            },
            false,
            ["deriveKey"]
        )

        return await window.crypto.subtle.deriveKey(
            {
                name: "PBKDF2",
                salt,
                iterations: 1000,
                hash: { name: "SHA-512" } //can be "SHA-1", "SHA-256", "SHA-384", or "SHA-512"
            },
            key,
            {
                name: "AES-GCM",
                length: 256
            },
            false,
            ["encrypt", "decrypt"]
        )
    } catch (e) {
        return e
    }
}

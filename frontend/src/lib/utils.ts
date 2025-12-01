import { Storage } from "@plasmohq/storage"
import { type ClassValue, clsx } from "clsx"
import * as yaml from "js-yaml"
import { extendTailwindMerge } from "tailwind-merge"

import { StorageKey } from "@/storage/keys"
import type { Login, LoginData, LoginPathSettings, PartialLogin } from "@/types/types"

import { UNITY_LOGIN_PATH } from "./defaults"

export enum Theme {
    Light = "light",
    Dark = "dark",
    System = "system"
}

const twMerge = extendTailwindMerge({ prefix: "pbx-" })
const syncStorage = new Storage({
    area: "sync"
})

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}

function hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
    return result ? [parseInt(result[1], 16), parseInt(result[2], 16), parseInt(result[3], 16)] : null
}

export function isDark(hex) {
    const rgb = hexToRgb(hex)
    const o = Math.round((rgb[0] * 299 + rgb[1] * 587 + rgb[2] * 114) / 1000)

    return o <= 180
}

export function round(value, precision) {
    const multiplier = Math.pow(10, precision || 0)
    return Math.round(value * multiplier) / multiplier
}

export function isWhiteOrEmpty(value: string) {
    return ["white", "#fff", "#ffffff", ""].includes(value.toLowerCase())
}

export function getRandomHexColor() {
    // Generate a random number between 0 and 16777215 (2^24 - 1)
    const randomColor = Math.floor(Math.random() * 16777215)

    // Convert the number to a hex string
    const hexColor = randomColor.toString(16)

    // Pad the hex color with zeros if necessary
    const paddedHexColor = hexColor.padStart(6, "0")

    // Return the random hex color
    return "#" + paddedHexColor
}

// https://stackoverflow.com/a/23329386/3151192
// returns the byte length of an utf8 string
export function byteLengthCharCode(str: string) {
    let s = str.length
    for (let i = str.length - 1; i >= 0; i--) {
        const code = str.charCodeAt(i)
        if (code > 0x7f && code <= 0x7ff) s++
        else if (code > 0x7ff && code <= 0xffff) s += 2
        if (code >= 0xdc00 && code <= 0xdfff) i-- //trail surrogate
    }
    return s
}

export const addProtocol = (url: string) => {
    url = url.trim()
    if (!url.startsWith("http://") && !url.startsWith("https://")) {
        url = "https://" + url
    }

    // strip trailing slash
    if (url.charAt(url.length - 1) === "/") {
        url = url.slice(0, url.length - 1)
    }

    return url
}

export const buildLoginUri = async (login: Login) => {
    const pathSettings = await syncStorage.get<LoginPathSettings>(StorageKey.LoginPathSettings)

    let path = (pathSettings?.setIndividual ? login?.unityUri : pathSettings?.unity) || UNITY_LOGIN_PATH

    const pathParts = path.split("#")
    path = pathParts?.at(0) + `?partition=${login.partition}#` + pathParts?.at(1)
    const fullUri = addProtocol(login.url) + path

    return fullUri
}

export function formatTodayDate() {
    const today = new Date()
    const year = today.getFullYear()
    const month = String(today.getMonth() + 1).padStart(2, "0") // Months are zero-based, so we add 1
    const day = String(today.getDate()).padStart(2, "0")

    const formattedDate = `${year}${month}${day}`
    return formattedDate
}

/**
 * Utility function to add CSS in multiple passes.
 * @param {string} styleString
 */
export function addStyle(css: string, elementId: string) {
    const style = document.createElement("style")
    style.textContent = css
    style.id = elementId
    document.head?.append(style)
}

export function removeStyle(elementId: string) {
    const styleElement = document.getElementById(elementId)
    if (styleElement) {
        styleElement.remove()
    }
}

export const invertBoolean = (x: boolean) => !x

function retryCheckLoginExists(elementName, callback) {
    const maxAttempts = 240 // Total attempts (240 * 500ms = 2 minutes)
    let attempts = 1

    const checkElement = () => {
        const element = document.getElementsByName(elementName)[0]

        if (element) {
            // Element found, invoke the callback
            callback()
        } else if (attempts < maxAttempts) {
            attempts++
            // Retry after 500ms if attempts are not exhausted
            setTimeout(checkElement, 500)
        }
    }

    // Start the initial check
    checkElement()
}

export function getLoginForm(): HTMLFormElement {
    return (
        document.querySelector("form#LoginForm") ?? // react-new & react-old
        document.querySelector("form#loginForm") ?? // react-oauth
        document.querySelector("div.pfx-login__form form")
    ) // ember
}

export function getLoginFormSubmitButton(): HTMLButtonElement {
    return getLoginForm()?.querySelector('button[type="submit"]')
}

export function getLoginFormInputElement(inputName: string): HTMLInputElement {
    return getLoginForm()
        .querySelectorAll("input")
        .values()
        .find(
            (input) =>
                input.id.toLowerCase().includes(inputName.toLowerCase()) ||
                input.name.toLowerCase().includes(inputName.toLowerCase())
        )
}

export function setPartitionQueryString(partition: string) {
    const url = new URL(window.location.href)
    url.searchParams.set("partition", partition)
    window.history.pushState({}, "", url)
}

export async function doLogin({ username, partition, password }: LoginData) {
    retryCheckLoginExists("username", () => {
        try {
            const inputValuesByName = {
                partition: partition,
                username: username,
                password: password
            }

            for (let [key, value] of Object.entries(inputValuesByName)) {
                const input = getLoginFormInputElement(key)
                input.focus()
                input.value = value
                input.dispatchEvent(new Event("input", { bubbles: true, cancelable: true }))
                input.blur()
            }

            setPartitionQueryString(partition)

            getLoginFormSubmitButton().click()
        } catch (err) {}
    })
}

export const isLoginEqual = (a: LoginData, b: LoginData) => {
    return (
        a.url === b.url &&
        a.partition === b.partition &&
        a.username === b.username &&
        a.password === b.password &&
        a.colour === b.colour &&
        a.unityUri === b.unityUri &&
        a.isArchived === b.isArchived &&
        a.isFavourite === b.isFavourite
    )
}
export const isLoginPartialEqual = (a: LoginData | PartialLogin, b: LoginData | PartialLogin) => {
    return a.url === b.url && a.partition === b.partition && a.username === b.username
}

export const checkDuplicateLogin = (logins: LoginData[]): any => {
    let conflict = undefined
    logins.forEach((item, index) => {
        logins.forEach((item2, index2) => {
            if (index !== index2 && isLoginPartialEqual(item, item2)) {
                conflict = {
                    original: item,
                    duplicate: item2
                }
            }
        })
    })
    return conflict // No duplicates found
}

export function insertBefore(newNode, existingNode) {
    existingNode.parentNode.insertBefore(newNode, existingNode)
}

export const getKey = (login: Login | PartialLogin) => {
    return login.url + login.username + login.partition
}

export function isEmptyObject(value: object): boolean {
    if (value === null || value === undefined) {
        return true
    }
    return typeof value === "object" && Object.keys(value).length === 0
}

export const DEFAULT_PASSWORD_LENGTH = 24

export function generateRandomPassword(length: number = DEFAULT_PASSWORD_LENGTH) {
    const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
    let password = ""

    for (let i = 0; i < length; i++) {
        const randomIndex = Math.floor(Math.random() * charset.length)
        password += charset.charAt(randomIndex)
    }

    return password
}

export const MIN_SAFE_PASSWORD_LENGTH = 8

export function passwordInsecure(password: string) {
    const insecurePatterns = ["password", "start123", "changeme", "change_m3_pl3ase"]
    return (
        (!!password && password.length < MIN_SAFE_PASSWORD_LENGTH) ||
        insecurePatterns.some((pattern) => password.toLowerCase().includes(pattern.toLowerCase()))
    )
}

export enum Page {
    LOGINS = "#logins",
    PREFERENCES = "#preferences",
    DEV_TOOLS = "#dev-tools",
    DEV_TOOLS_NAVBAR = "#dev-tools/navbar",
    BACKUP = "#backup"
}

export const deepClone = (objList: any[]) => {
    return objList.map((obj) => ({ ...obj }))
}

const gitGrepEscape = (value: string) => {
    return value.replace(/[.*+?^${}()\-"'|[\]\\]/g, "\\$&")
}

export const searchGitGrep = (searchTerm: string, searchSuffix: string | undefined | null = null) => {
    const encodedSearchValue = gitGrepEscape(searchTerm)
    const suffix = searchSuffix ? "+" + encodeURIComponent(searchSuffix) : ""
    window.open("https://gitgrep.pricefx.eu/search?q=" + encodedSearchValue + suffix, "_blank")
}

export const loginToClipboard = (login: LoginData) => {
    const isSimpleLogin = true
    let loginObj = login
    // remove null / empty  string values
    Object.keys(loginObj).forEach((key) => {
        if (loginObj[key] === null || loginObj[key] === undefined || loginObj[key] === "") {
            delete loginObj[key]
        }
    })
    const loginString = isSimpleLogin ? loginToYaml(loginObj) : loginToJson(loginObj)
    navigator.clipboard.writeText(loginString)
}

export const loginToYaml = (login: LoginData) => {
    return yaml.dump(login).trim()
}

export const loginToJson = (login: LoginData) => {
    return JSON.stringify(login, null, 2).trim()
}

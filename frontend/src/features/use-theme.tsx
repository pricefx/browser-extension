import { Storage } from "@plasmohq/storage"
import { useStorage } from "@plasmohq/storage/hook"
import { useEffect, useState } from "react"

import { setThemeStyle } from "@/features/theme-toggle"
import { Theme } from "@/lib/utils"
import { StorageKey } from "@/storage/keys"

const localStorage = new Storage({
    area: "local"
})
const useTheme = () => {
    const [themeStr] = useStorage({
        key: StorageKey.PrefTheme,
        instance: new Storage({
            area: "local"
        })
    })

    const getCurrentSystemTheme = () => window.matchMedia("(prefers-color-scheme: dark)").matches
    const [isSystemDarkTheme, setIsSystemDarkTheme] = useState(getCurrentSystemTheme())
    const [theme, setTheme] = useState<Theme>(isSystemDarkTheme ? Theme.Dark : Theme.Light)
    const [themePreference, setThemePreference] = useState<Theme>()
    const mqListener = (e) => {
        setIsSystemDarkTheme(e.matches)
    }

    useEffect(() => {
        localStorage.get(StorageKey.PrefTheme).then((themeStr) => {
            parseThemePreference(themeStr)
        })

        const darkThemeMq = window.matchMedia("(prefers-color-scheme: dark)")
        darkThemeMq.addEventListener("change", mqListener)
        return () => darkThemeMq.removeEventListener("change", mqListener)
    }, [])

    useEffect(() => {
        parseThemePreference(themeStr)
    }, [themeStr])

    function parseThemePreference(themeStr: string) {
        const theme = themeStr as Theme
        if (theme && theme !== Theme.System) {
            setThemeStyle(theme)
            setTheme(theme)
            setThemePreference(theme)
        } else {
            let systemTheme = isSystemDarkTheme ? Theme.Dark : Theme.Light
            setThemeStyle(systemTheme)
            setTheme(systemTheme)
            setThemePreference(Theme.System)
        }
    }

    return [theme, themePreference]
}
export default useTheme

import { Storage } from "@plasmohq/storage"
import { clsx } from "clsx"
import { Laptop, Moon, Sun } from "lucide-react"

import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import useTheme from "@/features/use-theme"
import { Theme } from "@/lib/utils"
import { StorageKey } from "@/storage/keys"

const localStorage = new Storage({
    area: "local"
})

const menuItemStyle = {
    light: "pbx-text-sky-600 pbx-bg-sky-200",
    dark: "pbx-text-sky-500 pbx-bg-sky-950",
    system: "pbx-text-sky-500 pbx-bg-sky-950"
    // "light": "pbx-text-gray-900 pbx-bg-gray-200",
    // "dark": "pbx-text-gray-100 pbx-bg-gray-900",
    // "system": "pbx-text-gray-100 pbx-bg-gray-900",
}

export const setThemeStyle = (theme: Theme) => {
    switch (theme) {
        case Theme.Light:
            document.body.classList.remove("dark")
            document.documentElement.setAttribute("data-color-mode", "light")
            break
        case Theme.Dark:
            document.body.classList.add("dark")
            document.documentElement.setAttribute("data-color-mode", "dark")
            break
    }
}

const ThemeToggle = (props) => {
    const [theme, themePreference] = useTheme()

    const setTheme = (newTheme: Theme) => {
        localStorage.set(StorageKey.PrefTheme, newTheme).then()
        switch (newTheme) {
            case Theme.Light:
                setThemeStyle(newTheme)
                break
            case Theme.Dark:
                setThemeStyle(newTheme)
                break
            case Theme.System:
                setThemeStyle(theme)
                break
        }
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" className={clsx("pbx-w-9 pbx-px-0", props.className)}>
                    <Sun className="pbx-rotate-0 pbx-scale-100 pbx-transition-all dark:pbx--rotate-90 dark:pbx-scale-0" />
                    <Moon className="pbx-absolute pbx-rotate-90 pbx-scale-0 pbx-transition-all dark:pbx-rotate-0 dark:pbx-scale-100" />
                    <span className="pbx-sr-only">Toggle theme</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuItem
                    onClick={() => setTheme(Theme.Light)}
                    className={themePreference === Theme.Light ? menuItemStyle[themePreference] : ""}>
                    <Sun className="icon-sm pbx-mr-2" />
                    <span>Light</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                    onClick={() => setTheme(Theme.Dark)}
                    className={themePreference === Theme.Dark ? menuItemStyle[themePreference] : ""}>
                    <Moon className="icon-sm pbx-mr-2" />
                    <span>Dark</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                    onClick={() => setTheme(Theme.System)}
                    className={themePreference === Theme.System ? menuItemStyle[themePreference] : ""}>
                    <Laptop className="icon-sm pbx-mr-2" />
                    <span>System</span>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
export default ThemeToggle

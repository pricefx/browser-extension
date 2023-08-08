import { useState } from "react"
import { Moon, Sun } from "lucide-react"

import { Button } from "@/components/ui/button"

const ThemeToggle_old = (props) => {
    const [isDarkTheme, setIsDarkTheme] = useState(false)
    const handleTheme = () => {
        if (isDarkTheme) {
            document.body.classList.remove("dark")
        } else {
            document.body.classList.add("dark")
        }
        setIsDarkTheme((x) => !x)
    }

    return (
        <Button variant={"ghost"} onClick={handleTheme} {...props}>
            {isDarkTheme ? (
                <>
                    {/*Light Theme*/}
                    <Sun className="h-5 w-5" />
                </>
            ) : (
                <>
                    {/*Dark Theme*/}
                    <Moon className="h-5 w-5" />
                </>
            )}
        </Button>
    )
}

export default ThemeToggle_old

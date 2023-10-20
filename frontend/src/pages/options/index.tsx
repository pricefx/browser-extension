// import {Page} from '@/popup'
import { Storage } from "@plasmohq/storage"

import { Toaster } from "@/components/ui/toast"
import { useToast } from "@/components/ui/use-toast"
import OptionsSidebar from "@/features/options-sidebar"
import DevTools from "@/pages/options/dev-tools/index"
import Logins from "@/pages/options/logins/index"
import Preferences from "@/pages/options/preferences"

import "@/style.css"
import { useEffect, useState } from "react"
import { DatabaseBackup, LogIn, Settings2, Zap } from "lucide-react"

import Backup from "@/pages/options/backup/index"

enum Page {
    LOGINS = "#logins",
    PREFERENCES = "#preferences",
    DEV_TOOLS = "#dev-tools",
    BACKUP = "#backup"
}

//
const defaultNavigation = Page.LOGINS

const navigation = [
    { name: "Logins", href: Page.LOGINS, icon: LogIn, current: true },
    { name: "Preferences", href: Page.PREFERENCES, icon: Settings2, current: false },
    { name: "Dev Tools", href: Page.DEV_TOOLS, icon: Zap, current: false },
    { name: "Backup / Restore", href: Page.BACKUP, icon: DatabaseBackup, current: false }
]

const sessionStorage = new Storage({
    area: "session"
})

const syncStorage = new Storage({
    area: "sync"
})

export const Container = ({ children }) => {
    return (
        <div className={"ml-52 xl:ml-72"}>
            <div
                className={
                    "mx-auto rounded-md bg-gradient-to-r from-gray-200 to-slate-100 px-2 py-4 xl:container dark:from-gray-800 dark:to-slate-900 xl:py-8"
                }>
                {children}
            </div>
        </div>
    )
}

const OptionsIndex = () => {
    const [page, setPage] = useState(window.location.hash || defaultNavigation)
    const [nav, setNav] = useState(navigation)
    const manifest = chrome.runtime.getManifest()
    const { toast } = useToast()

    const router = (page) => {
        switch (page) {
            case Page.LOGINS:
                return (
                    <Logins
                        sessionStorage={sessionStorage}
                        syncStorage={syncStorage}
                        toast={toast}
                        navigateToBackup={() => handleNav(Page.BACKUP)}
                    />
                )
            case Page.PREFERENCES:
                return <Preferences />
            case Page.DEV_TOOLS:
                return <DevTools />
            case Page.BACKUP:
                return (
                    <Backup
                        toast={toast}
                        sessionStorage={sessionStorage}
                        navigateToLogins={() => handleNav(Page.LOGINS)}
                    />
                )
            default:
                return <div>404</div>
        }
    }

    useEffect(() => {
        handleNav(page)
    }, [])

    useEffect(() => {
        let current = nav.find((item) => item.current)
        setPage(current.href)
        document.title = `${manifest.name} - ${current.name}`
    }, [nav])

    const handleNav = (href) => {
        setNav(
            nav.map((item) => {
                item.current = item.href === href
                return item
            })
        )
    }

    return (
        <>
            <Toaster />
            <OptionsSidebar navigation={nav} raiseNav={handleNav} version={manifest.version} page={page} />
            <div className={"mt-16 space-y-8"}>{router(page)}</div>
        </>
    )
}

export default OptionsIndex

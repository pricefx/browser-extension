// import {Page} from '@/popup'
import { Storage } from "@plasmohq/storage"

import { Toaster } from "@/components/ui/toast"
import { useToast } from "@/components/ui/use-toast"
import OptionsSidebar from "@/features/options-sidebar"
import DevTools from "@/pages/options/dev-tools/index"
import Logins from "@/pages/options/logins/index"
import Preferences from "@/pages/options/preferences"

import "@/style.css"
import React, { useEffect, useState } from "react"
import { DatabaseBackup, LogIn, Router, Settings2, Zap } from "lucide-react"

import { Page } from "@/lib/utils"
import Backup from "@/pages/options/backup/index"
import NavbarConfig from "@/pages/options/dev-tools/navbar-config"

const defaultNavigation = Page.LOGINS

const navigation = [
    { name: "Logins", href: Page.LOGINS, icon: LogIn, current: true, show: true },
    { name: "Preferences", href: Page.PREFERENCES, icon: Settings2, current: false, show: true },
    { name: "Dev Tools", href: Page.DEV_TOOLS, icon: Zap, current: false, show: true },
    { name: "NavBar Config", href: Page.DEV_TOOLS_NAVBAR, icon: Zap, current: false, show: false },
    { name: "Backup / Restore", href: Page.BACKUP, icon: DatabaseBackup, current: false, show: true }
]

const subNavs = [{ parent: Page.DEV_TOOLS, href: Page.DEV_TOOLS_NAVBAR }]

const sessionStorage = new Storage({
    area: "session"
})

const syncStorage = new Storage({
    area: "sync"
})

export const Container = ({ children }) => {
    return (
        <div className={"ml-72"}>
            <div
                className={
                    "container mx-auto rounded-md bg-gradient-to-r from-gray-200 to-slate-100 py-8 dark:from-gray-800 dark:to-slate-900"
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

    const Router = ({ page }) => {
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
                return <DevTools handleNav={handleNav} />
            case Page.DEV_TOOLS_NAVBAR:
                return <NavbarConfig handleNav={handleNav} />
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
        let currents = nav.filter((item) => item.current)
        if (currents.length === 1) {
            setPage(currents[0].href)
            document.title = `${manifest.name} - ${currents[0].name}`
        } else {
            let sub = currents.find((item) => !item.show)
            setPage(sub.href)
            document.title = `${manifest.name} - ${sub.name}`
        }
    }, [nav])

    const handleNav = (href) => {
        setNav(
            nav.map((item) => {
                let [page, subPage] = href.split("/")
                item.current = subPage ? item.href.split("/")[0] === page : item.href === href
                if (item.current) {
                    console.log("item", item)
                }
                if (subPage) {
                    setPage(item.href)
                }
                return item
            })
        )
    }

    return (
        <>
            <Toaster />
            <OptionsSidebar
                // navigation={nav}
                navigation={nav.filter((n) => n.show)}
                raiseNav={handleNav}
                version={manifest.version}
                page={page}
            />
            <div className={"mt-16 space-y-8"}>
                <Router page={page} />
            </div>
        </>
    )
}

export default OptionsIndex

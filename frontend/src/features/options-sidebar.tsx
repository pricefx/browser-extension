// @ts-ignore

import {Storage} from "@plasmohq/storage"
import {useEffect, useState} from "react"
import {clsx} from "clsx"
import wasted from "data-base64:/assets/wasted.png"
import boom from "data-base64:/assets/boom.png"
import logo from "data-base64:/assets/icon_grad_alt.png"
import {Radiation} from "lucide-react"

import {Badge} from "@/components/ui/badge"
import {Button} from "@/components/ui/button"
import {Progress} from "@/components/ui/progress"
import {Tooltip, TooltipContent, TooltipProvider, TooltipTrigger} from "@/components/ui/tooltip"
import ThemeToggle from "@/features/theme-toggle"
import {JIRA_PROJECT_URL} from "@/lib/defaults"
import {clearChunkedData} from "@/lib/storage"
import {round} from "@/lib/utils"
import {StorageKey} from "@/storage/keys"

const storageMax = chrome.storage.sync.QUOTA_BYTES || 102400

const OptionsSidebar = ({sessionStorage, syncStorage, navigation, raiseNav, version, page}) => {
    const [storageUsed, setStorageUsed] = useState<number>(0)
    const [bytesInUse, setBytesInUse] = useState<number>(0)
    const [isDev, setIsDev] = useState<boolean>(false)

    useEffect(() => {
        chrome.management.getSelf(({installType}) => {
            setIsDev(installType === "development")
        })
    }, [])

    useEffect(() => {
        chrome.storage.sync.getBytesInUse(null, function (bytesInUse) {
            if (bytesInUse || bytesInUse === 0) {
                setBytesInUse(bytesInUse)
                setStorageUsed((bytesInUse / storageMax) * 100)
            }
        })
    }, [page])

    const handleNukeVault = async () => {
        // clear chrome sync storage
        await syncStorage.clear()
        // clear all session storage
        await sessionStorage.clear()

        document.body.innerHTML = `<div class="pbx-flex pbx-flex-col pbx-items-center pbx-justify-center pbx-h-screen pbx-w-screen">
            <img src="${wasted}" class="pbx-h-96 pbx-w-auto" />`
        setTimeout(() => {
            window.location.hash = ""
            window.location.reload()
        }, 2000)
    }

    return (
        <div>
            <div className="pbx-fixed pbx-inset-y-0 pbx-z-50 pbx-flex pbx-w-52 pbx-flex-col xl:pbx-w-72">
                <div
                    className="pbx-flex pbx-grow pbx-flex-col pbx-gap-y-8 pbx-overflow-y-auto pbx-bg-gray-300 pbx-px-6 dark:pbx-bg-gray-900">
                    <div className="pbx-flex pbx-h-20 shrink-0 pbx-items-end pbx-space-x-2">
                        <img className="pbx-h-10 pbx-w-auto" src={logo} alt="Pfx"/>
                        <Badge variant={"outlineFaded"} className="">
                            {version}
                        </Badge>
                    </div>
                    <nav className="pbx-flex pbx-flex-1 pbx-flex-col">
                        <ul role="list" className="pbx-flex pbx-flex-1 pbx-flex-col pbx-gap-y-7">
                            <li>
                                <ul role="list" className="pbx--mx-2 pbx-space-y-1">
                                    {navigation.map((item) => (
                                        <li key={item.name}>
                                            <a
                                                href={item.href}
                                                onClick={() => raiseNav(item.href)}
                                                className={clsx(
                                                    item.current
                                                        ? "dark:pbx-bg-gray-800 pbx-bg-gray-400 dark:pbx-text-white"
                                                        : "dark:pbx-text-gray-400 pbx-text-gray-600 hover:dark:pbx-text-white hover:pbx-text-black hover:dark:pbx-border-gray-800 hover:pbx-border-gray-400",
                                                    "group pbx-flex pbx-gap-x-3 pbx-rounded-md pbx-p-2 pbx-text-sm pbx-leading-6 pbx-font-semibold pbx-border-2 pbx-border-transparent"
                                                )}>
                                                <item.icon className="icon-lg shrink-0" aria-hidden="true"/>
                                                {item.name}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </li>
                            <li className="pbx--mx-6 pbx-mt-auto">
                                <div className="pbx-m-4">
                                    <div className="pbx-my-2 pbx-text-sm pbx-text-slate-500">Sync storage used</div>

                                    <TooltipProvider>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <div>
                                                    <Progress value={storageUsed} showValue={true}/>
                                                </div>
                                            </TooltipTrigger>
                                            <TooltipContent>
                                                <p>
                                                    {round(bytesInUse / 1024, 1)} / {storageMax / 1024} KB
                                                </p>
                                            </TooltipContent>
                                        </Tooltip>
                                    </TooltipProvider>
                                </div>
                                <div className="pbx-m-4 pbx-flex">
                                    <ThemeToggle className={""}/>
                                    <a href={JIRA_PROJECT_URL} target={"_blank"} className={"pbx-w-9 pbx-px-0"}>
                                        <Button variant={"ghost"} className={"pbx-w-9 pbx-px-0"}>
                                            <div className={"icon-md"}>
                                                <svg
                                                    className="pbx-fill-current"
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    viewBox="0 0 24 24">
                                                    <path
                                                        d="M11.571 11.513H0a5.218 5.218 0 0 0 5.232 5.215h2.13v2.057A5.215 5.215 0 0 0 12.575 24V12.518a1.005 1.005 0 0 0-1.005-1.005zm5.723-5.756H5.736a5.215 5.215 0 0 0 5.215 5.214h2.129v2.058a5.218 5.218 0 0 0 5.215 5.214V6.758a1.001 1.001 0 0 0-1.001-1.001zM23.013 0H11.455a5.215 5.215 0 0 0 5.215 5.215h2.129v2.057A5.215 5.215 0 0 0 24 12.483V1.005A1.001 1.001 0 0 0 23.013 0Z"/>
                                                </svg>
                                            </div>
                                        </Button>
                                    </a>
                                    <a
                                        href={
                                            "https://teams.microsoft.com/l/channel/19%3a570f584e1fd84b26ad7d49a5d2767be6%40thread.skype/Pricefx%2520Browser%2520Extension?groupId=bc33397e-dcbb-492b-8726-9322ddbcf35e&tenantId=7894512c-f554-4de4-bff2-dec418150d4c"
                                        }
                                        target={"_blank"}
                                        className={"pbx-w-9 pbx-px-0"}>
                                        <Button variant={"ghost"} className={"pbx-w-9 pbx-px-0"}>
                                            <div className={"icon-lg"}>
                                                <svg
                                                    className="pbx-fill-current"
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    viewBox="0 0 24 24">
                                                    <path
                                                        d="M19.19 8.77q-.46 0-.86-.17-.39-.17-.69-.47-.3-.3-.47-.69-.17-.4-.17-.86 0-.45.17-.85.17-.4.47-.69.3-.3.69-.47.4-.18.86-.17.45-.01.85.17.4.17.7.47.29.29.47.69.17.4.17.85 0 .46-.17.86-.17.39-.47.69-.3.3-.7.47-.4.17-.85.17m0-3.12q-.39 0-.69.27-.25.27-.25.66t.25.67q.3.25.69.25.39 0 .66-.25.28-.25.28-.67 0-.39-.28-.66-.27-.27-.66-.27M22 10.33V15q0 .63-.24 1.2-.26.57-.67.99-.43.43-1 .67-.59.25-1.21.25-.38 0-.76-.11-.39-.07-.71-.25-.24.79-.71 1.44-.47.65-1.1 1.11-.63.46-1.39.7-.76.27-1.58.27-.96 0-1.81-.33-.82-.33-1.5-.94-.66-.57-1.09-1.36-.44-.8-.57-1.74H2.83q-.33 0-.59-.25-.24-.24-.24-.58V7.73q0-.34.24-.59.26-.24.59-.24H10q-.29-.6-.29-1.25 0-.61.23-1.15.22-.5.62-.92.4-.39.94-.62.5-.23 1.12-.23.61 0 1.14.23.53.23.93.62.4.42.62.92.23.54.23 1.15 0 .6-.23 1.14-.22.53-.62.92-.4.4-.93.63-.53.23-1.14.23-.15 0-.31-.02-.15-.02-.31-.05v.9h9.06q.39 0 .67.27.27.27.27.66M12.63 4q-.35 0-.63.11-.33.13-.56.36-.22.23-.35.53-.13.31-.13.65 0 .35.13.65.13.3.35.53.23.22.56.36.28.13.63.13.34 0 .64-.13.3-.14.53-.36.23-.23.36-.53.14-.3.14-.65 0-.34-.14-.65-.13-.3-.36-.53-.23-.23-.53-.36-.3-.11-.64-.11m-4.85 6.18h1.88V8.62H4.34v1.56h1.88v5h1.56m8.6 1.09v-5.62H12v5.42q0 .34-.24.58-.26.25-.59.25H8.92q.13.67.47 1.25.34.57.82.99.48.41 1.1.65.61.21 1.32.21.77 0 1.45-.27.68-.3 1.2-.81.51-.51.8-1.19.3-.68.3-1.46M20.75 15v-4.35h-3.12v5.71q.25.25.57.38.3.12.68.12.39 0 .73-.15.34-.15.59-.4.26-.25.4-.6.15-.34.15-.71Z"/>
                                                </svg>
                                            </div>
                                        </Button>
                                    </a>
                                    {isDev && (
                                        <TooltipProvider>
                                            <Tooltip>
                                                <TooltipTrigger asChild>
                                                    <Button
                                                        variant={"destructive"}
                                                        className={"pbx-ml-auto pbx-w-9 pbx-px-0"}
                                                        onClick={handleNukeVault}>
                                                        <Radiation className={"icon-md"}/>
                                                    </Button>
                                                </TooltipTrigger>
                                                <TooltipContent>
                                                    <p>Don't press the red button!</p>
                                                </TooltipContent>
                                            </Tooltip>
                                        </TooltipProvider>
                                    )}
                                </div>
                            </li>
                        </ul>
                    </nav>
                </div>
            </div>
        </div>
    )
}

export default OptionsSidebar

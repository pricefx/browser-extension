import { Storage } from "@plasmohq/storage"
import { useStorage } from "@plasmohq/storage/dist/hook"
import { SecureStorage } from "@plasmohq/storage/dist/secure"
import { useEffect, useState } from "react"
import { EyeOff, Star } from "lucide-react"

import { BackgroundMessage } from "@/background"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { decryptLogins, encryptAndSave } from "@/lib/storage"
import { getKey, isLoginEqual, isLoginPartialEqual, isWhiteOrEmpty } from "@/lib/utils"
import LoginRow from "@/pages/popup/components/LoginRow"
import { StorageKey } from "@/storage/keys"
import type { Login, PartialLogin } from "@/types/types"

const secureStorage = new SecureStorage()

const sessionStorage = new Storage({
    area: "session"
})
const localStorage = new Storage({
    area: "local"
})
const Home = ({ loginsFilter, syncStorage }) => {
    const [data, setData] = useState<Login[]>([])
    const [filteredData, setFilteredData] = useState<Login[]>([])
    const [favouriteData, setFavouriteData] = useState<Login[]>([])
    const [recentLogins, setRecentLogins] = useStorage<PartialLogin[]>(
        {
            key: StorageKey.RecentLogins,
            instance: localStorage
        },
        []
    )
    const [prefShowRecentLogins, setPrefShowRecentLogins] = useStorage(
        {
            key: StorageKey.PrefShowRecentLogins,
            instance: syncStorage
        },
        true
    )

    useEffect(() => {
        void init()
    }, [])

    useEffect(() => {
        if (data) {
            let filtered: Login[]
            if (loginsFilter) {
                let lowerCaseFilter = loginsFilter.toLowerCase()
                filtered = data.filter((l) => {
                    return (
                        l.partition.toLowerCase().includes(lowerCaseFilter) ||
                        l.username.toLowerCase().includes(lowerCaseFilter) ||
                        l.url.toLowerCase().includes(lowerCaseFilter)
                    )
                })
            } else {
                filtered = data
            }
            setFilteredData(filtered)
            setFavouriteData(filtered.filter((l) => l.isFavourite))
        }
    }, [data, loginsFilter])

    // ensure recent logins are always in sync with stored logins - eg: in case of deleted login
    useEffect(() => {
        if (data && data.length > 0) {
            function intersectArrays(storedLogins, recentLogins) {
                return recentLogins.filter((recentLogin) =>
                    storedLogins.some((storedLogin) =>
                        ["url", "username", "partition"].every((prop) => storedLogin[prop] === recentLogin[prop])
                    )
                )
            }

            void setRecentLogins((prev) => intersectArrays(data, prev))
        }
    }, [data])

    const init = async () => {
        let password = await sessionStorage.get(StorageKey.MasterPassword)
        if (password) {
            let storedDatastoredData = await decryptLogins(password, secureStorage)
            setData(storedDatastoredData.filter((l) => !l.isArchived))
        }
    }

    const handleLoginLaunch = async (login: Login) => {
        await setRecentLogins((prev) => {
            let recent = prev.filter(
                (l) => l.url !== login.url || l.username !== login.username || l.partition !== login.partition
            )
            recent.unshift(login)
            recent = recent.slice(0, 3)
            recent = recent.map((l) => ({ url: l.url, partition: l.partition, username: l.username, colour: l.colour }))
            return recent.slice(0, 3)
        })

        // This might look redundant, but it's because recent logins are stored as partial logins because they are persisted in local storage (so password is not stored)
        const loginData = data.find((l) => isLoginPartialEqual(l, login))

        await chrome.runtime.sendMessage({ message: BackgroundMessage.LAUNCH_NEW_WINDOW, data: loginData })
        window.close()
    }

    const handleFavourite = (e, login) => {
        e.stopPropagation()
        let newData = data.map((l) => {
            if (isLoginPartialEqual(l, login)) {
                return {
                    ...l,
                    isFavourite: !l.isFavourite
                }
            } else {
                return l
            }
        })
        void encryptSave(newData)
    }

    const encryptSave = async (data: Login[]) => {
        let password
        try {
            password = await sessionStorage.get(StorageKey.MasterPassword)
        } catch (e) {}

        if (password) {
            await encryptAndSave(password, secureStorage, data, () => {
                init()
            })
        }
    }

    return (
        <div className={"h-40 w-full"}>
            <Separator />
            {favouriteData?.length > 0 && (
                <>
                    <span className={"ml-4 text-base text-slate-500"}>Favourites</span>
                    <Separator />
                </>
            )}
            {favouriteData?.length > 0 && (
                <>
                    {favouriteData.map((l) => (
                        <LoginRow
                            key={getKey(l) + "favouriteData"}
                            login={l}
                            handleLoginLaunch={handleLoginLaunch}
                            handleFavourite={handleFavourite}
                        />
                    ))}
                </>
            )}
            <Separator />
            {prefShowRecentLogins && !loginsFilter && (
                <>
                    <div className={"flex items-center"}>
                        <span className={"ml-4 text-base text-slate-500"}>Recents</span>
                        <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button
                                        size={"xs"}
                                        variant={"ghost"}
                                        className={"text-slate-500"}
                                        onClick={() => setPrefShowRecentLogins(false)}>
                                        <EyeOff className={"h-4 w-4"} />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent side={"bottom"}>
                                    <p>Hide Recent Logins</p>
                                </TooltipContent>
                            </Tooltip>
                        </TooltipProvider>
                    </div>
                    <Separator />
                </>
            )}
            {recentLogins?.length > 0 && !loginsFilter && prefShowRecentLogins && (
                <>
                    {recentLogins.map((l) => (
                        <LoginRow
                            key={getKey(l) + "recentLogins"}
                            login={l}
                            handleLoginLaunch={handleLoginLaunch}
                            handleFavourite={handleFavourite}
                        />
                    ))}
                </>
            )}
            <Separator />
            <span className={"ml-4 text-base text-slate-500"}>All Logins</span>
            <Separator />
            {filteredData.map((l) => (
                <LoginRow
                    key={getKey(l) + "filteredData"}
                    login={l}
                    handleLoginLaunch={handleLoginLaunch}
                    handleFavourite={handleFavourite}
                />
            ))}
        </div>
    )
}

export default Home

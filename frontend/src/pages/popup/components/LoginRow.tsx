import { clsx } from "clsx"
import { Star } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { isWhiteOrEmpty } from "@/lib/utils"

const LoginRow = ({ login, handleLoginLaunch, handleFavourite }) => {
    return (
        <div
            key={login.url + login.username + login.partition}
            className={
                "group grid cursor-pointer grid-cols-7 items-center gap-4 py-1 text-sm hover:bg-slate-200 hover:dark:bg-slate-900"
            }
            onClick={() => handleLoginLaunch(login)}>
            <Button
                size={"xs"}
                variant={"ghost"}
                className={clsx(
                    " col-span-1 invisible text-slate-500 hover:text-amber-500 group-hover:visible",
                    login.isFavourite && "visible text-amber-500"
                )}
                onClick={(e) => handleFavourite(e, login)}>
                <div className={"flex justify-center"}>
                    <Star className={"h-5 w-5"} />
                </div>
            </Button>
            <div
                className={clsx("col-span-3 mx-auto text-center", {
                    "w-48": login.partition.length > 28
                })}>
                <Badge
                    variant={"outline"}
                    className={clsx("mr-2 border-0 text-white text-sm text-center min-w-[6rem] justify-center ", {
                        "text-xxs": login.partition.length > 20,
                        "block truncate": login.partition.length > 28,
                        "text-foreground": isWhiteOrEmpty(login.colour)
                    })}
                    style={{
                        backgroundColor: isWhiteOrEmpty(login.colour) ? undefined : login.colour
                    }}>
                    {login.partition}
                </Badge>
            </div>
            <div className={"col-span-3"}>{login.username}</div>
        </div>
    )
}

export default LoginRow

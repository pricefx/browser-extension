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
                "group pbx-grid pbx-cursor-pointer pbx-grid-cols-7 pbx-items-center pbx-gap-4 pbx-py-1 pbx-text-sm hover:pbx-bg-slate-200 hover:dark:pbx-bg-slate-900"
            }
            onClick={() => handleLoginLaunch(login)}>
            <Button
                size={"xs"}
                variant={"ghost"}
                className={clsx(
                    " pbx-col-span-1 pbx-invisible pbx-text-slate-500 hover:pbx-text-amber-500 pbx-group-hover:pbx-visible",
                    login.isFavourite && "pbx-visible pbx-text-amber-500"
                )}
                onClick={(e) => handleFavourite(e, login)}>
                <div className={"pbx-flex pbx-justify-center"}>
                    <Star className={"icon-md"} />
                </div>
            </Button>
            <div
                className={clsx("pbx-col-span-3 pbx-mx-auto pbx-text-center", {
                    "pbx-w-48": login.partition.length > 28
                })}>
                <Badge
                    variant={"outline"}
                    className={clsx(
                        "pbx-mr-2 pbx-border-0 pbx-text-white pbx-text-sm pbx-text-center pbx-min-w-[6rem] pbx-justify-center ",
                        {
                            "pbx-text-xxs": login.partition.length > 20,
                            "pbx-block pbx-truncate": login.partition.length > 28,
                            "pbx-text-foreground": isWhiteOrEmpty(login.colour)
                        }
                    )}
                    style={{
                        backgroundColor: isWhiteOrEmpty(login.colour) ? undefined : login.colour
                    }}>
                    {login.partition}
                </Badge>
            </div>
            <div className={"pbx-col-span-3 pbx-overflow-hidden pbx-text-ellipsis"}>{login.username}</div>
        </div>
    )
}

export default LoginRow

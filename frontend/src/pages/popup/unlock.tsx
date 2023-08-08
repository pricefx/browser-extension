import { useEffect, useState } from "react"
import { clsx } from "clsx"
import logo from "data-base64:/assets/icon_grad_alt.png"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const PARTITIONS_PAGE = "partitions"

const Unlock = ({ isUnlockError, handleUnlock, forgotPassword }) => {
    const [password, setPassword] = useState("")
    const [version, setVersion] = useState("v?.?.?")

    useEffect(() => {
        setVersion(`v${chrome.runtime.getManifest().version}`)
    }, [])

    return (
        <>
            <div className={"mx-auto mb-8 mt-20 h-40 w-32"}>
                <div className={"absolute mx-auto my-8 flex w-24 items-center justify-center"}>
                    <img src={logo} alt={"pfx logo"} />
                    <Badge variant={"outline"} className="absolute -bottom-2 ml-8">
                        {version}
                    </Badge>
                </div>
            </div>
            <div className={"my-12 flex justify-center text-2xl font-bold"}>Enter your password</div>
            <div className={"mx-auto w-72 p-4"}>
                <form onSubmit={(e) => handleUnlock(e, password)}>
                    <Input
                        className={clsx("font-semibold", { "border-red-500": isUnlockError })}
                        autoFocus
                        type={"password"}
                        placeholder={"Password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                    <div className={"mx-auto my-0 flex items-center justify-center p-0"}>
                        <Button
                            className={"my-2 font-semibold text-gray-600 hover:bg-transparent"}
                            type={"button"}
                            variant={"ghost"}
                            size="sm"
                            onClick={forgotPassword}>
                            Forgot password
                        </Button>
                    </div>
                    <Button className={"my-4 w-full transition-all duration-500"} type={"submit"} variant={"gradient"}>
                        Unlock
                    </Button>
                </form>
            </div>
        </>
    )
}

export default Unlock

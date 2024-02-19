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
            <div className={"pbx-mx-auto pbx-mb-8 pbx-mt-20 pbx-h-40 pbx-w-32"}>
                <div className={"pbx-absolute pbx-mx-auto pbx-my-8 pbx-flex pbx-w-24 pbx-items-center pbx-justify-center"}>
                    <img src={logo} alt={"pfx logo"} />
                    <Badge variant={"outline"} className="pbx-absolute pbx--bottom-2 pbx-ml-8">
                        {version}
                    </Badge>
                </div>
            </div>
            <div className={"pbx-my-12 pbx-flex pbx-justify-center pbx-text-2xl pbx-font-bold"}>Enter your password</div>
            <div className={"pbx-mx-auto pbx-w-72 pbx-p-4"}>
                <form onSubmit={(e) => handleUnlock(e, password)}>
                    <Input
                        className={clsx("pbx-font-semibold", { "pbx-border-red-500": isUnlockError })}
                        autoFocus
                        type={"password"}
                        placeholder={"Password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                    <div className={"pbx-mx-auto pbx-my-0 pbx-flex pbx-items-center pbx-justify-center pbx-p-0"}>
                        <Button
                            className={"pbx-my-2 pbx-font-semibold pbx-text-gray-600 hover:pbx-bg-transparent"}
                            type={"button"}
                            variant={"ghost"}
                            size="sm"
                            onClick={forgotPassword}>
                            Forgot password
                        </Button>
                    </div>
                    <Button className={"pbx-my-4 pbx-w-full pbx-transition-all pbx-duration-500"} type={"submit"} variant={"gradient"}>
                        Unlock
                    </Button>
                </form>
            </div>
        </>
    )
}

export default Unlock

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import Code from "@/features/Code"
import { clearChunkedData } from "@/lib/storage"
import { StorageKey } from "@/storage/keys"

const confirmationInput = "RESET"

const Forgot = () => {
    const [confirmInput, setConfirmInput] = useState("")
    const deleteLogins = async (e) => {
        e.preventDefault()
        clearChunkedData([StorageKey.ChunkKeys])
        void chrome.tabs.create({ url: "/options.html" })
    }

    return (
        <div className={"w-full"}>
            <div className={"flex h-full flex-col items-center justify-center p-8 text-sm"}>
                <p>Unfortunately it is not possible to recover your encrypted credentials without your password.</p>
                <br />
                <p>
                    To permanently clear your saved partitions enter{" "}
                    <Code className={"bg-foreground/20"} onClick={() => setConfirmInput("RESET")}>
                        RESET
                    </Code>{" "}
                    below.
                </p>
                <form className={"mt-8 flex w-full flex-col gap-4"} onSubmit={deleteLogins}>
                    <Input
                        autoFocus
                        type={"text"}
                        value={confirmInput}
                        onChange={(e) => setConfirmInput(e.target.value)}
                    />
                    <Button
                        className={"w-full"}
                        variant={"destructive"}
                        disabled={confirmInput !== confirmationInput}
                        type={"submit"}>
                        Confirm
                    </Button>
                </form>
            </div>
        </div>
    )
}

export default Forgot

import React, { type FormEvent, useEffect, useState } from "react"

import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import Spinner from "@/features/spinner"
import { DEFAULT_PASSWORD_LENGTH, MIN_SAFE_PASSWORD_LENGTH, generateRandomPassword } from "@/lib/utils"

const PasswordUpdateDialog = ({ open, setOpen, confirmAction }) => {
    const [isSubmitted, setIsSubmitted] = useState<boolean>(false)
    const [password, setPassword] = useState("")
    const [pwLength, setPwLength] = useState([DEFAULT_PASSWORD_LENGTH])

    useEffect(() => {
        if (!open) {
            setPassword(generateRandomPassword(pwLength[0]))
            setPwLength([DEFAULT_PASSWORD_LENGTH])
        }
    }, [open])
    useEffect(() => {
        setPassword(generateRandomPassword(pwLength[0]))
    }, [pwLength])

    const handleConfirmation = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setIsSubmitted(true)
        confirmAction({
            newPassword: password
        }).then(() => setIsSubmitted(false))
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="sm:max-w-[425px]">
                {isSubmitted ? (
                    <div className={"flex flex-row"}>
                        <Spinner />
                        <span className={"mx-2"}>Saving you a whole bunch of clicks...</span>
                    </div>
                ) : (
                    <>
                        <DialogHeader>
                            <DialogTitle>Update Password</DialogTitle>
                            <DialogDescription>Updates password in partition and saves back to vault</DialogDescription>
                        </DialogHeader>
                        <form id="updatePassword" onSubmit={handleConfirmation}>
                            <div className="grid gap-4 py-4">
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="password" className="text-right">
                                        Password
                                    </Label>
                                    <Input
                                        id="password"
                                        type={"text"}
                                        className="col-span-3"
                                        onChange={(e) => setPassword(e.target.value)}
                                        value={password}
                                    />
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="pw-length" className="text-right">
                                        Length:
                                        <span className="ml-2">{pwLength}</span>
                                    </Label>
                                    <Slider
                                        defaultValue={[DEFAULT_PASSWORD_LENGTH]}
                                        min={MIN_SAFE_PASSWORD_LENGTH}
                                        max={96}
                                        step={1}
                                        value={pwLength}
                                        onValueChange={setPwLength}
                                        className="col-span-3"
                                    />
                                </div>
                            </div>
                        </form>
                        <DialogFooter>
                            <Button type={"submit"} form="updatePassword">
                                Update
                            </Button>
                        </DialogFooter>
                    </>
                )}
            </DialogContent>
        </Dialog>
    )
}

export default PasswordUpdateDialog

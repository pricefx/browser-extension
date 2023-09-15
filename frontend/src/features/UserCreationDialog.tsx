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
import { DEFAULT_PASSWORD_LENGTH, generateRandomPassword } from "@/lib/utils"

const defaultPasswordLength = [24]
const UserCreationDialog = ({ open, setOpen, confirmAction }) => {
    const [email, setEmail] = useState("")
    const [username, setUsername] = useState("")
    const [password, setPassword] = useState("")
    const [pwLength, setPwLength] = useState(defaultPasswordLength)
    const [isSubmitted, setIsSubmitted] = useState<boolean>(false)

    useEffect(() => {
        if (!open) {
            setEmail("")
            setUsername("")
            setPassword(generateRandomPassword(pwLength[0]))
            setPwLength(defaultPasswordLength)
        }
    }, [open])

    useEffect(() => {
        setPassword(generateRandomPassword(pwLength[0]))
    }, [pwLength])

    useEffect(() => {
        setUsername(email.split("@")[0])
    }, [email])

    const handleConfirmation = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setIsSubmitted(true)
        const newUserLogin = {
            newUserEmail: email,
            newUserName: username,
            password: password
        }
        confirmAction(newUserLogin).then(() => setIsSubmitted(false))
        //setOpen(false) making callback completion do close.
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
                            <DialogTitle>Create Admin User</DialogTitle>
                            <DialogDescription>
                                <ul>
                                    <li>Creates a new admin user on the partition.</li>
                                    <li>Applies all available Business Roles.</li>
                                    <li>Copies new user credentials to the clipboard.</li>
                                </ul>
                            </DialogDescription>
                        </DialogHeader>
                        <form id="createUser" onSubmit={handleConfirmation}>
                            <div className="grid gap-4 py-4">
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="name" className="text-right">
                                        Email
                                    </Label>
                                    <Input
                                        id="email"
                                        type={"text"}
                                        className="col-span-3"
                                        onChange={(e) => setEmail(e.target.value)}
                                        value={email}
                                    />
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="username" className="text-right">
                                        Username
                                    </Label>
                                    <Input
                                        id="username"
                                        type={"text"}
                                        className="col-span-3"
                                        onChange={(e) => setUsername(e.target.value)}
                                        value={username}
                                    />
                                </div>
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
                                        min={8}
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
                            <Button type={"submit"} form="createUser">
                                Create
                            </Button>
                        </DialogFooter>
                    </>
                )}
            </DialogContent>
        </Dialog>
    )
}

export default UserCreationDialog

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
import { generateRandomPassword } from "@/lib/utils"
import is from "@sindresorhus/is";
import boolean = is.boolean;

const defaultPasswordLength = [24]
const PasswordDialog = ({ open, setOpen, confirmAction, selectedRowData }) => {
    const [email, setEmail] = useState("")
    const [username, setUsername] = useState("")
    const [password, setPassword] = useState("")
    const [pwLength, setPwLength] = useState(defaultPasswordLength)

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
        const newUserLogin = {
            url: selectedRowData.url,
            partition: selectedRowData.partition,
            username,
            password,
            email,
        }
        confirmAction(newUserLogin)
        setOpen(false)
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="sm:max-w-[425px]">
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
                                defaultValue={[24]}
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
                    <Button
                        type={"submit"}
                        form="createUser"
                    >Create</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

export default PasswordDialog

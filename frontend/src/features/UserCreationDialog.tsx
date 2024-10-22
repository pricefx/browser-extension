import React, { type FormEvent, useEffect, useState } from "react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import Spinner from "@/features/spinner"
import { DEFAULT_PASSWORD_LENGTH, MIN_SAFE_PASSWORD_LENGTH, generateRandomPassword } from "@/lib/utils"

const UserCreationDialog = ({ open, setOpen, confirmAction }) => {
    const [email, setEmail] = useState("")
    const [username, setUsername] = useState("")
    const [password, setPassword] = useState("")
    const [pwLength, setPwLength] = useState([DEFAULT_PASSWORD_LENGTH])
    const [isSubmitted, setIsSubmitted] = useState<boolean>(false)
    const [forceCreateUser, setForceCreateUser] = useState<boolean>(true)

    useEffect(() => {
        if (!open) {
            setEmail("")
            setUsername("")
            setPassword(generateRandomPassword(pwLength[0]))
            setPwLength([DEFAULT_PASSWORD_LENGTH])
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
            password,
            force: forceCreateUser
        }
        confirmAction(newUserLogin).then(() => setIsSubmitted(false))
        //setOpen(false) making callback completion do close.
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="sm:pbx-max-w-[425px]">
                {isSubmitted ? (
                    <div className={"pbx-flex pbx-flex-row"}>
                        <Spinner />
                        <span className={"pbx-mx-2"}>Saving you a whole bunch of clicks...</span>
                    </div>
                ) : (
                    <>
                        <DialogHeader>
                            <DialogTitle>Create Admin User</DialogTitle>
                            <ul>
                                <li>Creates a new admin user on the partition.</li>
                                <li>Applies all available Business Roles.</li>
                                <li>Copies new user credentials to the clipboard.</li>
                            </ul>
                        </DialogHeader>
                        <form id="createUser" onSubmit={handleConfirmation}>
                            <div className="pbx-grid pbx-gap-4 pbx-py-4">
                                <div className="pbx-grid pbx-grid-cols-4 pbx-items-center pbx-gap-4">
                                    <Label htmlFor="name" className="pbx-text-right">
                                        Email
                                    </Label>
                                    <Input
                                        id="email"
                                        type={"text"}
                                        className="pbx-col-span-3"
                                        onChange={(e) => setEmail(e.target.value)}
                                        value={email}
                                    />
                                </div>
                                <div className="pbx-grid pbx-grid-cols-4 pbx-items-center pbx-gap-4">
                                    <Label htmlFor="username" className="pbx-text-right">
                                        Username
                                    </Label>
                                    <Input
                                        id="username"
                                        type={"text"}
                                        className="pbx-col-span-3"
                                        onChange={(e) => setUsername(e.target.value)}
                                        value={username}
                                    />
                                </div>
                                <div className="pbx-grid pbx-grid-cols-4 pbx-items-center pbx-gap-4">
                                    <Label htmlFor="password" className="pbx-text-right">
                                        Password
                                    </Label>
                                    <Input
                                        id="password"
                                        type={"text"}
                                        className="pbx-col-span-3"
                                        onChange={(e) => setPassword(e.target.value)}
                                        value={password}
                                    />
                                </div>
                                <div className="pbx-grid pbx-grid-cols-4 pbx-items-center pbx-gap-4">
                                    <Label htmlFor="pw-length" className="pbx-text-right">
                                        Length:
                                        <span className="pbx-ml-2">{pwLength}</span>
                                    </Label>
                                    <Slider
                                        defaultValue={[DEFAULT_PASSWORD_LENGTH]}
                                        min={MIN_SAFE_PASSWORD_LENGTH}
                                        max={96}
                                        step={1}
                                        value={pwLength}
                                        onValueChange={setPwLength}
                                        className="pbx-col-span-3"
                                    />
                                </div>
                                <div className="pbx-flex pbx-items-center pbx-space-x-2">
                                    <Checkbox
                                        id="force-create-user"
                                        onCheckedChange={(checked) => setForceCreateUser(checked === true)}
                                        checked={forceCreateUser}
                                    />
                                    <label
                                        htmlFor="force-create-user"
                                        className="pbx-text-sm pbx-font-medium pbx-leading-none pbx-peer-disabled:pbx-cursor-not-allowed pbx-peer-disabled:pbx-opacity-70">
                                        Force (overwrite if user exists)
                                    </label>
                                </div>
                            </div>
                        </form>
                        <DialogFooter>
                            <Button type={"submit"} form="createUser" disabled={!email || !username || !password}>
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

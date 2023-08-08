import React, { useState } from "react"

import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { StorageKey } from "@/storage/keys"

const PasswordDialog = ({ hasConfirmPassword, sessionStorage, open, setOpen, description, confirmAction }) => {
    const [masterPasswordValue, setMasterPasswordValue] = useState("")
    const [masterPasswordConfirmValue, setMasterPasswordConfirmValue] = useState("")
    const passwordValid = () => {
        if (hasConfirmPassword) {
            return masterPasswordValue !== "" && masterPasswordValue === masterPasswordConfirmValue
        } else {
            return masterPasswordValue !== ""
        }
    }

    const handleConfirmation = async () => {
        await sessionStorage.set(StorageKey.MasterPassword, masterPasswordValue)
        confirmAction()
        setMasterPasswordValue("")
        setMasterPasswordConfirmValue("")
        setOpen(false)
    }

    return (
        <AlertDialog open={open} onOpenChange={setOpen}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Enter your password</AlertDialogTitle>
                    <AlertDialogDescription>{description}</AlertDialogDescription>
                </AlertDialogHeader>
                <div className={"flex flex-col gap-2"}>
                    <Input
                        autoFocus
                        type={"password"}
                        onChange={(e) => setMasterPasswordValue(e.target.value)}
                        value={masterPasswordValue}
                        placeholder={"Password"}
                    />
                    {hasConfirmPassword && (
                        <Input
                            type={"password"}
                            onChange={(e) => setMasterPasswordConfirmValue(e.target.value)}
                            value={masterPasswordConfirmValue}
                            placeholder={"Confirm Password"}
                        />
                    )}
                </div>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <Button
                        variant={"gradient"}
                        className={"w-32"}
                        onClick={handleConfirmation}
                        disabled={!passwordValid()}>
                        Confirm
                    </Button>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )
}

export default PasswordDialog

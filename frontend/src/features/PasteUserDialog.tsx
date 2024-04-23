import React, { type FormEvent, useEffect, useState } from "react"
import * as yaml from "js-yaml"

import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { checkDuplicateLogin, isEmptyObject } from "@/lib/utils"

const requiredFields = ["url", "username", "partition", "password"]
const PasswordDialog = ({ open, setOpen, confirmAction, logins }) => {
    const [textarea, setTextarea] = useState("")
    const [parseError, setParseError] = useState("")

    useEffect(() => {
        if (!open) {
            setTextarea("")
        }
    }, [open])

    const handleConfirmation = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        let trimmed = textarea.startsWith(",") ? textarea.substring(1) : textarea
        trimmed = trimmed.endsWith(",") ? trimmed.substring(0, trimmed.length - 1) : trimmed

        let parsed
        try {
            parsed = JSON.parse(trimmed)
        } catch (e) {
            // if json parse fails try to parse as yaml
            try {
                parsed = yaml.load(trimmed)
            } catch (e) {}
        }

        if (parsed) {
            let errors = []
            requiredFields.forEach((field) => {
                if (!parsed[field]) {
                    errors.push(field)
                }
            })
            if (errors.length > 0) {
                setParseError("Missing required fields: " + errors.join(", "))
            } else {
                let changedLogins = [...logins, parsed]
                const duplicateLogin = checkDuplicateLogin(changedLogins)
                if (!isEmptyObject(duplicateLogin)) {
                    setParseError(
                        "Duplicate login: " +
                            duplicateLogin.duplicate.username +
                            ", " +
                            duplicateLogin.duplicate.url +
                            ", " +
                            duplicateLogin.duplicate.partition
                    )
                } else {
                    confirmAction(changedLogins)
                    setOpen(false)
                }
            }
        } else {
            setParseError("Could not parse input")
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="sm:pbx-max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Paste Login</DialogTitle>
                    <DialogDescription>Paste json or yaml below to create a new login</DialogDescription>
                </DialogHeader>
                <form id="createUser" onSubmit={handleConfirmation}>
                    <div className="pbx-grid pbx-gap-4 pbx-py-4">
                        <Textarea
                            rows={7}
                            onChange={(e) => setTextarea(e.target.value)}
                            value={textarea}
                            className={parseError ? "pbx-border-red-500" : ""}
                            onClick={() => setParseError("")}
                        />
                    </div>
                </form>
                <DialogFooter>
                    <span className={"pbx-mr-auto pbx-text-base pbx-font-semibold pbx-text-red-500"}>{parseError}</span>
                    <Button type={"submit"} form="createUser">
                        Create
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

export default PasswordDialog

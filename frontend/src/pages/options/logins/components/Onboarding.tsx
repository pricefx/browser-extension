import { useState } from "react"
import { DatabaseBackup, Rocket, Sparkles } from "lucide-react"

import { Button } from "@/components/ui/button"
import PasswordDialog from "@/features/PasswordDialog"
import { Container } from "@/pages/options"

const cardStyle =
    "w-1/2 max-w-sm cursor-pointer items-center gap-1 rounded-md border border-slate-400 p-8 hover:border-foreground dark:border-slate-500 hover:dark:border-foreground"
const cardItemStyle =
    "mr-8 flex items-center justify-start space-x-4 text-xl font-semibold text-accent-foreground group-hover:text-foreground"
const Onboarding = ({ init, sessionStorage, navigateToBackup }) => {
    const [passwordModalOpen, setPasswordModalOpen] = useState(false)
    return (
        <>
            <PasswordDialog
                open={passwordModalOpen}
                setOpen={setPasswordModalOpen}
                hasConfirmPassword={true}
                description={
                    "Create a password to secure your vault. You will need to enter it every time you restart your browser."
                }
                confirmAction={init}
                sessionStorage={sessionStorage}
            />
            <Container>
                <div className="my-8 flex items-center justify-center gap-8">
                    <div className={cardStyle} onClick={() => setPasswordModalOpen(true)}>
                        <div className={cardItemStyle}>
                            <Rocket className={"mr-1 text-pricefx-blue"} />
                            <span>Create new Vault</span>
                        </div>
                        <div className={"mt-2 text-left text-sm text-slate-500"}>
                            Create a new vault password, then start adding your logins
                        </div>
                    </div>
                    <div className={cardStyle} onClick={navigateToBackup}>
                        <div className={cardItemStyle}>
                            <DatabaseBackup className={"mr-1 text-pricefx-orange"} />
                            <span>Restore From Backup</span>
                        </div>
                        <div className={"mt-2 text-left text-sm text-slate-500"}>
                            Upload your encrypted backup or json data to restore your vault
                        </div>
                    </div>
                </div>
            </Container>
        </>
    )
}

export default Onboarding

import { useState } from "react"
import { DatabaseBackup, Rocket } from "lucide-react"

import PasswordDialog from "@/features/PasswordDialog"
import { Container } from "@/pages/options"

const cardStyle =
    "pbx-w-1/2 pbx-max-w-sm pbx-cursor-pointer pbx-items-center pbx-gap-1 pbx-rounded-md pbx-border pbx-border-slate-400 pbx-p-8 hover:pbx-border-foreground dark:pbx-border-slate-500 hover:dark:pbx-border-foreground"
const cardItemStyle =
    "pbx-mr-8 pbx-flex pbx-items-center pbx-justify-start pbx-space-x-4 pbx-text-xl pbx-font-semibold pbx-text-accent-foreground pbx-group-hover:pbx-text-foreground"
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
                <div className="pbx-my-8 pbx-flex pbx-items-center pbx-justify-center pbx-gap-8">
                    <div className={cardStyle} onClick={() => setPasswordModalOpen(true)}>
                        <div className={cardItemStyle}>
                            <Rocket className={"pbx-mr-1 pbx-text-pricefx-blue"} />
                            <span>Create new Vault</span>
                        </div>
                        <div className={"pbx-mt-2 pbx-text-left pbx-text-sm pbx-text-slate-500"}>
                            Create a new vault password, then start adding your logins
                        </div>
                    </div>
                    <div className={cardStyle} onClick={navigateToBackup}>
                        <div className={cardItemStyle}>
                            <DatabaseBackup className={"pbx-mr-1 pbx-text-pricefx-orange"} />
                            <span>Restore From Backup</span>
                        </div>
                        <div className={"pbx-mt-2 pbx-text-left pbx-text-sm pbx-text-slate-500"}>
                            Upload your encrypted backup or json data to restore your vault
                        </div>
                    </div>
                </div>
            </Container>
        </>
    )
}

export default Onboarding

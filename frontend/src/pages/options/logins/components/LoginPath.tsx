import { useEffect, useState } from "react"
import { RotateCcw } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { UNITY_LOGIN_PATH } from "@/lib/defaults"
import { Container } from "@/pages/options"

const LoginPath = ({ globalLoginPath, setGlobalLoginPath }) => {
    let [value, setValue] = useState(globalLoginPath.unity)

    useEffect(() => {
        if (value) {
            setGlobalLoginPath((prev) => ({ ...prev, unity: value }))
        }
    }, [value])

    return (
        <Container>
            <div className="pbx-flex pbx-items-center">
                <div className="pbx-grid pbx-w-full pbx-max-w-sm pbx-items-center pbx-gap-1.5">
                    <Label htmlFor="global-login-path">Login Path</Label>
                    <div className="pbx-flex pbx-items-center pbx-justify-end">
                        <Input
                            id="global-login-path"
                            value={value}
                            onChange={(e) => setValue(e.target.value)}
                            className={"pbx-max-w-sm pbx-border-slate-500 pbx-bg-transparent pbx-font-semibold"}
                        />
                        {value !== UNITY_LOGIN_PATH && (
                            <TooltipProvider>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button
                                            variant={"ghost"}
                                            className={"pbx-absolute pbx-mr-1 pbx-px-3"}
                                            size={"sm"}
                                            onClick={() => setValue(UNITY_LOGIN_PATH)}>
                                            <RotateCcw className={"icon-md pbx-text-slate-500"} />
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <p>Reset path to: {UNITY_LOGIN_PATH}</p>
                                    </TooltipContent>
                                </Tooltip>
                            </TooltipProvider>
                        )}
                    </div>
                    {!value?.endsWith("#/login") && (
                        <div
                            className={
                                "pbx-flex pbx-items-center pbx-border-l-4 pbx-border-amber-500 pbx-bg-amber-500/20 pbx-p-1 pbx-pl-4 pbx-text-sm pbx-text-amber-600 dark:pbx-text-amber-500"
                            }>
                            Path should end with '#/login'
                        </div>
                    )}
                </div>
                <div className="pbx-ml-auto pbx-flex pbx-items-center pbx-space-x-2">
                    <Switch
                        id="set-loginpath-individually"
                        checked={globalLoginPath.setIndividual}
                        onCheckedChange={(v) => setGlobalLoginPath((prev) => ({ ...prev, setIndividual: v }))}
                    />
                    <Label htmlFor="set-loginpath-individually">Individual Login Paths</Label>
                </div>
            </div>
        </Container>
    )
}

export default LoginPath

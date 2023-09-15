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
            <div className="flex items-center">
                <div className="grid w-full max-w-sm items-center gap-1.5">
                    <Label htmlFor="global-login-path">Login Path</Label>
                    <div className="flex items-center justify-end ">
                        <Input
                            id="global-login-path"
                            value={value}
                            onChange={(e) => setValue(e.target.value)}
                            className={"max-w-sm border-slate-500 bg-transparent font-semibold"}
                        />
                        {value !== UNITY_LOGIN_PATH && (
                            <TooltipProvider>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button
                                            variant={"ghost"}
                                            className={"absolute mr-1 px-3"}
                                            size={"sm"}
                                            onClick={() => setValue(UNITY_LOGIN_PATH)}>
                                            <RotateCcw className={"h-5 w-5 text-slate-500"} />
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
                                "flex items-center border-l-4 border-amber-500 bg-amber-500/20 p-1 pl-4 text-sm text-amber-600 dark:text-amber-500"
                            }>
                            Path should end with '#/login'
                        </div>
                    )}
                </div>
                <div className="ml-auto flex items-center space-x-2">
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
